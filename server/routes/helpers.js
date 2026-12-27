'use strict';
const { randomUUID } = require('node:crypto');
const { validDate } = require('../recurrence');
const { templateFor } = require('../templates');
function fail(status, message) { const error = new Error(message); error.status = status; error.isPublic = true; throw error; }
function checkVersion(entity, version, actual = entity) {
  if (!Number.isInteger(version)) fail(400, 'Cal indicar una versió vàlida');
  if (entity.version !== version) {
    const error = new Error('Algú altre ha desat canvis mentrestant. Recarrega per veure la darrera versió.');
    error.status = 409; error.isPublic = true; error.actual = actual; throw error;
  }
}
const find = (items, id, label = 'Element') => items.find(item => item.id === id) || fail(404, `${label} no trobat`);
function credentials(body, registering = false) {
  if (typeof body.email !== 'string' || body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) fail(400, 'El correu electrònic no és vàlid');
  if (typeof body.password !== 'string' || body.password.length < 8) fail(400, 'La contrasenya ha de tenir com a mínim 8 caràcters');
  if (registering && (typeof body.nom !== 'string' || !body.nom.trim() || body.nom.trim().length > 120)) fail(400, 'Cal indicar un nom de com a màxim 120 caràcters');
  return { email: body.email.trim().toLowerCase(), nom: body.nom?.trim() };
}
function validateMeeting(body, users, previous) {
  const value = { ...previous, ...body };
  if (typeof value.titol !== 'string' || !value.titol.trim() || value.titol.trim().length > 120) fail(400, 'El títol és obligatori i no pot superar els 120 caràcters');
  if (!['espontania', 'permanent'].includes(value.tipus)) fail(400, 'El tipus de reunió no és vàlid');
  if (previous && value.tipus !== previous.tipus) fail(400, 'El tipus de reunió no es pot canviar un cop creada');
  if (!validDate(value.data)) fail(400, 'La data no és vàlida');
  if (typeof value.hora !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value.hora)) fail(400, 'L’hora no és vàlida');
  const enllac = value.enllac ?? '';
  if (typeof enllac !== 'string') fail(400, 'L’enllaç no és vàlid');
  if (enllac) {
    try { if (!['http:', 'https:'].includes(new URL(enllac).protocol)) throw new Error(); }
    catch { fail(400, 'L’enllaç ha de ser una adreça HTTP o HTTPS'); }
  }
  const descripcio = value.descripcio ?? '';
  if (typeof descripcio !== 'string' || descripcio.length > 255) fail(400, 'La descripció no pot superar els 255 caràcters');
  const assignats = value.assignats ?? [];
  if (!Array.isArray(assignats) || assignats.some(id => typeof id !== 'string' || !users.some(u => u.id === id && u.rol !== 'pendent'))) fail(400, 'Les persones assignades han de ser usuàries actives existents');
  const duradaMin = value.duradaMin ?? 60;
  if (!Number.isInteger(duradaMin) || duradaMin < 1 || duradaMin > 1440) fail(400, 'La durada ha de ser un nombre enter entre 1 i 1440 minuts');
  let recurrencia = null;
  if (value.tipus === 'permanent') {
    const r = value.recurrencia;
    if (!r || !['setmanal', 'quinzenal', 'mensual'].includes(r.freq) || (r.fins != null && r.fins !== '' && (!validDate(r.fins) || r.fins < value.data))) fail(400, 'La recurrència o la data de finalització no són vàlides');
    recurrencia = { freq: r.freq, fins: r.fins || null };
  } else if (value.recurrencia != null) fail(400, 'Les reunions espontànies no poden tenir recurrència');
  return { titol: value.titol.trim(), tipus: value.tipus, data: value.data, hora: value.hora, duradaMin, enllac, descripcio, assignats: [...new Set(assignats)], recurrencia };
}
function occurrence(meeting, date, documents, users) {
  const value = { ...meeting, ocurrencia: date, estat: meeting.tipus === 'espontania' ? meeting.estat : meeting.excepcions?.[date]?.estat || meeting.estat,
    documentId: documents.find(d => d.meetingId === meeting.id && d.ocurrencia === date)?.id || null };
  // Names of assigned people, so members (who cannot list users) can see who attends.
  if (users) value.assignatsInfo = users.filter(u => (meeting.assignats || []).includes(u.id)).map(({ id, nom }) => ({ id, nom }));
  return value;
}
function newDocument(meeting, date, user, users) {
  return { id: randomUUID(), meetingId: meeting.id, ocurrencia: date, contingutHtml: templateFor(meeting, date, users), estat: 'esborrany', tePdf: false,
    actualitzatPer: { id: user.id, nom: user.nom }, actualitzatAt: new Date().toISOString(), version: 1 };
}
// One protected operation at a time (single process). The lock is held until the whole
// operation settles — not until the client disconnects — so operations that touch several
// JSON files (meetings, documents, PDFs) can never interleave or deadlock.
function serializeRequests() {
  let tail = Promise.resolve();
  return task => {
    const run = tail.then(task);
    tail = run.catch(() => {});
    return run;
  };
}
// Run a middleware chain to completion (each step must call next() to continue).
async function runChain(chain, req, res) {
  for (const handler of chain) {
    let proceed = false;
    let failure;
    await handler(req, res, error => { if (error) failure = error; else proceed = true; });
    if (failure) throw failure;
    if (!proceed) return;
  }
}
// Authentication, role checks and the handler all run inside the same serialized
// operation, so the user (and role) is always read fresh after any earlier change.
function secureRoutes(router, auth, serialize) {
  for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
    const register = router[method].bind(router);
    router[method] = (route, ...handlers) => register(route, (req, res, next) =>
      serialize(() => runChain([auth.requireAuth, auth.requireActive, ...handlers], req, res)).catch(next));
  }
  return router;
}
module.exports = { fail, checkVersion, find, credentials, validateMeeting, occurrence, newDocument, serializeRequests, secureRoutes };
