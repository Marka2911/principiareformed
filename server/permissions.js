'use strict';
const active = u => u && ['admin', 'gestor', 'membre'].includes(u.rol);
const assigned = (u, m) => (m.assignats || []).includes(u.id);
const manages = (u, m) => active(u) && (u.rol === 'admin' || (u.rol === 'gestor' && (m.creadorId === u.id || assigned(u, m))));
const canViewMeeting = (u, m) => active(u) && (manages(u, m) || (u.rol === 'membre' && assigned(u, m)));
const canEditDocument = (u, m, d) => manages(u, m) || (active(u) && u.rol === 'membre' && assigned(u, m) && d.estat === 'esborrany');
module.exports = {
  canViewMeeting, canEditMeeting: manages,
  canCreateMeeting: u => active(u) && ['admin', 'gestor'].includes(u.rol),
  canEditDocument, canFinalize: manages, canViewPdf: canViewMeeting,
};
