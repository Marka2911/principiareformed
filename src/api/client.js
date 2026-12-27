// Small wrapper around fetch for the Principia API (/api).
// Session cookies travel automatically (same origin / CRA proxy).

export class ApiError extends Error {
  constructor(status, message, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function request(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "No s'ha pogut connectar amb el servidor. Comprova la connexió.");
  }

  if (response.status === 204) return null;

  let data = null;
  const type = response.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const message = data?.error || defaultMessage(response.status);
    throw new ApiError(response.status, message, data);
  }
  return data;
}

function defaultMessage(status) {
  if (status === 401) return "Cal iniciar sessió.";
  if (status === 403) return "No tens permís per fer aquesta acció.";
  if (status === 404) return "No s'ha trobat el recurs.";
  if (status === 409) return "Algú altre ha desat canvis mentrestant.";
  return "S'ha produït un error inesperat.";
}

const api = {
  get: (path) => request("GET", path),
  post: (path, body = {}) => request("POST", path, body),
  put: (path, body) => request("PUT", path, body),
  patch: (path, body) => request("PATCH", path, body),
  del: (path) => request("DELETE", path),
};

export default api;

export const pdfUrl = (documentId, download = false) =>
  `/api/documents/${encodeURIComponent(documentId)}/pdf${download ? "?download=1" : ""}`;
