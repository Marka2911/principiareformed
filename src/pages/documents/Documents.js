import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiFileText, FiSearch } from "react-icons/fi";
import api from "../../api/client";
import GestioHero from "../../components/gestio/GestioHero";
import { formatDateTime, formatLongDate, parseISODate, toISODate, todayISO } from "../../utils/dates";
import { ESTAT_DOCUMENT_LABELS, TIPUS_LABELS } from "../../utils/labels";
import "../../components/gestio/Gestio.css";
import "./Documents.css";

const docPath = (meetingId, ocurrencia) =>
  `/documents/${encodeURIComponent(meetingId)}/${encodeURIComponent(ocurrencia)}`;

function Documents() {
  const [documents, setDocuments] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ text: "", estat: "", tipus: "" });

  useEffect(() => {
    const des = todayISO();
    const end = parseISODate(des);
    end.setDate(end.getDate() + 14);
    Promise.all([api.get("/documents"), api.get(`/meetings?des=${des}&fins=${toISODate(end)}`)])
      .then(([docs, meetings]) => {
        setDocuments(docs);
        // Upcoming occurrences that don't have a document yet (recurring meetings).
        setUpcoming(meetings.filter((m) => !m.documentId && m.estat !== "cancel·lada"));
      })
      .catch((e) => setError(e.message));
  }, []);

  const filtered = useMemo(() => {
    if (!documents) return [];
    const text = filters.text.trim().toLowerCase();
    return documents
      .filter((d) => !filters.estat || d.estat === filters.estat)
      .filter((d) => !filters.tipus || d.reunio?.tipus === filters.tipus)
      .filter((d) => !text || d.reunio?.titol?.toLowerCase().includes(text))
      .sort((a, b) => b.ocurrencia.localeCompare(a.ocurrencia));
  }, [documents, filters]);

  const setFilter = (name) => (event) => setFilters((f) => ({ ...f, [name]: event.target.value }));

  return (
    <div className="documents">
      <GestioHero
        eyebrow="DOCUMENTS"
        title="Actes de les reunions"
        text="Cada reunió té la seva acta editable. Desa esborranys, continua més tard i, quan la reunió acabi, finalitza-la per generar el PDF oficial."
      />
      <div className="gestio-page">
        {error && <div className="gestio-alert" role="alert">{error}</div>}

        <div className="gestio-toolbar">
          <div className="gestio-toolbar-group">
            <div className="gestio-field" style={{ minWidth: 240 }}>
              <label className="gestio-label" htmlFor="doc-search">
                <FiSearch aria-hidden="true" /> Cerca per títol
              </label>
              <input
                id="doc-search"
                className="gestio-input"
                value={filters.text}
                onChange={setFilter("text")}
                placeholder="Assemblea, coordinació…"
              />
            </div>
            <div className="gestio-field">
              <label className="gestio-label" htmlFor="doc-estat">Estat</label>
              <select id="doc-estat" className="gestio-select" value={filters.estat} onChange={setFilter("estat")}>
                <option value="">Tots</option>
                <option value="esborrany">Esborrany</option>
                <option value="finalitzat">Finalitzat</option>
              </select>
            </div>
            <div className="gestio-field">
              <label className="gestio-label" htmlFor="doc-tipus">Tipus</label>
              <select id="doc-tipus" className="gestio-select" value={filters.tipus} onChange={setFilter("tipus")}>
                <option value="">Tots</option>
                <option value="espontania">Espontànies</option>
                <option value="permanent">Permanents</option>
              </select>
            </div>
          </div>
        </div>

        {upcoming.length > 0 && (
          <section style={{ marginBottom: "2.5rem" }}>
            <h2 className="gestio-subtitle">Properes sessions sense acta</h2>
            <div className="doc-list">
              {upcoming.map((m) => (
                <Link key={`${m.id}-${m.ocurrencia}`} to={docPath(m.id, m.ocurrencia)} className="gestio-card doc-list-item">
                  <div className="doc-list-badges">
                    <span className={`gestio-badge gestio-badge-${m.tipus}`}>{TIPUS_LABELS[m.tipus]}</span>
                  </div>
                  <h3 className="doc-list-item-title">{m.titol}</h3>
                  <span className="doc-list-meta">{formatLongDate(m.ocurrencia)} · {m.hora}</span>
                  <span className="doc-list-meta"><FiFileText aria-hidden="true" /> Crea l'acta amb la plantilla</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <h2 className="gestio-subtitle">Documents</h2>
        {documents === null && !error && <p className="gestio-muted" role="status">Carregant…</p>}
        {documents && filtered.length === 0 && (
          <div className="gestio-card">
            <p className="gestio-text">
              {documents.length === 0
                ? "Encara no hi ha cap document. Es creen automàticament quan es programa una reunió."
                : "Cap document coincideix amb els filtres."}
            </p>
          </div>
        )}
        <div className="doc-list">
          {filtered.map((d) => (
            <Link key={d.id} to={docPath(d.meetingId, d.ocurrencia)} className="gestio-card doc-list-item">
              <div className="doc-list-badges">
                {d.reunio && (
                  <span className={`gestio-badge gestio-badge-${d.reunio.tipus}`}>{TIPUS_LABELS[d.reunio.tipus]}</span>
                )}
                <span className={`gestio-badge gestio-badge-${d.estat}`}>{ESTAT_DOCUMENT_LABELS[d.estat]}</span>
                {d.tePdf && <span className="gestio-badge">PDF</span>}
              </div>
              <h3 className="doc-list-item-title">{d.reunio?.titol || "Reunió"}</h3>
              <span className="doc-list-meta">
                {formatLongDate(d.ocurrencia)}{d.reunio?.hora ? ` · ${d.reunio.hora}` : ""}
              </span>
              {d.actualitzatAt && (
                <span className="doc-list-meta">
                  Modificat {formatDateTime(d.actualitzatAt)}
                  {d.actualitzatPer?.nom ? ` per ${d.actualitzatPer.nom}` : ""}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Documents;
