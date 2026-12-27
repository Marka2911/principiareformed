// Principia's public contact details, shared by the home page, the footer and /contacte.
export const EMAIL = "principia.coop@gmail.com";
export const HANDLE = "cooprincipia";
export const ADDRESS = "Escudellers Blancs 1, 08002, Barcelona";

export const SOCIAL_URLS = {
  instagram: "https://instagram.com/cooprincipia",
  tiktok: "https://www.tiktok.com/@cooprincipia",
  x: "https://x.com/cooprincipia",
  youtube: "https://www.youtube.com/@cooprincipia",
};

// Builds a mailto: link; values are encoded so accents and line breaks survive.
export function mailtoLink({ to = EMAIL, subject, body } = {}) {
  const params = [
    subject && `subject=${encodeURIComponent(subject)}`,
    body && `body=${encodeURIComponent(body)}`,
  ].filter(Boolean);
  return `mailto:${to}${params.length ? `?${params.join("&")}` : ""}`;
}
