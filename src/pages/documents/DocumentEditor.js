import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle, FiDownload, FiExternalLink, FiSave } from "react-icons/fi";
import api, { pdfUrl } from "../../api/client";
import { canManageMeetings, useAuth } from "../../auth/AuthContext";
import Modal from "../../components/gestio/Modal";
import RichTextEditor from "./RichTextEditor";
import { formatDateTime, formatLongDate } from "../../utils/dates";
import { ESTAT_DOCUMENT_LABELS, ESTAT_REUNIO_LABELS, FREQ_LABELS, TIPUS_LABELS } from "../../utils/labels";
import "../../components/gestio/Gestio.css";
import "./Documents.css";

const AUTOSAVE_MS = 30000;

const SAVE_LABELS = {
  desat: "Desat",
  desant: "Desant…",
  pendent: "Canvis sense desar",
  error: "Error en desar",
  conflicte: "Conflicte de versions",
};

function DocumentEditor() {
  const { meetingId, data } = useParams();
  const { user, registerLeaveGuard } = useAuth();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [reunio, setReunio] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [contentKey, setContentKey] = useState(0);
  const [saveState, setSaveState] = useState("desat");
  const [message, setMessage] = useState(null); // { type: "error"|"info", text }
  const [conflict, setConflict] = useState(null); // latest server document
  const [confirmFinalize, setConfirmFinalize] = useState(false);
  const [finalizing, setFinalizing] = useState(false);

  const htmlRef = useRef("");
  const versionRef = useRef(null);
  const dirtyRef = useRef(false);
  const savingRef = useRef(null);
  const finalizingRef = useRef(false);
  const docIdRef = useRef(null);
  const conflictRef = useRef(null);
  conflictRef.current = conflict;

  const applyDocument = useCallback((nextDoc, { reloadContent }) => {
    setDoc(nextDoc);
    docIdRef.current = nextDoc.id;
    versionRef.current = nextDoc.version;
    if (reloadContent) {
      htmlRef.current = nextDoc.contingutHtml || "";
      dirtyRef.current = false;
      setContentKey((k) => k + 1);
      setSaveState("desat");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadError("");
    setDoc(null);
    api
      .get(`/documents/${encodeURIComponent(meetingId)}/${encodeURIComponent(data)}`)
      .then((result) => {
        if (cancelled) return;
        setReunio(result.reunio);
        applyDocument(result.document, { reloadContent: true });
      })
      .catch((error) => !cancelled && setLoadError(error.message));
    return () => {
      cancelled = true;
    };
  }, [meetingId, data, applyDocument]);

  // Save the draft. Concurrent calls share the same in-flight request.
  const save = useCallback(async () => {
    if (!doc || finalizingRef.current) return false;
    if (savingRef.current) return savingRef.current;
    if (!dirtyRef.current) return true;
    const sentHtml = htmlRef.current;
    setSaveState("desant");
    const request = api
      .put(`/documents/${doc.id}`, { contingutHtml: sentHtml, version: versionRef.current })
      .then((result) => {
        const saved = result.document;
        versionRef.current = saved.version;
        setDoc(saved);
        // Only clean if nothing was typed while saving.
        dirtyRef.current = htmlRef.current !== sentHtml;
        setSaveState(dirtyRef.current ? "pendent" : "desat");
        return true;
      })
      .catch((error) => {
        if (error.status === 409) {
          setConflict(error.data?.actual || null);
          setSaveState("conflicte");
        } else {
          setSaveState("error");
          setMessage({ type: "error", text: error.message });
        }
        return false;
      })
      .finally(() => {
        savingRef.current = null;
      });
    savingRef.current = request;
    return request;
  }, [doc]);
  const saveRef = useRef(save);
  saveRef.current = save;

  // Autosave every 30 s while there are unsaved changes.
  useEffect(() => {
    const timer = setInterval(() => {
      if (dirtyRef.current && !conflict) save();
    }, AUTOSAVE_MS);
    return () => clearInterval(timer);
  }, [save, conflict]);

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    const onBeforeUnload = (event) => {
      if (dirtyRef.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  // Leaving the editor inside the app (links, tabs) unmounts it without "beforeunload":
  // flush pending edits with a keepalive request so they are never silently lost.
  // This is the fallback for browser back/forward. It waits for any in-flight save so the
  // flush uses the latest version number.
  useEffect(() => {
    return () => {
      const flush = () => {
        if (!dirtyRef.current || conflictRef.current || finalizingRef.current || !docIdRef.current) return;
        fetch(`/api/documents/${docIdRef.current}`, {
          method: "PUT",
          credentials: "same-origin",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contingutHtml: htmlRef.current, version: versionRef.current }),
        }).catch(() => {});
      };
      (savingRef.current || Promise.resolve()).then(flush, flush);
    };
  }, []);

  // Save everything pending (waiting for any save in progress). Returns true when it is
  // safe to leave. With an unresolved conflict, the user decides whether to discard.
  const flushBeforeLeaving = useCallback(async () => {
    if (!dirtyRef.current) return true;
    if (conflictRef.current) {
      const discard = window.confirm(
        "Tens canvis sense desar per un conflicte de versions. Si surts, es perdran. Vols sortir igualment?"
      );
      if (discard) dirtyRef.current = false;
      return discard;
    }
    let ok = true;
    for (let attempt = 0; attempt < 3 && ok && dirtyRef.current; attempt++) {
      ok = await saveRef.current();
    }
    if (ok && !dirtyRef.current) return true;
    if (!conflictRef.current) {
      setMessage({ type: "error", text: "No s'han pogut desar els canvis. Desa'ls abans de sortir." });
    }
    return false;
  }, []);

  // Logout waits for the minutes to be saved first.
  useEffect(() => registerLeaveGuard(flushBeforeLeaving), [registerLeaveGuard, flushBeforeLeaving]);

  // Internal links: with unsaved changes, save first and only navigate once stored.
  useEffect(() => {
    const onClick = (event) => {
      if (!dirtyRef.current || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      if (link.origin !== window.location.origin || link.pathname === window.location.pathname) return;
      const destination = link.pathname + link.search + link.hash;
      event.preventDefault();
      event.stopPropagation();
      flushBeforeLeaving().then((ok) => ok && navigate(destination));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate, flushBeforeLeaving]);

  // Ctrl+S saves the draft.
  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!conflict) save();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [save, conflict]);

  const onChange = (html) => {
    htmlRef.current = html;
    dirtyRef.current = true;
    setSaveState((state) => (state === "conflicte" ? state : "pendent"));
    setMessage(null);
  };

  const resolveReload = () => {
    if (conflict) applyDocument(conflict, { reloadContent: true });
    setConflict(null);
    setMessage({ type: "info", text: "S'ha carregat la darrera versió desada." });
  };

  const resolveKeepMine = async () => {
    // Explicit user decision: base my changes on the latest version and save them.
    if (conflict) versionRef.current = conflict.version;
    setConflict(null);
    dirtyRef.current = true;
    const ok = await save();
    if (ok) setMessage({ type: "info", text: "S'han desat els teus canvis sobre la darrera versió." });
  };

  const finalize = async () => {
    setFinalizing(true);
    setMessage(null);
    try {
      if (savingRef.current) await savingRef.current;
      // Block autosave / Ctrl+S while the PDF is generated (they would 409 against ourselves).
      finalizingRef.current = true;
      const sentHtml = htmlRef.current;
      const result = await api.post(`/documents/${doc.id}/finalitzar`, {
        contingutHtml: sentHtml,
        version: versionRef.current,
      });
      applyDocument(result.document, { reloadContent: false });
      // Keep edits typed while finalizing as pending changes.
      dirtyRef.current = htmlRef.current !== sentHtml;
      setSaveState(dirtyRef.current ? "pendent" : "desat");
      if (result.reunio) setReunio(result.reunio);
      setConfirmFinalize(false);
      setMessage({
        type: "info",
        text: "Reunió finalitzada. L'acta s'ha desat i el PDF s'ha generat correctament.",
      });
    } catch (error) {
      setConfirmFinalize(false);
      if (error.status === 409) {
        setConflict(error.data?.actual || null);
        setSaveState("conflicte");
      } else {
        setMessage({ type: "error", text: error.message });
      }
    } finally {
      finalizingRef.current = false;
      setFinalizing(false);
    }
  };

  if (loadError) {
    return (
      <div className="gestio-page">
        <Link to="/documents" className="doc-back motion-link"><FiArrowLeft /> Tornar als documents</Link>
        <div className="gestio-alert" role="alert">{loadError}</div>
      </div>
    );
  }

  if (!doc || !reunio) {
    return (
      <div className="gestio-page">
        <p className="gestio-muted" role="status">Carregant el document…</p>
      </div>
    );
  }

  const canFinalize = canManageMeetings(user);
  const finalitzat = doc.estat === "finalitzat";
  // Members write drafts; once finalised, only managers can change the minutes.
  const readOnly = finalitzat && !canFinalize;
  const assignats = reunio.assignatsInfo?.map((u) => u.nom).join(", ") || "—";

  return (
    <div className="gestio-page">
      <Link to="/documents" className="doc-back motion-link"><FiArrowLeft /> Tornar als documents</Link>

      <div className="doc-layout">
        <aside className="doc-side">
          <div className="gestio-card">
            <h1 className="gestio-title">{reunio.titol}</h1>
            <div className="doc-list-badges" style={{ marginBottom: "1rem" }}>
              <span className={`gestio-badge gestio-badge-${reunio.tipus}`}>{TIPUS_LABELS[reunio.tipus]}</span>
              <span className={`gestio-badge gestio-badge-${reunio.estat}`}>{ESTAT_REUNIO_LABELS[reunio.estat]}</span>
            </div>
            <dl className="doc-info-list">
              <div>
                <dt>Dia i hora</dt>
                <dd>{formatLongDate(reunio.ocurrencia)} · {reunio.hora}</dd>
              </div>
              {reunio.tipus === "permanent" && reunio.recurrencia && (
                <div>
                  <dt>Periodicitat</dt>
                  <dd>{FREQ_LABELS[reunio.recurrencia.freq]}</dd>
                </div>
              )}
              <div>
                <dt>Enllaç</dt>
                <dd>
                  {reunio.enllac ? (
                    <a href={reunio.enllac} target="_blank" rel="noopener noreferrer">
                      Obre l'enllaç <FiExternalLink aria-hidden="true" />
                    </a>
                  ) : "—"}
                </dd>
              </div>
              <div>
                <dt>Persones assignades</dt>
                <dd>{assignats}</dd>
              </div>
              {reunio.descripcio && (
                <div>
                  <dt>Descripció</dt>
                  <dd>{reunio.descripcio}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="gestio-card doc-actions">
            {!readOnly && (
              <button
                type="button"
                className="gestio-btn gestio-btn-secondary"
                onClick={save}
                disabled={saveState === "desant" || Boolean(conflict)}
              >
                <FiSave aria-hidden="true" /> {finalitzat ? "Desa els canvis" : "Desa esborrany"}
              </button>
            )}
            {canFinalize && (
              <button
                type="button"
                className="gestio-btn gestio-btn-dark"
                onClick={() => setConfirmFinalize(true)}
                disabled={Boolean(conflict) || finalizing}
              >
                <FiCheckCircle aria-hidden="true" /> {finalitzat ? "Torna a finalitzar" : "Finalitzar reunió"}
              </button>
            )}
            {doc.tePdf && (
              <>
                <a className="gestio-btn" href={pdfUrl(doc.id)} target="_blank" rel="noopener noreferrer">
                  <FiExternalLink aria-hidden="true" /> Veure PDF
                </a>
                <a className="gestio-btn gestio-btn-secondary" href={pdfUrl(doc.id, true)}>
                  <FiDownload aria-hidden="true" /> Descarrega PDF
                </a>
              </>
            )}
          </div>
        </aside>

        <section className="doc-main" aria-label="Acta de la reunió">
          <div className="doc-statusbar">
            <div className="doc-list-badges">
              <span className={`gestio-badge gestio-badge-${doc.estat}`}>{ESTAT_DOCUMENT_LABELS[doc.estat]}</span>
              {doc.actualitzatAt && (
                <span className="gestio-muted">
                  Darrera modificació: {formatDateTime(doc.actualitzatAt)}
                  {doc.actualitzatPer?.nom ? ` · ${doc.actualitzatPer.nom}` : ""}
                </span>
              )}
            </div>
            <span className="doc-save-state" role="status" aria-live="polite">
              <span
                className={`doc-save-dot${
                  saveState === "pendent" || saveState === "desant" ? " doc-save-dot-pendent" : ""
                }${saveState === "error" || saveState === "conflicte" ? " doc-save-dot-error" : ""}`}
                aria-hidden="true"
              />
              {SAVE_LABELS[saveState]}
            </span>
          </div>

          {conflict && (
            <div className="gestio-alert" role="alert">
              <strong>Algú altre ha desat canvis en aquest document mentrestant.</strong>
              {conflict.actualitzatPer?.nom && (
                <> Darrera versió desada per {conflict.actualitzatPer.nom} ({formatDateTime(conflict.actualitzatAt)}).</>
              )}{" "}
              No s'ha sobreescrit res. Tria com vols continuar:
              <div className="gestio-alert-actions">
                <button type="button" className="gestio-btn gestio-btn-secondary" onClick={resolveReload}>
                  Carrega la versió nova (perdràs els teus canvis)
                </button>
                <button type="button" className="gestio-btn gestio-btn-danger" onClick={resolveKeepMine}>
                  Desa els meus canvis igualment
                </button>
              </div>
            </div>
          )}

          {readOnly && (
            <div className="gestio-alert gestio-alert-info">
              Aquesta acta ja està finalitzada. Només els gestors i administradors la poden modificar.
            </div>
          )}

          {message && (
            <div className={`gestio-alert${message.type === "info" ? " gestio-alert-info" : ""}`} role="status">
              {message.text}
            </div>
          )}

          <RichTextEditor
            initialHtml={doc.contingutHtml}
            contentKey={`${doc.id}-${contentKey}`}
            onChange={onChange}
            label={`Acta de ${reunio.titol}`}
            readOnly={readOnly}
          />
        </section>
      </div>

      {confirmFinalize && (
        <Modal title="Finalitzar reunió" onClose={() => !finalizing && setConfirmFinalize(false)}>
          <p className="gestio-text">
            Es desarà l'acta, la reunió es marcarà com a <strong>finalitzada</strong> i es generarà el PDF
            oficial. El document continuarà sent editable i el podràs tornar a finalitzar per actualitzar el PDF.
          </p>
          <div className="gestio-modal-footer">
            <button
              type="button"
              className="gestio-btn gestio-btn-secondary"
              onClick={() => setConfirmFinalize(false)}
              disabled={finalizing}
            >
              Cancel·la
            </button>
            <button type="button" className="gestio-btn gestio-btn-dark" onClick={finalize} disabled={finalizing}>
              {finalizing ? "Generant el PDF…" : "Finalitza i genera el PDF"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default DocumentEditor;
