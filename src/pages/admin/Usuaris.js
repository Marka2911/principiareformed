import { useCallback, useEffect, useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import api from "../../api/client";
import { ROLE_LABELS, useAuth } from "../../auth/AuthContext";
import GestioHero from "../../components/gestio/GestioHero";
import Modal from "../../components/gestio/Modal";
import { formatDateTime } from "../../utils/dates";
import "../../components/gestio/Gestio.css";

const ROLES = ["admin", "gestor", "membre", "pendent"];

function Usuaris() {
  const { user: me, refresh } = useAuth();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    try {
      setUsers(await api.get("/users"));
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changeRole = async (u, rol) => {
    setSavingId(u.id);
    setError("");
    setNotice("");
    try {
      const { user: updated } = await api.patch(`/users/${u.id}`, { rol, version: u.version });
      setUsers((list) => list.map((x) => (x.id === updated.id ? updated : x)));
      setNotice(`${updated.nom} ara és «${ROLE_LABELS[updated.rol]}».`);
      if (updated.id === me.id) refresh();
    } catch (e) {
      setError(
        e.status === 409
          ? "Un altre administrador ha modificat aquest usuari mentrestant. S'ha recarregat la llista."
          : e.message
      );
      load();
    } finally {
      setSavingId(null);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.del(`/users/${toDelete.id}`);
      setNotice(`S'ha eliminat el compte de ${toDelete.nom}.`);
      setUsers((list) => list.filter((x) => x.id !== toDelete.id));
    } catch (e) {
      setError(e.message);
    } finally {
      setToDelete(null);
    }
  };

  const pending = users?.filter((u) => u.rol === "pendent").length || 0;
  const sorted = users
    ? [...users].sort(
        (a, b) => (a.rol === "pendent" ? 0 : 1) - (b.rol === "pendent" ? 0 : 1) || a.nom.localeCompare(b.nom, "ca")
      )
    : [];

  return (
    <div className="usuaris">
      <GestioHero
        eyebrow="ADMINISTRACIÓ"
        title="Usuaris i permisos"
        text="Aprova els nous comptes i assigna a cada persona el rol que li correspon. Els canvis s'apliquen immediatament."
      />
      <div className="gestio-page">
        {error && <div className="gestio-alert" role="alert" style={{ marginBottom: "1rem" }}>{error}</div>}
        {notice && (
          <div className="gestio-alert gestio-alert-info" role="status" style={{ marginBottom: "1rem" }}>{notice}</div>
        )}
        {pending > 0 && (
          <div className="gestio-alert gestio-alert-info" style={{ marginBottom: "1rem" }}>
            Hi ha <strong>{pending}</strong> {pending === 1 ? "compte pendent" : "comptes pendents"} d'aprovació.
          </div>
        )}

        <div className="gestio-card">
          <dl className="gestio-text" style={{ margin: "0 0 1.25rem", display: "grid", gap: "0.35rem" }}>
            <div><strong>Administrador/a:</strong> gestiona usuaris, reunions i documents.</div>
            <div><strong>Gestor/a de reunions:</strong> crea reunions, edita les seves i les finalitza.</div>
            <div><strong>Membre:</strong> veu les reunions on està assignat/da i redacta les actes.</div>
            <div><strong>Pendent:</strong> no té accés fins que un administrador l'aprovi.</div>
          </dl>

          {users === null && !error && <p className="gestio-muted" role="status">Carregant…</p>}
          {users && (
            <div className="gestio-table-wrapper">
              <table className="gestio-table">
                <thead>
                  <tr>
                    <th scope="col">Nom</th>
                    <th scope="col">Correu electrònic</th>
                    <th scope="col">Alta</th>
                    <th scope="col">Rol</th>
                    <th scope="col"><span className="visually-hidden">Accions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((u) => (
                    <tr key={u.id}>
                      <td>
                        {u.nom}
                        {u.id === me.id && <span className="gestio-badge" style={{ marginLeft: 8 }}>Tu</span>}
                      </td>
                      <td>{u.email}</td>
                      <td>{formatDateTime(u.creatAt)}</td>
                      <td>
                        <select
                          className="gestio-select"
                          value={u.rol}
                          onChange={(e) => changeRole(u, e.target.value)}
                          disabled={savingId === u.id}
                          aria-label={`Rol de ${u.nom}`}
                          style={{ minWidth: 200 }}
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        {u.id !== me.id && (
                          <button
                            type="button"
                            className="gestio-btn gestio-btn-ghost reunio-delete"
                            style={{ color: "#b3261e" }}
                            onClick={() => setToDelete(u)}
                          >
                            <FiTrash2 aria-hidden="true" /> Elimina
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {toDelete && (
        <Modal title="Eliminar el compte" onClose={() => setToDelete(null)}>
          <p className="gestio-text">
            Segur que vols eliminar el compte de <strong>{toDelete.nom}</strong> ({toDelete.email})? Deixarà de
            tenir accés i se'l traurà de les reunions assignades.
          </p>
          <div className="gestio-modal-footer">
            <button type="button" className="gestio-btn gestio-btn-secondary" onClick={() => setToDelete(null)}>
              Cancel·la
            </button>
            <button type="button" className="gestio-btn gestio-btn-danger" onClick={confirmDelete}>
              Elimina el compte
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default Usuaris;
