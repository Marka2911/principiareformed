import { useEffect, useRef } from "react";
import "./Dialog.css";

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

const focusableIn = (element) =>
  Array.from(element?.querySelectorAll(FOCUSABLE) ?? []).filter(
    (node) => !node.closest("[inert], [aria-hidden='true']")
  );

/*
 * Accessible modal dialog shell, shared by the public site and the internal workspace.
 * Escape and a click on the backdrop close it; focus moves inside on open, Tab stays
 * inside while it is open, and focus returns to the opener on close. The page behind
 * does not scroll. Styling is entirely up to the caller via the class names.
 */
function Dialog({
  onClose,
  labelledBy,
  label,
  backdropClassName,
  className,
  initialFocus = "input:not([type=hidden]), select, textarea",
  children,
}) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement;
    const dialog = dialogRef.current;
    const target = (initialFocus && dialog?.querySelector(initialFocus)) || focusableIn(dialog)[0] || dialog;
    target?.focus();

    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = focusableIn(dialog);
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
    // Runs once per opening; the latest onClose is read through the ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={backdropClassName}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current();
      }}
    >
      <div
        ref={dialogRef}
        className={className}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : label}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  );
}

export default Dialog;
