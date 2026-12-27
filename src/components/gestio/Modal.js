import { FiX } from "react-icons/fi";
import Dialog from "../Dialog";
import "./Gestio.css";

// Workspace modal: the shared Dialog behaviour with the workspace header and styles.
function Modal({ title, onClose, children, labelledBy = "gestio-modal-title" }) {
  return (
    <Dialog
      onClose={onClose}
      labelledBy={labelledBy}
      backdropClassName="gestio-modal-backdrop"
      className="gestio-modal"
    >
      <div className="gestio-modal-header">
        <h2 id={labelledBy} className="gestio-title">{title}</h2>
        <button type="button" className="gestio-icon-btn" onClick={onClose} aria-label="Tanca">
          <FiX />
        </button>
      </div>
      {children}
    </Dialog>
  );
}

export default Modal;
