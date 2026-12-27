'use strict';
const escape = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function templateFor(meeting, ocurrencia, users = []) {
  const headings = meeting.tipus === 'permanent'
    ? ['Assistents', 'Revisió d’acords anteriors', 'Ordre del dia', 'Seguiment de tasques', 'Nous acords', 'Propers passos', 'Data de la propera sessió']
    : ['Assistents', 'Objectiu de la reunió', 'Punts tractats', 'Acords presos', 'Tasques i responsables', 'Observacions'];
  const names = users.filter(u => meeting.assignats.includes(u.id)).map(u => `<li>${escape(u.nom)}</li>`).join('');
  return headings.map((heading, i) => `<h2>${heading}</h2>${i === 0 && names ? `<ul>${names}</ul>` : '<p>Escriu aquí…</p>'}`).join('');
}
module.exports = { templateFor };
