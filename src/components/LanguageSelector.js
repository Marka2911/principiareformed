import { useEffect, useId, useRef, useState } from "react";
import "./LanguageSelector.css";

// Figma LANG_SELECTOR: the CAT button opens a small list of the other languages.
// The site is in Catalan and Spanish for now; until the Spanish texts exist, ES is
// shown but does nothing.
const OTHER_LANGUAGES = [
  { code: "ES", name: "Castellà" },
];

function LanguageSelector({ tabIndex, className = "" }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const toggleRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  return (
    <div
      ref={wrapperRef}
      className={`language-selector ${open ? "open" : ""} ${className}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={toggleRef}
        type="button"
        className="header-button-language"
        aria-expanded={open}
        aria-controls={listId}
        tabIndex={tabIndex}
        onClick={() => setOpen((value) => !value)}
      >
        CAT<span className="sr-only">: idioma actual català. Canviar d'idioma</span>
      </button>
      <ul className="language-selector-list" id={listId} hidden={!open}>
        {OTHER_LANGUAGES.map(({ code, name }) => (
          <li key={code}>
            <button type="button" className="language-selector-option" aria-disabled="true" lang={code.toLowerCase()}>
              {code}
              <span className="sr-only"> ({name}, encara no disponible)</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LanguageSelector;
