'use strict';
const { Router } = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const permissions = require('../permissions');
const { isValidOccurrence } = require('../recurrence');
const { sanitize } = require('../sanitize');
const { generateMinutesPdf } = require('../pdf');
const { fail, find, checkVersion, occurrence, newDocument, secureRoutes } = require('./helpers');
module.exports = function documentsRoutes(store, auth, serialize) {
  const router = secureRoutes(Router(), auth, serialize);
  router.get('/', async (req, res) => {
    const meetings = await store.read('meetings');
    const values = (await store.read('documents')).flatMap(({ contingutHtml, ...doc }) => {
      const meeting = meetings.find(m => m.id === doc.meetingId);
      if (!meeting || !permissions.canViewMeeting(req.user, meeting)) return [];
      const { id, titol, tipus, hora } = meeting;
      return [{ ...doc, reunio: { id, titol, tipus, hora } }];
    });
    res.json(values);
  });
  router.get('/:id/pdf', async (req, res) => {
    const doc = find(await store.read('documents'), req.params.id, 'Document');
    const meeting = find(await store.read('meetings'), doc.meetingId, 'Reunió');
    if (!permissions.canViewPdf(req.user, meeting)) fail(403, 'No tens permís per veure aquest PDF');
    const file = path.join(store.dataDir, 'pdfs', `${doc.id}.pdf`);
    try { await fs.access(file); } catch (error) { if (error.code === 'ENOENT') fail(404, "Encara no s'ha generat el PDF"); throw error; }
    if (!doc.tePdf) fail(404, "Encara no s'ha generat el PDF");
    const slug = meeting.titol.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'reunio';
    res.setHeader('Content-Disposition', `${req.query.download === '1' ? 'attachment' : 'inline'}; filename="acta-${slug}-${doc.ocurrencia}.pdf"`);
    res.type('application/pdf');
    await new Promise((resolve, reject) => res.sendFile(file, error => error ? reject(error) : resolve()));
  });
  router.get('/:meetingId/:data', async (req, res) => {
    const meeting = find(await store.read('meetings'), req.params.meetingId, 'Reunió');
    if (!permissions.canViewMeeting(req.user, meeting)) fail(403, 'No tens permís per veure aquesta reunió');
    const users = await store.read('users');
    const document = await store.update('documents', docs => {
      let document = docs.find(d => d.meetingId === meeting.id && d.ocurrencia === req.params.data);
      // Existing minutes stay reachable even if the schedule later changed; new ones need a real session.
      if (!document) {
        if (!isValidOccurrence(meeting, req.params.data)) fail(404, 'La sessió no existeix');
        document = newDocument(meeting, req.params.data, req.user, users); docs.push(document);
      }
      return document;
    });
    res.json({ document, reunio: occurrence(meeting, req.params.data, [document], users) });
  });
  router.put('/:id', async (req, res) => {
    const meetings = await store.read('meetings');
    const document = await store.update('documents', docs => {
      const document = find(docs, req.params.id, 'Document');
      const meeting = find(meetings, document.meetingId, 'Reunió');
      if (!permissions.canEditDocument(req.user, meeting, document)) fail(403, 'No tens permís per editar aquesta acta');
      checkVersion(document, req.body.version);
      document.contingutHtml = sanitize(req.body.contingutHtml);
      document.actualitzatPer = { id: req.user.id, nom: req.user.nom };
      document.actualitzatAt = new Date().toISOString(); document.version++; return document;
    });
    res.json({ document });
  });
  router.post('/:id/finalitzar', async (req, res) => {
    // Order matters: (1) validate, (2) render the PDF to a staged file, (3) commit the
    // document, (4) publish the PDF, (5) mark the occurrence finished. A failure before (3)
    // changes nothing; a failure after it leaves the saved minutes intact and finalizing
    // again repairs the rest. Requests are serialized, so nothing interleaves.
    const users = await store.read('users');
    const current = find(await store.read('documents'), req.params.id, 'Document');
    const meeting = find(await store.read('meetings'), current.meetingId, 'Reunió');
    if (!permissions.canFinalize(req.user, meeting)) fail(403, 'No tens permís per finalitzar aquesta acta');
    checkVersion(current, req.body.version);
    const next = { ...current, contingutHtml: sanitize(req.body.contingutHtml), estat: 'finalitzat', tePdf: true,
      actualitzatPer: { id: req.user.id, nom: req.user.nom }, actualitzatAt: new Date().toISOString(), version: current.version + 1 };
    const finalPath = path.join(store.dataDir, 'pdfs', `${current.id}.pdf`);
    const staged = `${finalPath}.${randomBytes(8).toString('hex')}.staged`;
    const finalOccurrence = { ...occurrence(meeting, current.ocurrencia, [current]), estat: 'finalitzada' };
    await generateMinutesPdf({ meeting, occurrence: finalOccurrence, document: next, users, outPath: staged });
    let document;
    try {
      document = await store.update('documents', docs => {
        const doc = find(docs, req.params.id, 'Document');
        checkVersion(doc, req.body.version);
        Object.assign(doc, next); return doc;
      });
      await fs.rename(staged, finalPath);
    } finally {
      await fs.unlink(staged).catch(() => {});
    }
    const updatedMeeting = await store.update('meetings', meetings => {
      const m = find(meetings, meeting.id, 'Reunió');
      if (m.tipus === 'espontania') m.estat = 'finalitzada';
      else m.excepcions[document.ocurrencia] = { estat: 'finalitzada' };
      m.version++; return m;
    });
    res.json({ document, reunio: occurrence(updatedMeeting, document.ocurrencia, [document], users) });
  });
  return router;
};
