'use strict';
const { Router } = require('express');
const { publicUser } = require('../auth');
const { fail, find, checkVersion, secureRoutes } = require('./helpers');
module.exports = function usersRoutes(store, auth, serialize) {
  const router = secureRoutes(Router(), auth, serialize);
  router.get('/assignables', auth.requireRole('admin', 'gestor'), async (req, res) => {
    res.json((await store.read('users')).filter(u => u.rol !== 'pendent').map(({ id, nom, rol }) => ({ id, nom, rol })));
  });
  router.get('/', auth.requireRole('admin'), async (req, res) => res.json((await store.read('users')).map(publicUser)));
  router.patch('/:id', auth.requireRole('admin'), async (req, res) => {
    if (!['admin', 'gestor', 'membre', 'pendent'].includes(req.body.rol)) fail(400, 'El rol no és vàlid');
    const user = await store.update('users', users => {
      const user = find(users, req.params.id, 'Usuari');
      checkVersion(user, req.body.version, publicUser(user));
      if (req.body.rol !== 'admin' && user.rol === 'admin' && (user.id === req.user.id || users.filter(u => u.rol === 'admin').length === 1)) fail(400, 'No pots canviar el teu rol d’administració ni el de l’últim administrador');
      user.rol = req.body.rol; user.version++; return publicUser(user);
    });
    res.json({ user });
  });
  router.delete('/:id', auth.requireRole('admin'), async (req, res) => {
    await store.update('users', users => {
      const user = find(users, req.params.id, 'Usuari');
      if (user.id === req.user.id) fail(400, 'No pots eliminar el teu propi compte');
      if (user.rol === 'admin' && users.filter(u => u.rol === 'admin').length === 1) fail(400, 'No pots eliminar l’últim administrador');
      users.splice(users.indexOf(user), 1);
    });
    // Remove the deleted person from every meeting they were assigned to.
    await store.update('meetings', meetings => {
      for (const meeting of meetings) {
        if ((meeting.assignats || []).includes(req.params.id)) {
          meeting.assignats = meeting.assignats.filter(id => id !== req.params.id); meeting.version++;
        }
      }
    });
    res.sendStatus(204);
  });
  return router;
};
