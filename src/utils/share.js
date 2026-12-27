import { copyText } from "./clipboard";

/*
 * Shares a link with the system share sheet when the browser has one (mostly mobile),
 * otherwise copies the link to the clipboard.
 * Resolves to "shared", "copied" or "cancelled" (the user closed the share sheet);
 * rejects only if neither sharing nor copying worked.
 */
export async function shareLink({ title, text, url = window.location.href }) {
  const data = { title, text, url };
  if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
    try {
      await navigator.share(data);
      return "shared";
    } catch (error) {
      if (error?.name === "AbortError") return "cancelled";
      // Share sheet unavailable or refused: fall back to copying.
    }
  }
  await copyText(url);
  return "copied";
}
