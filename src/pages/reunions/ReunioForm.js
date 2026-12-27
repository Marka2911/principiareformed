import { useState } from "react";
import api from "../../api/client";
import Modal from "../../components/gestio/Modal";
import { FREQ_LABELS } from "../../utils/labels";

const MAX_DESC = 255;

const emptyMeeting = (date) => ({
  titol: "",
  tipus: "espontania",
  data: date,
  hora: "18:00",
  duradaMin: 60,
  enllac: "",
  descripcio: "",
  assignats: [],
  recurrencia: null,
});

// Create / edit form for a meeting. `meeting` = null → create.
function ReunioForm({ meeting, defaultDate, users, onClose, onSaved }) {
  const isEdit = Boolean(meeting);
  const [values, setValues] = useState(() => {
    const base = meeting ? { ...meeting } : emptyMeeting(defaultDate);
    return {
      ...base,
      freq: base.recurrencia?.freq || "setmanal",
      fins: base.recurrencia?.fins || "",
    };
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (field, value) => setValues((v) => ({ ...v, [field]: value }));
  const onField = (field) => (event) => set(field, event.target.value);

  const toggleUser = (id) =>
    setValues((v) => ({
      ...v,
      assignats: v.assignats.includes(id) ? v.assignats.filter((x) => x !== id) : [...v.assignats, id],
    }));

  const validate = () => {
    const next = {};
    if (!values.titol.trim()) next.titol = "El títol és obligatori.";
    else if (values.titol.trim().length > 120) next.titol = "Màxim 120 caràcters.";
    if (!values.data) next.data = "Tria un dia.";
    if (!/^\d{2}:\d{2}$/.test(values.hora || "")) next.hora = "Tria una hora.";
    if (values.enllac && !/^https?:\/\/\S+$/i.test(values.enllac.trim()))
      next.enllac = "L'enllaç ha de començar per https://";
    if (values.descripcio.length > MAX_DESC) next.descripcio = `Màxim ${MAX_DESC} caràcters.`;
    if (values.tipus === "permanent") {
      if (!values.fins) next.fins = "Indica fins quan es repeteix.";
      else if (values.fins < values.data) next.fins = "Ha de ser posterior al primer dia.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    if (!validate()) return;
    const payload = {
      titol: values.titol.trim(),
      tipus: values.tipus,
      data: values.data,
      hora: values.hora,
      duradaMin: Number(values.duradaMin) || 60,
      enllac: values.enllac.trim(),
      descripcio: values.descripcio.trim(),
      assignats: values.assignats,
      recurrencia: values.tipus === "permanent" ? { freq: values.freq, fins: values.fins } : null,
    };
    setSaving(true);
    try {
      const result = isEdit
        ? await api.put(`/meetings/${meeting.id}`, { ...payload, version: meeting.version })
        : await api.post("/meetings", payload);
      onSaved(result.meeting, isEdit ? "edit" : "create");
    } catch (error) {
      setServerError(
        error.status === 409
          ? "Algú altre ha modificat aquesta reunió mentrestant. Tanca el formulari i torna-ho a provar amb les dades actualitzades."
          : error.message
      );
      setSaving(false);
    }
  };

  const errorText = (name) =>
    errors[name] && (
      <span id={`reunio-${name}-error`} className="gestio-hint" style={{ color: "#b3261e", opacity: 1 }}>
        {errors[name]}
      </span>
    );

  const inputProps = (name) => ({
    id: `reunio-${name}`,
    value: values[name] ?? "",
    onChange: onField(name),
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `reunio-${name}-error` : undefined,
  });

  const descLength = values.descripcio.length;

  return (
    <Modal title={isEdit ? "Edita la reunió" : "Nova reunió"} onClose={() => !saving && onClose()}>
      <form className="gestio-form" onSubmit={onSubmit} noValidate>
        {serverError && <div className="gestio-alert" role="alert">{serverError}</div>}

        <div className="gestio-field">
          <label className="gestio-label" htmlFor="reunio-titol">Títol *</label>
          <input className="gestio-input" maxLength={120} placeholder="Assemblea de coordinació" {...inputProps("titol")} />
          {errorText("titol")}
        </div>

        <fieldset className="gestio-field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="gestio-label" style={{ marginBottom: "0.35rem" }}>Tipus de reunió *</legend>
          <div className="gestio-radio-group">
            <label className="gestio-radio">
              <input
                type="radio"
                name="tipus"
                value="espontania"
                checked={values.tipus === "espontania"}
                onChange={onField("tipus")}
                disabled={isEdit}
              />
              Espontània (una sola vegada)
            </label>
            <label className="gestio-radio">
              <input
                type="radio"
                name="tipus"
                value="permanent"
                checked={values.tipus === "permanent"}
                onChange={onField("tipus")}
                disabled={isEdit}
              />
              Permanent (es repeteix)
            </label>
          </div>
          {isEdit && <span className="gestio-hint">El tipus no es pot canviar un cop creada la reunió.</span>}
        </fieldset>

        <div className="gestio-form-row">
          <div className="gestio-field">
            <label className="gestio-label" htmlFor="reunio-data">
              {values.tipus === "permanent" ? "Primer dia *" : "Dia *"}
            </label>
            <input type="date" className="gestio-input" {...inputProps("data")} />
            {errorText("data")}
          </div>
          <div className="gestio-field">
            <label className="gestio-label" htmlFor="reunio-hora">Hora *</label>
            <input type="time" className="gestio-input" {...inputProps("hora")} />
            {errorText("hora")}
          </div>
          <div className="gestio-field">
            <label className="gestio-label" htmlFor="reunio-duradaMin">Durada</label>
            <select className="gestio-select" {...inputProps("duradaMin")}>
              {[30, 45, 60, 90, 120, 180].map((m) => (
                <option key={m} value={m}>{m < 60 ? `${m} min` : `${m / 60} h`.replace(".5", ",5")}</option>
              ))}
            </select>
          </div>
        </div>

        {values.tipus === "permanent" && (
          <div className="gestio-form-row">
            <div className="gestio-field">
              <label className="gestio-label" htmlFor="reunio-freq">Es repeteix *</label>
              <select className="gestio-select" {...inputProps("freq")}>
                {Object.entries(FREQ_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div className="gestio-field">
              <label className="gestio-label" htmlFor="reunio-fins">Fins al dia *</label>
              <input type="date" className="gestio-input" min={values.data} {...inputProps("fins")} />
              {errorText("fins")}
            </div>
          </div>
        )}

        <div className="gestio-field">
          <label className="gestio-label" htmlFor="reunio-enllac">Enllaç de la reunió</label>
          <input type="url" className="gestio-input" placeholder="https://meet.jit.si/principia" {...inputProps("enllac")} />
          {errorText("enllac")}
        </div>

        <div className="gestio-field">
          <label className="gestio-label" htmlFor="reunio-descripcio">Descripció breu</label>
          <textarea
            className="gestio-textarea"
            maxLength={MAX_DESC}
            placeholder="Objectiu i temes principals de la reunió"
            {...inputProps("descripcio")}
          />
          <span className={`gestio-counter${descLength >= MAX_DESC ? " gestio-counter-over" : ""}`} aria-live="polite">
            {descLength}/{MAX_DESC}
          </span>
          {errorText("descripcio")}
        </div>

        <div className="gestio-field">
          <span className="gestio-label" id="reunio-assignats-label">Persones assignades</span>
          <div className="gestio-checklist" role="group" aria-labelledby="reunio-assignats-label">
            {users.length === 0 && <span className="gestio-hint">No hi ha usuaris actius disponibles.</span>}
            {users.map((u) => (
              <label key={u.id} className="gestio-check">
                <input type="checkbox" checked={values.assignats.includes(u.id)} onChange={() => toggleUser(u.id)} />
                {u.nom}
              </label>
            ))}
          </div>
          <span className="gestio-hint">
            Només les persones assignades (i els administradors) poden veure la reunió i la seva acta.
          </span>
        </div>

        <div className="gestio-modal-footer">
          <button type="button" className="gestio-btn gestio-btn-secondary" onClick={onClose} disabled={saving}>
            Cancel·la
          </button>
          <button type="submit" className="gestio-btn" disabled={saving}>
            {saving ? "Desant…" : isEdit ? "Desa els canvis" : "Crea la reunió"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ReunioForm;
