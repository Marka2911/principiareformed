import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiBold,
  FiCornerUpLeft,
  FiCornerUpRight,
  FiItalic,
  FiLink,
  FiList,
  FiUnderline,
} from "react-icons/fi";
import { MdFormatListNumbered } from "react-icons/md";

// Lightweight rich-text editor (contentEditable). The server sanitises the HTML
// to the allowed subset: h2 h3 p br strong b em i u ul ol li a.
const BLOCKS = [
  { value: "p", label: "Paràgraf" },
  { value: "h2", label: "Títol" },
  { value: "h3", label: "Subtítol" },
];

const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function RichTextEditor({ initialHtml, contentKey, onChange, readOnly = false, label }) {
  const editorRef = useRef(null);
  const [active, setActive] = useState({});
  const [block, setBlock] = useState("p");

  // Load content only when a different document (or a reloaded version) arrives.
  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = initialHtml || "<p></p>";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentKey]);

  const refreshState = useCallback(() => {
    const editor = editorRef.current;
    const selection = document.getSelection();
    if (!editor || !selection?.anchorNode || !editor.contains(selection.anchorNode)) return;
    setActive({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      insertUnorderedList: document.queryCommandState("insertUnorderedList"),
      insertOrderedList: document.queryCommandState("insertOrderedList"),
    });
    const current = String(document.queryCommandValue("formatBlock") || "p").toLowerCase();
    setBlock(["h2", "h3"].includes(current) ? current : "p");
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", refreshState);
    return () => document.removeEventListener("selectionchange", refreshState);
  }, [refreshState]);

  const emit = () => onChange?.(editorRef.current.innerHTML);

  const exec = (command, value = null) => {
    if (readOnly) return;
    editorRef.current.focus();
    document.execCommand("defaultParagraphSeparator", false, "p");
    document.execCommand(command, false, value);
    refreshState();
    emit();
  };

  const addLink = () => {
    const url = window.prompt("Adreça de l'enllaç (https://…):", "https://");
    if (!url) return;
    if (!/^(https?:\/\/|mailto:)/i.test(url.trim())) {
      window.alert("L'enllaç ha de començar per https://, http:// o mailto:");
      return;
    }
    exec("createLink", url.trim());
  };

  const onPaste = (event) => {
    // Paste as clean text to avoid importing foreign styles.
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    const html = text
      .split(/\r?\n/)
      .map((line) => escapeHtml(line))
      .join("<br>");
    document.execCommand("insertHTML", false, html);
    emit();
  };

  const onKeyDown = (event) => {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === "k") {
      event.preventDefault();
      addLink();
    }
  };

  const toolButton = (command, Icon, title) => (
    <button
      type="button"
      className={`rte-btn${active[command] ? " rte-btn-active" : ""}`}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => exec(command)}
      aria-label={title}
      aria-pressed={Boolean(active[command])}
      title={title}
      disabled={readOnly}
    >
      <Icon aria-hidden="true" />
    </button>
  );

  return (
    <div className={`rte${readOnly ? " rte-readonly" : ""}`}>
      <div className="rte-toolbar" role="toolbar" aria-label="Format del text">
        <select
          className="rte-select"
          value={block}
          onChange={(event) => exec("formatBlock", `<${event.target.value}>`)}
          aria-label="Tipus de bloc"
          disabled={readOnly}
        >
          {BLOCKS.map((b) => (
            <option key={b.value} value={b.value}>{b.label}</option>
          ))}
        </select>
        <span className="rte-sep" aria-hidden="true" />
        {toolButton("bold", FiBold, "Negreta (Ctrl+B)")}
        {toolButton("italic", FiItalic, "Cursiva (Ctrl+I)")}
        {toolButton("underline", FiUnderline, "Subratllat (Ctrl+U)")}
        <span className="rte-sep" aria-hidden="true" />
        {toolButton("insertUnorderedList", FiList, "Llista amb pics")}
        {toolButton("insertOrderedList", MdFormatListNumbered, "Llista numerada")}
        <button
          type="button"
          className="rte-btn"
          onMouseDown={(event) => event.preventDefault()}
          onClick={addLink}
          aria-label="Afegeix un enllaç (Ctrl+K)"
          title="Afegeix un enllaç (Ctrl+K)"
          disabled={readOnly}
        >
          <FiLink aria-hidden="true" />
        </button>
        <span className="rte-sep" aria-hidden="true" />
        {toolButton("undo", FiCornerUpLeft, "Desfés (Ctrl+Z)")}
        {toolButton("redo", FiCornerUpRight, "Refés (Ctrl+Y)")}
      </div>
      <div
        ref={editorRef}
        className="rte-content"
        contentEditable={!readOnly}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        aria-readonly={readOnly}
        onInput={emit}
        onPaste={onPaste}
        onKeyDown={onKeyDown}
        onKeyUp={refreshState}
        onMouseUp={refreshState}
        spellCheck
        lang="ca"
      />
    </div>
  );
}

export default RichTextEditor;
