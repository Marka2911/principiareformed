'use strict';
const { Router } = require('express');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const permissions = require('../permissions');
const { expandOccurrences, isValidOccurrence, validDate } = require('../recurrence');
const { fail, find, checkVersion, validateMeeting, occurrence, newDocument, secureRoutes } = require('./helpers');
module.exports = function meetingsRoutes(store, auth, serialize) {
  const router = secureRoutes(Router(), auth, serialize);
  router.get('/', async (req, res) => {
    const { des, fins } = req.query;
    if ((des !== undefined && !validDate(des)) || (fins !== undefined && !validDate(fins)) || (des && fins && des > fins)) fail(400, 'El període de consulta no és vàlid');
    const documents = await store.read('documents');
    const meetings = await store.read('meetings');
    const users = await store.read('users');
    const values = meetings.filter(m => permissions.canViewMeeting(req.user, m)).flatMap(m => expandOccurrences(m, des, fins).map(date => occurrence(m, date, documents, users)));
    values.sort((a, b) => a.ocurrencia.localeCompare(b.ocurrencia) || a.hora.localeCompare(b.hora) || a.id.localeCompare(b.id));
    res.json(values);
  });
  router.get('/:id', async (req, res) => {
    const meeting = find(await store.read('meetings'), req.params.id, 'Reunió');
    if (!permissions.canViewMeeting(req.user, meeting)) fail(403, 'No tens permís per veure aquesta reunió');
    res.json({ meeting });
  });
  router.post('/', async (req, res) => {
    if (!permissions.canCreateMeeting(req.user)) fail(403, 'No tens permís per crear reunions');
    const users = await store.read('users');
    const fields = validateMeeting(req.body, users);
    const meeting = { ...fields, id: randomUUID(), estat: 'programada', excepcions: {}, creadorId: req.user.id, creatAt: new Date().toISOString(), version: 1 };
    await store.update('meetings', async meetings => {
      if (meeting.tipus === 'espontania') await store.update('documents', docs => { docs.push(newDocument(meeting, meeting.data, req.user, users)); });
      meetings.push(meeting);
    });
    res.status(201).json({ meeting });
  });
  router.put('/:id', async (req, res) => {
    const users = await store.read('users');
    let previousDate;
    const meeting = await store.update('meetings', meetings => {
      const meeting = find(meetings, req.params.id, 'Reunió');
      if (!permissions.canEditMeeting(req.user, meeting)) fail(403, 'No tens permís per editar aquesta reunió');
      checkVersion(meeting, req.body.version);
      const fields = validateMeeting(req.body, users, meeting);
      previousDate = meeting.data;
      Object.assign(meeting, fields); meeting.version++; return meeting;
    });
    // A spontaneous meeting has a single minutes document: keep it attached when the date moves.
    if (meeting.tipus === 'espontania' && previousDate !== meeting.data) {
      await store.update('documents', docs => {
        const doc = docs.find(d => d.meetingId === meeting.id && d.ocurrencia === previousDate);
        if (doc && !docs.some(d => d.meetingId === meeting.id && d.ocurrencia === meeting.data)) doc.ocurrencia = meeting.data;
      });
    }
    res.json({ meeting });
  });
  router.delete('/:id', async (req, res) => {
    await store.update('meetings', async meetings => {
      const meeting = find(meetings, req.params.id, 'Reunió');
      if (!permissions.canEditMeeting(req.user, meeting)) fail(403, 'No tens permís per eliminar aquesta reunió');
      await store.update('documents', async docs => {
        for (const doc of docs.filter(d => d.meetingId === meeting.id)) {
          await fs.unlink(path.join(store.dataDir, 'pdfs', `${doc.id}.pdf`)).catch(e => { if (e.code !== 'ENOENT') throw e; });
          docs.splice(docs.indexOf(doc), 1);
        }
      });
      meetings.splice(meetings.indexOf(meeting), 1);
    });
    res.sendStatus(204);
  });
  router.patch('/:id/ocurrencies/:data', async (req, res) => {
    if (!['programada', 'cancel·lada'].includes(req.body.estat)) fail(400, 'L’estat no és vàlid');
    const meeting = await store.update('meetings', meetings => {
      const meeting = find(meetings, req.params.id, 'Reunió');
      if (!permissions.canEditMeeting(req.user, meeting)) fail(403, 'No tens permís per editar aquesta reunió');
      if (!isValidOccurrence(meeting, req.params.data)) fail(404, 'La sessió no existeix');
      // The contract allows an estat-only PATCH. If supplied, version is checked.
      if (req.body.version !== undefined) checkVersion(meeting, req.body.version);
      if (meeting.tipus === 'espontania') meeting.estat = req.body.estat;
      else meeting.excepcions[req.params.data] = { estat: req.body.estat };
      meeting.version++; return meeting;
    });
    res.json({ occurrence: occurrence(meeting, req.params.data, await store.read('documents'), await store.read('users')) });
  });
  return router;
};
