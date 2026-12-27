import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiClock, FiEdit2, FiExternalLink, FiFileText, FiPlus, FiSlash, FiRotateCcw, FiTrash2, FiUsers } from "react-icons/fi";
import api from "../../api/client";
import { canManageMeetings, useAuth } from "../../auth/AuthContext";
import GestioHero from "../../components/gestio/GestioHero";
import Modal from "../../components/gestio/Modal";
import Calendari from "./Calendari";
import ReunioForm from "./ReunioForm";
import { formatLongDate, monthGrid, todayISO } from "../../utils/dates";
import { ESTAT_REUNIO_LABELS, FREQ_LABELS, TIPUS_LABELS } from "../../utils/labels";
import "../../components/gestio/Gestio.css";
import "./Reunions.css";

const docPath = (o) => `/documents/${encodeURIComponent(o.id)}/${encodeURIComponent(o.ocurrencia)}`;

function Reunions() {
  const { user } = useAuth();
  const manager = canManageMeetings(user);
  const now = new Date();
  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState(todayISO());
  const [occurrences, setOccurrences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(null); // { meeting|null }
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const range = useMemo(() => {
    const cells = monthGrid(view.year, view.month);
    return { des: cells[0].iso, fins: cells[cells.length - 1].iso };
  }, [view]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setOccurrences(await api.get(`/meetings?des=${range.des}&fins=${range.fins}`));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!manager) return;
    api.get("/users/assignables").then(setUsers).catch((e) => setError(e.message));
  }, [manager]);

  const byDay = useMemo(() => {
    const map = {};
    for (const o of occurrences) (map[o.ocurrencia] ||= []).push(o);
    Object.values(map).forEach((list) => list.sort((a, b) => a.hora.localeCompare(b.hora)));
    return map;
  }, [occurrences]);

  const upcoming = useMemo(
    () =>
      occurrences
        .filter((o) => o.ocurrencia >= todayISO() && o.estat === "programada")
        .sort((a, b) => (a.ocurrencia + a.hora).localeCompare(b.ocurrencia + b.hora))
        .slice(0, 5),
    [occurrences]
  );

  const shiftMonth = (delta) =>
    setView(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const goToday = () => {
    const d = new Date();
    setView({ year: d.getFullYear(), month: d.getMonth() });
    setSelected(todayISO());
  };

  const selectDay = (iso) => {
    setSelected(iso);
    const [y, m] = iso.split("-").map(Number);
    if (y !== view.year || m - 1 !== view.month) setView({ year: y, month: m - 1 });
  };

  const openEdit = async (o) => {
    setNotice("");
    try {
      const { meeting } = await api.get(`/meetings/${o.id}`);
      setForm({ meeting });
    } catch (e) {
      setError(e.message);
    }
  };

  const onSaved = (meeting, mode) => {
    setForm(null);
    setNotice(
      mode === "create"
        ? `S'ha creat la reunió «${meeting.titol}»${
            meeting.tipus === "espontania" ? " i la seva acta" : ". Cada sessió tindrà la seva pròpia acta"
          }.`
        : "S'han desat els canvis de la reunió."
    );
    selectDay(meeting.data);
    load();
  };

  const setOccurrenceState = async (o, estat) => {
    setBusy(true);
    try {
      await api.patch(`/meetings/${o.id}/ocurrencies/${o.ocurrencia}`, { estat });
      setNotice(estat === "cancel·lada" ? "S'ha cancel·lat la sessió." : "S'ha reactivat la sessió.");
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.del(`/meetings/${toDelete.id}`);
      setNotice(`S'ha eliminat la reunió «${toDelete.titol}».`);
      setToDelete(null);
      await load();
    } catch (e) {
      setError(e.message);
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  };

  const dayItems = byDay[selected] || [];

  return (
    <div className="reunions">
      <GestioHero
        eyebrow="REUNIONS"
        title="Calendari de reunions"
        text="Consulta les reunions espontànies i permanents de Principia, accedeix a l'enllaç de cada sessió i redacta l'acta corresponent."
      />

      <div className="gestio-page">
        {error && (
          <div className="gestio-alert" role="alert" style={{ marginBottom: "1rem" }}>{error}</div>
        )}
        {notice && (
          <div className="gestio-alert gestio-alert-info" role="status" style={{ marginBottom: "1rem" }}>{notice}</div>
        )}

        <div className="gestio-toolbar">
          <p className="gestio-muted">
            {loading ? "Carregant reunions…" : `${occurrences.length} sessions en aquesta vista`}
          </p>
          {manager && (
            <button type="button" className="gestio-btn" onClick={() => { setNotice(""); setForm({ meeting: null }); }}>
              <FiPlus aria-hidden="true" /> Nova reunió
            </button>
          )}
        </div>

        <div className="reunions-layout">
          <Calendari
            year={view.year}
            month={view.month}
            occurrencesByDay={byDay}
            selected={selected}
            onSelect={selectDay}
            onPrev={() => shiftMonth(-1)}
            onNext={() => shiftMonth(1)}
            onToday={goToday}
          />

          <aside className="reunions-side">
            <div className="gestio-card">
              <h2 className="gestio-subtitle reunions-day-title">{formatLongDate(selected)}</h2>
              {dayItems.length === 0 && <p className="gestio-muted">No hi ha reunions aquest dia.</p>}
              <ul className="reunions-day-list">
                {dayItems.map((o) => (
                  <li key={`${o.id}-${o.ocurrencia}`} className={`reunio-item reunio-item-${o.tipus}`}>
                    <div className="reunio-item-head">
                      <h3 className="reunio-item-title">{o.titol}</h3>
                      <span className={`gestio-badge gestio-badge-${o.estat}`}>{ESTAT_REUNIO_LABELS[o.estat]}</span>
                    </div>
                    <div className="reunio-item-meta">
                      <span><FiClock aria-hidden="true" /> {o.hora} · {o.duradaMin} min</span>
                      <span className={`gestio-badge gestio-badge-${o.tipus}`}>{TIPUS_LABELS[o.tipus]}</span>
                    </div>
                    {o.tipus === "permanent" && o.recurrencia && (
                      <div className="reunio-item-meta">{FREQ_LABELS[o.recurrencia.freq]}</div>
                    )}
                    {o.descripcio && <p className="reunio-item-desc">{o.descripcio}</p>}
                    {o.assignatsInfo?.length > 0 && (
                      <div className="reunio-item-meta">
                        <FiUsers aria-hidden="true" /> {o.assignatsInfo.map((u) => u.nom).join(", ")}
                      </div>
                    )}
                    <div className="reunio-item-actions">
                      <Link to={docPath(o)} className="gestio-btn">
                        <FiFileText aria-hidden="true" /> Acta
                      </Link>
                      {o.enllac && o.estat !== "cancel·lada" && (
                        <a href={o.enllac} target="_blank" rel="noopener noreferrer" className="gestio-btn gestio-btn-secondary">
                          <FiExternalLink aria-hidden="true" /> Entra
                        </a>
                      )}
                      {manager && (
                        <>
                          <button type="button" className="gestio-btn gestio-btn-ghost" onClick={() => openEdit(o)}>
                            <FiEdit2 aria-hidden="true" /> Edita
                          </button>
                          {o.estat === "programada" && (
                            <button
                              type="button"
                              className="gestio-btn gestio-btn-ghost"
                              onClick={() => setOccurrenceState(o, "cancel·lada")}
                              disabled={busy}
                            >
                              <FiSlash aria-hidden="true" /> {o.tipus === "permanent" ? "Cancel·la la sessió" : "Cancel·la"}
                            </button>
                          )}
                          {o.estat === "cancel·lada" && (
                            <button
                              type="button"
                              className="gestio-btn gestio-btn-ghost"
                              onClick={() => setOccurrenceState(o, "programada")}
                              disabled={busy}
                            >
                              <FiRotateCcw aria-hidden="true" /> Reactiva
                            </button>
                          )}
                          <button
                            type="button"
                            className="gestio-btn gestio-btn-ghost reunio-delete"
                            onClick={() => setToDelete(o)}
                          >
                            <FiTrash2 aria-hidden="true" /> Elimina
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {upcoming.length > 0 && (
              <div className="gestio-card">
                <h2 className="gestio-subtitle">Properes reunions</h2>
                <ul className="reunions-upcoming">
                  {upcoming.map((o) => (
                    <li key={`${o.id}-${o.ocurrencia}`}>
                      <button type="button" className="reunions-upcoming-item" onClick={() => selectDay(o.ocurrencia)}>
                        <span className={`calendari-legend-swatch calendari-chip-${o.tipus}`} aria-hidden="true" />
                        <span>
                          <strong>{o.titol}</strong>
                          <br />
                          {formatLongDate(o.ocurrencia)} · {o.hora}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>

      {form && (
        <ReunioForm
          meeting={form.meeting}
          defaultDate={selected}
          users={users}
          onClose={() => setForm(null)}
          onSaved={onSaved}
        />
      )}

      {toDelete && (
        <Modal title="Eliminar la reunió" onClose={() => !busy && setToDelete(null)}>
          <p className="gestio-text">
            Segur que vols eliminar «{toDelete.titol}»?
            {toDelete.tipus === "permanent"
              ? " S'eliminaran totes les sessions d'aquesta reunió permanent i totes les seves actes i PDF."
              : " També se n'eliminarà l'acta i el PDF."}{" "}
            Aquesta acció no es pot desfer.
          </p>
          {toDelete.tipus === "permanent" && (
            <p className="gestio-hint" style={{ marginTop: "0.75rem" }}>
              Si només vols anul·lar una sessió concreta, fes servir «Cancel·la la sessió».
            </p>
          )}
          <div className="gestio-modal-footer">
            <button type="button" className="gestio-btn gestio-btn-secondary" onClick={() => setToDelete(null)} disabled={busy}>
              Cancel·la
            </button>
            <button type="button" className="gestio-btn gestio-btn-danger" onClick={confirmDelete} disabled={busy}>
              Elimina definitivament
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default Reunions;
