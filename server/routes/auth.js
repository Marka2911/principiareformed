'use strict';
const { Router } = require('express');
const { randomUUID } = require('node:crypto');
const { hashPassword, verifyPassword, publicUser } = require('../auth');
const { credentials, fail } = require('./helpers');
module.exports = function authRoutes(store, auth) {
  const router = Router();
  router.post('/register', async (req, res) => {
    const { email, nom } = credentials(req.body, true);
    const password = await hashPassword(req.body.password);
    const user = await store.update('users', users => {
      if (users.some(u => u.email.toLowerCase() === email)) fail(400, 'Ja hi ha un compte amb aquest correu electrònic');
      const user = { id: randomUUID(), nom, email, rol: 'pendent', creatAt: new Date().toISOString(), version: 1, ...password };
      users.push(user); return user;
    });
    await auth.startSession(req, res, user);
    res.status(201).json({ user: publicUser(user) });
  });
  router.post('/login', async (req, res) => {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const user = (await store.read('users')).find(u => u.email.toLowerCase() === email);
    if (!await verifyPassword(req.body.password, user)) fail(401, 'Correu o contrasenya incorrectes');
    await auth.startSession(req, res, user); res.json({ user: publicUser(user) });
  });
  router.post('/logout', (req, res) => { auth.logout(req, res); res.sendStatus(204); });
  router.get('/me', auth.requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));
  return router;
};
