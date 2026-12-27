'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { createStore } = require('../store');
const { hashPassword, verifyPassword } = require('../auth');
const { createApp } = require('../index');
const { expandOccurrences, isValidOccurrence, validDate } = require('../recurrence');
const permissions = require('../permissions');
const { sanitize } = require('../sanitize');

async function temporary(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'principia-test-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  return dir;
}
async function fixture(t) {
  const dataDir = await temporary(t);
  const app = createApp({ dataDir });
  await app.locals.auth.ready;
  const server = await new Promise(resolve => { const instance = app.listen(0, '127.0.0.1', () => resolve(instance)); });
  t.after(() => new Promise((resolve, reject) => { server.close(error => error ? reject(error) : resolve()); server.closeAllConnections(); }));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  async function request(route, { method = 'GET', body, cookie } = {}) {
    const response = await fetch(`${base}${route}`, { method, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    const json = response.status === 204 ? null : response.headers.get('content-type')?.includes('application/json') ? await response.json() : Buffer.from(await response.arrayBuffer());
    return { status: response.status, json, cookie: response.headers.get('set-cookie')?.split(';')[0], headers: response.headers };
  }
  async function addUser(rol, nom = rol) {
    const user = { id: randomUUID(), nom, email: `${randomUUID()}@exemple.cat`, rol, creatAt: new Date().toISOString(), version: 1, ...await hashPassword('contrasenya123') };
    await app.locals.store.update('users', users => users.push(user));
    const session = await request('/auth/login', { method: 'POST', body: { email: user.email, password: 'contrasenya123' } });
    assert.equal(session.status, 200);
    return { user, cookie: session.cookie };
  }
  const meetingFields = (extra = {}) => ({ titol: 'Reunió d’equip · acció i col·laboració', tipus: 'espontania', data: '2026-12-03', hora: '10:30', duradaMin: 60, enllac: 'https://exemple.cat/reunio', descripcio: 'Coordinació de l’equip', assignats: [], recurrencia: null, ...extra });
  return { app, store: app.locals.store, dataDir, request, addUser, meetingFields };
}

test('Les contrasenyes utilitzen sals diferents i es verifiquen', async () => {
  const a = await hashPassword('àèéíïòóúüç·l');
  const b = await hashPassword('àèéíïòóúüç·l');
  assert.notEqual(a.salt, b.salt); assert.equal(a.salt.length, 32); assert.notEqual(a.passwordHash, b.passwordHash);
  assert.equal(await verifyPassword('àèéíïòóúüç·l', a), true);
  assert.equal(await verifyPassword('incorrecta', a), false);
  assert.equal(await verifyPassword(null, a), false);
});

test('20 escriptures concurrents persisteixen; el JSON corrupte no es reemplaça', async t => {
  const dataDir = await temporary(t);
  const store = createStore(dataDir);
  assert.deepEqual(await store.read('users'), []);
  await Promise.all(Array.from({ length: 20 }, (_, id) => store.update('users', async users => { await new Promise(resolve => setTimeout(resolve, id % 3)); users.push({ id }); })));
  const values = JSON.parse(await fs.readFile(path.join(dataDir, 'users.json'), 'utf8'));
  assert.equal(values.length, 20); assert.equal(new Set(values.map(u => u.id)).size, 20);
  await fs.writeFile(path.join(dataDir, 'users.json'), '{corrupte');
  await assert.rejects(store.update('users', users => users.push({ id: 21 })));
  assert.equal(await fs.readFile(path.join(dataDir, 'users.json'), 'utf8'), '{corrupte');
  await fs.writeFile(path.join(dataDir, 'users.json'), '[]');
  await store.update('users', users => users.push({ id: 22 }));
  assert.equal((await store.read('users'))[0].id, 22);
});

test('Matriu de permisos per rol, autoria, assignació i estat del document', () => {
  const meeting = { creadorId: 'creador', assignats: ['assignat'] };
  for (const rol of ['admin', 'gestor', 'membre', 'pendent']) {
    for (const id of ['creador', 'assignat', 'extern']) {
      const user = { rol, id };
      const manages = rol === 'admin' || (rol === 'gestor' && id !== 'extern');
      const views = manages || (rol === 'membre' && id === 'assignat');
      assert.equal(permissions.canViewMeeting(user, meeting), views);
      assert.equal(permissions.canEditMeeting(user, meeting), manages);
      assert.equal(permissions.canCreateMeeting(user), ['admin', 'gestor'].includes(rol));
      assert.equal(permissions.canFinalize(user, meeting), manages);
      assert.equal(permissions.canViewPdf(user, meeting), views);
      assert.equal(permissions.canEditDocument(user, meeting, { estat: 'esborrany' }), views);
      assert.equal(permissions.canEditDocument(user, meeting, { estat: 'finalitzat' }), manages);
    }
  }
});

test('Recurrències UTC: setmanal, quinzenal, mensual, límits i dia 31', () => {
  const meeting = { tipus: 'permanent', data: '2026-01-31', recurrencia: { freq: 'mensual', fins: '2026-07-31' } };
  assert.deepEqual(expandOccurrences(meeting, '2026-01-01', '2026-12-31'), ['2026-01-31', '2026-03-31', '2026-05-31', '2026-07-31']);
  assert.equal(isValidOccurrence(meeting, '2026-02-28'), false);
  assert.equal(isValidOccurrence(meeting, '2026-07-31'), true);
  const weekly = { ...meeting, data: '2026-03-22', recurrencia: { freq: 'setmanal', fins: '2026-04-05' } };
  assert.deepEqual(expandOccurrences(weekly, '2026-03-01', '2026-05-01'), ['2026-03-22', '2026-03-29', '2026-04-05']);
  assert.deepEqual(expandOccurrences({ ...weekly, recurrencia: { freq: 'quinzenal', fins: '2026-04-05' } }), ['2026-03-22', '2026-04-05']);
  assert.deepEqual(expandOccurrences({ tipus: 'espontania', data: '2026-12-03' }, '2026-12-03', '2026-12-03'), ['2026-12-03']);
  assert.deepEqual(expandOccurrences({ tipus: 'espontania', data: '2026-12-03' }, '2026-12-04', '2026-12-05'), []);
  const capped = { tipus: 'permanent', data: '2024-02-29', recurrencia: { freq: 'setmanal' } };
  assert.ok(expandOccurrences(capped).every(date => date <= '2026-02-28'));
  assert.equal(validDate('2026-02-29'), false); assert.equal(validDate('2024-02-29'), true);
});

test('La neteja elimina scripts, atributs d’esdeveniment i enllaços perillosos', () => {
  const value = sanitize('<script>alert(1)</script><p onerror="x">Acció<img src=x onerror=x><a href="javascript:alert(1)">A</a><a href="https://exemple.cat">B</a></p>');
  assert.doesNotMatch(value, /script|onerror|javascript:|<img/);
  assert.match(value, /href="https:\/\/exemple.cat"/); assert.match(value, /rel="noopener noreferrer"/); assert.match(value, /target="_blank"/);
  assert.throws(() => sanitize('a'.repeat(512001)), { status: 400 });
});

test('Registre pendent, galeta, sessió, aprovació immediata i errors de rutes', async t => {
  const f = await fixture(t);
  assert.equal((await f.request('/auth/me')).status, 401);
  assert.equal((await f.request('/ruta-inexistent')).status, 404);
  assert.equal((await f.request('/users/ruta/inexistent')).status, 404);
  const registration = await f.request('/auth/register', { method: 'POST', body: { nom: 'Núria', email: 'NURIA@exemple.cat', password: 'contrasenya123' } });
  assert.equal(registration.status, 201); assert.equal(registration.json.user.rol, 'pendent');
  assert.equal(registration.json.user.email, 'nuria@exemple.cat');
  assert.equal(registration.json.user.passwordHash, undefined); assert.equal(registration.json.user.salt, undefined);
  assert.match(registration.headers.get('set-cookie'), /HttpOnly; SameSite=Lax; Path=\/; Max-Age=604800/);
  const cookie = registration.cookie;
  assert.equal((await f.request('/auth/me', { cookie })).status, 200);
  const blocked = await f.request('/meetings', { cookie });
  assert.equal(blocked.status, 403); assert.equal(blocked.json.error, "Compte pendent d'aprovació");
  const admin = await f.addUser('admin');
  const patch = await f.request(`/users/${registration.json.user.id}`, { method: 'PATCH', cookie: admin.cookie, body: { rol: 'membre', version: 1 } });
  assert.equal(patch.status, 200);
  assert.equal((await f.request('/meetings', { cookie })).status, 200);
  const conflict = await f.request(`/users/${registration.json.user.id}`, { method: 'PATCH', cookie: admin.cookie, body: { rol: 'gestor', version: 1 } });
  assert.equal(conflict.status, 409); assert.equal(conflict.json.actual.version, 2); assert.equal(conflict.json.actual.passwordHash, undefined);
  assert.equal((await f.request(`/users/${admin.user.id}`, { method: 'PATCH', cookie: admin.cookie, body: { rol: 'membre', version: 1 } })).status, 400);
  assert.equal((await f.request(`/users/${admin.user.id}`, { method: 'DELETE', cookie: admin.cookie })).status, 400);
  assert.equal((await f.request('/auth/login', { method: 'POST', body: { email: 'absent@exemple.cat', password: 'incorrecta' } })).json.error, 'Correu o contrasenya incorrectes');
  const logout = await f.request('/auth/logout', { method: 'POST', cookie });
  assert.equal(logout.status, 204); assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
});

test('Versions atòmiques, restriccions de rols i documents espontanis', async t => {
  const f = await fixture(t);
  const manager = await f.addUser('gestor');
  const member = await f.addUser('membre');
  const stranger = await f.addUser('membre');
  const created = await f.request('/meetings', { method: 'POST', cookie: manager.cookie, body: f.meetingFields({ assignats: [member.user.id] }) });
  assert.equal(created.status, 201);
  const meeting = created.json.meeting;
  const url = `/meetings/${meeting.id}`;
  assert.equal((await f.request(url, { cookie: stranger.cookie })).status, 403);
  assert.deepEqual((await f.request('/meetings', { cookie: stranger.cookie })).json, []);
  assert.equal((await f.request(url, { method: 'PUT', cookie: member.cookie, body: { titol: 'Canvi', version: 1 } })).status, 403);
  const [a, b] = await Promise.all(['A', 'B'].map(titol => f.request(url, { method: 'PUT', cookie: manager.cookie, body: { titol, version: 1 } })));
  assert.deepEqual([a.status, b.status].sort(), [200, 409]);
  assert.equal([a, b].find(r => r.status === 409).json.actual.version, 2);
  const docs = await f.store.read('documents'); assert.equal(docs.length, 1);
  const doc = docs[0];
  assert.equal((await f.request(`/documents/${meeting.id}/${meeting.data}`, { cookie: stranger.cookie })).status, 403);
  assert.equal((await f.request(`/documents/${doc.id}`, { method: 'PUT', cookie: member.cookie, body: { contingutHtml: '<p>Acta</p>', version: 1 } })).status, 200);
  assert.equal((await f.request(`/documents/${doc.id}`, { method: 'PUT', cookie: member.cookie, body: { contingutHtml: '<p>Antiga</p>', version: 1 } })).status, 409);
  assert.equal((await f.request(`/documents/${doc.id}/pdf`, { cookie: member.cookie })).json.error, "Encara no s'ha generat el PDF");
  assert.equal((await f.request(`/documents/${doc.id}/finalitzar`, { method: 'POST', cookie: member.cookie, body: { contingutHtml: '<p>Acta</p>', version: 2 } })).status, 403);
});

test('Documents recurrents idempotents, independents, finalització, PDF i edició posterior', async t => {
  const f = await fixture(t);
  const manager = await f.addUser('gestor', 'Àngels Col·laboració');
  const member = await f.addUser('membre');
  const create = await f.request('/meetings', { method: 'POST', cookie: manager.cookie, body: f.meetingFields({ tipus: 'permanent', assignats: [member.user.id], recurrencia: { freq: 'setmanal', fins: '2026-12-17' } }) });
  assert.equal(create.status, 201); const meeting = create.json.meeting;
  const firstUrl = `/documents/${meeting.id}/2026-12-03`;
  const results = await Promise.all(Array.from({ length: 8 }, () => f.request(firstUrl, { cookie: manager.cookie })));
  assert.ok(results.every(r => r.status === 200));
  assert.equal(new Set(results.map(r => r.json.document.id)).size, 1);
  const first = results[0].json.document;
  const second = await f.request(`/documents/${meeting.id}/2026-12-10`, { cookie: manager.cookie });
  assert.notEqual(first.id, second.json.document.id); assert.equal((await f.store.read('documents')).length, 2);
  const html = '<h2>Acords à è é í ï ò ó ú ü ç l·l</h2><p>Text <strong>negreta</strong>, <em>cursiva</em>, <u>subratllat</u> i <a href="https://exemple.cat">enllaç</a>.</p><ol><li>Primer acord</li><li>Segon acord</li></ol>' + '<h3>Seguiment</h3><p>Revisió de les tasques i coordinació de l’equip.</p>'.repeat(80);
  const final = await f.request(`/documents/${first.id}/finalitzar`, { method: 'POST', cookie: manager.cookie, body: { contingutHtml: html, version: first.version } });
  assert.equal(final.status, 200, JSON.stringify(final.json)); assert.equal(final.json.document.estat, 'finalitzat');
  assert.equal(final.json.document.tePdf, true); assert.equal(final.json.reunio.estat, 'finalitzada');
  assert.equal((await f.store.read('documents')).find(d => d.id === second.json.document.id).estat, 'esborrany');
  const bytes = await fs.readFile(path.join(f.dataDir, 'pdfs', `${first.id}.pdf`)); assert.equal(bytes.subarray(0, 4).toString(), '%PDF');
  const pdf = await f.request(`/documents/${first.id}/pdf?download=1`, { cookie: member.cookie });
  assert.equal(pdf.status, 200); assert.equal(pdf.json.subarray(0, 4).toString(), '%PDF'); assert.match(pdf.headers.get('content-disposition'), /^attachment; filename="acta-[a-z0-9-]+-2026-12-03.pdf"$/);
  const edit = await f.request(`/documents/${first.id}`, { method: 'PUT', cookie: manager.cookie, body: { contingutHtml: '<p>Correcció final<script>x</script></p>', version: final.json.document.version } });
  assert.equal(edit.status, 200); assert.equal(edit.json.document.estat, 'finalitzat'); assert.doesNotMatch(edit.json.document.contingutHtml, /script/);
  const refinal = await f.request(`/documents/${first.id}/finalitzar`, { method: 'POST', cookie: manager.cookie, body: { contingutHtml: edit.json.document.contingutHtml, version: edit.json.document.version } });
  assert.equal(refinal.status, 200);
  const list = await f.request('/documents', { cookie: manager.cookie }); assert.equal(list.json.length, 2); assert.equal(list.json[0].contingutHtml, undefined);
  const occurrences = await f.request('/meetings?des=2026-12-01&fins=2026-12-31', { cookie: manager.cookie });
  assert.equal(occurrences.json.length, 3); assert.equal(occurrences.json[0].estat, 'finalitzada'); assert.equal(occurrences.json[0].documentId, first.id); assert.equal(occurrences.json[2].documentId, null);
  const cancel = await f.request(`/meetings/${meeting.id}/ocurrencies/2026-12-17`, { method: 'PATCH', cookie: manager.cookie, body: { estat: 'cancel·lada' } });
  assert.equal(cancel.status, 200); assert.equal(cancel.json.occurrence.estat, 'cancel·lada');
  assert.equal((await f.request(`/meetings/${meeting.id}`, { method: 'DELETE', cookie: manager.cookie })).status, 204);
  assert.equal((await f.store.read('documents')).length, 0); await assert.rejects(fs.access(path.join(f.dataDir, 'pdfs', `${first.id}.pdf`)));
});

test('Validació de camps, dates, recurrència, assignacions i contingut', async t => {
  const f = await fixture(t); const admin = await f.addUser('admin'); const pending = await f.addUser('pendent');
  for (const invalid of [{ titol: '' }, { titol: 'a'.repeat(121) }, { tipus: 'altre' }, { data: '2026-02-30' }, { hora: '24:00' }, { enllac: 'javascript:alert(1)' }, { descripcio: 'a'.repeat(256) }, { assignats: ['inexistent'] }, { assignats: [pending.user.id] }, { tipus: 'permanent', recurrencia: null }, { tipus: 'permanent', recurrencia: { freq: 'mensual', fins: '2026-12-02' } }]) {
    const result = await f.request('/meetings', { method: 'POST', cookie: admin.cookie, body: f.meetingFields(invalid) });
    assert.equal(result.status, 400, JSON.stringify(invalid)); assert.equal(typeof result.json.error, 'string');
  }
});
