// Copies text to the clipboard. Uses the Clipboard API when the page is allowed to,
// and falls back to a hidden textarea (plain http, older browsers). Rejects on failure.
export async function copyText(text) {
  if (navigator.clipboard?.writeText && window.isSecureContext !== false) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Permission denied or unavailable: try the fallback below.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  const previous = document.activeElement;
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand?.("copy") === true;
  } finally {
    textarea.remove();
    previous?.focus?.();
  }
  if (!copied) throw new Error("No s'ha pogut copiar al porta-retalls");
}
