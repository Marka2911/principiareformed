# API de gestió de reunions — contracte

All routes are under `/api` and use JSON. The session lives in an HttpOnly cookie, `principia_sessio`, signed with HMAC and valid for 7 days. Errors come back as `{ "error": "<missatge en català>" }` with the right status: 400 validation, 401 not logged in, 403 no permission, 404 not found, 409 version conflict.

## Models (stored in `server/data/*.json`, which is gitignored)
- User (public): `{ id, nom, email, rol: "admin"|"gestor"|"membre"|"pendent", creatAt, version }` — never send `passwordHash`/`salt`.
- Meeting: `{ id, titol, tipus: "espontania"|"permanent", data: "YYYY-MM-DD", hora: "HH:MM", duradaMin, enllac, descripcio (≤255), assignats: [userId], estat: "programada"|"cancel·lada"|"finalitzada", recurrencia: null | { freq: "setmanal"|"quinzenal"|"mensual", fins: "YYYY-MM-DD" }, excepcions: { "YYYY-MM-DD": { estat } }, creadorId, creatAt, version }`
- Occurrence (computed): `{ ...meeting, ocurrencia: "YYYY-MM-DD", estat, documentId|null, assignatsInfo: [{id, nom}] }`. A spontaneous meeting has one occurrence, `ocurrencia = data`.
- Document: `{ id, meetingId, ocurrencia, contingutHtml, estat: "esborrany"|"finalitzat", tePdf: bool, actualitzatPer: {id, nom}, actualitzatAt, version }`

## Roles
- admin: everything.
- gestor: creates meetings. Can view, edit and delete meetings they created or are assigned to. Can finalise those meetings.
- membre: can view meetings they are assigned to, edit their drafts (not finalised minutes) and view the PDF.
- pendent: only `/auth/me` and `/auth/logout`. Everything else returns 403 "Compte pendent d'aprovació".

## Endpoints
| Method | Route | Body | Returns |
|---|---|---|---|
| POST | /auth/register | {nom, email, password (≥8)} | 201 {user}, rol "pendent", starts a session |
| POST | /auth/login | {email, password} | {user} |
| POST | /auth/logout | — | 204 |
| GET | /auth/me | — | {user} or 401 |
| GET | /users | — (admin) | [user] |
| GET | /users/assignables | — (admin, gestor) | [{id, nom, rol}] users that are not pending |
| PATCH | /users/:id | {rol, version} (admin) | {user}. Changing your own role away from admin, or demoting the last admin → 400 |
| DELETE | /users/:id | — (admin, not self) | 204. Also removed from `assignats` |
| GET | /meetings?des=YYYY-MM-DD&fins=YYYY-MM-DD | — | [occurrence] sorted by date and time, only accessible ones |
| GET | /meetings/:id | — | {meeting} |
| POST | /meetings | meeting fields (admin, gestor) | 201 {meeting}. A spontaneous meeting also gets its document created |
| PUT | /meetings/:id | fields + version | {meeting}. `tipus` cannot change. If a spontaneous meeting's date moves, its minutes move with it |
| DELETE | /meetings/:id | — | 204 (also deletes its documents and PDFs) |
| PATCH | /meetings/:id/ocurrencies/:data | {estat: "programada"|"cancel·lada"} | {occurrence} |
| GET | /documents | — | [{document without contingutHtml, reunio: {id, titol, tipus, hora}}] accessible ones |
| GET | /documents/:meetingId/:data | — | {document, reunio: occurrence}. Creates the document from its template on first access (if the occurrence exists) |
| PUT | /documents/:id | {contingutHtml, version} | {document}. The HTML is cleaned on the server |
| POST | /documents/:id/finalitzar | {contingutHtml, version} (admin, gestor) | {document, reunio}. Saves, marks the occurrence finished, generates the PDF; the document stays editable |
| GET | /documents/:id/pdf[?download=1] | — | application/pdf (inline or attachment) |

Allowed HTML: `h2 h3 p br strong b em i u ul ol li a[href]` (only `http:`/`https:`/`mailto:`).
