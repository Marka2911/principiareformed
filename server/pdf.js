'use strict';
const PDFDocument = require('pdfkit');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { sanitize } = require('./sanitize');
const C = { primary: '#1fb6b9', dark: '#0b5560', text: '#4a7a7e', surface: '#cfe9e8' };
const decode = value => value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (whole, entity) => {
  if (entity[0] === '#') {
    const n = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '';
  }
  return ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' })[entity.toLowerCase()] || whole;
});

// HTML is sanitized first. Only the small public HTML vocabulary is tokenized.
function htmlBlocks(html) {
  const blocks = [];
  let block = null;
  const stack = [];
  const lists = [];
  function flush() { if (block?.runs.length) blocks.push(block); block = null; }
  for (const token of html.match(/<[^>]*>|[^<]+/g) || []) {
    if (token[0] !== '<') {
      const text = decode(token).replace(/[\t\r\n ]+/g, ' ');
      if (!block && !text.trim()) continue;
      block ||= { tag: 'p', indent: 0, prefix: '', runs: [] };
      block.runs.push({ text, bold: stack.some(s => s.tag === 'b' || s.tag === 'strong'), italic: stack.some(s => s.tag === 'i' || s.tag === 'em'), underline: stack.some(s => s.tag === 'u'), link: stack.findLast(s => s.tag === 'a')?.href });
      continue;
    }
    const match = /^<(\/)?([a-z0-9]+)\b([^>]*)>/i.exec(token);
    if (!match) continue;
    const [, closing, tag, attrs] = match;
    if (['h2', 'h3', 'p', 'li'].includes(tag)) {
      flush();
      if (!closing) {
        const list = lists[lists.length - 1];
        block = { tag, indent: tag === 'li' ? Math.max(1, lists.length) * 14 : 0, prefix: tag === 'li' ? (list?.tag === 'ol' ? `${++list.count}. ` : '• ') : '', runs: [] };
      }
    } else if (['ul', 'ol'].includes(tag)) {
      flush(); if (closing) lists.pop(); else lists.push({ tag, count: 0 });
    } else if (tag === 'br') {
      block ||= { tag: 'p', indent: 0, prefix: '', runs: [] };
      block.runs.push({ text: '\n' });
    } else if (['b', 'strong', 'i', 'em', 'u', 'a'].includes(tag)) {
      if (closing) { const i = stack.findLastIndex(s => s.tag === tag); if (i !== -1) stack.splice(i, 1); }
      else stack.push({ tag, href: tag === 'a' ? decode(/\bhref="([^"]*)"/.exec(attrs)?.[1] || '') : undefined });
    }
  }
  flush();
  return blocks;
}
const longDate = value => new Intl.DateTimeFormat('ca-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));

async function generateMinutesPdf({ meeting, occurrence, document, users, outPath }) {
  const temporary = `${outPath}.${randomBytes(12).toString('hex')}.tmp`;
  await fsp.mkdir(path.dirname(outPath), { recursive: true });
  const pdf = new PDFDocument({ size: 'A4', margins: { top: 110, bottom: 66, left: 56, right: 56 }, bufferPages: true, info: { Title: `Acta de reunió · ${meeting.titol}`, Author: 'Principia' } });
  for (const [name, file] of Object.entries({ regular: 'inter-latin-400-normal', semibold: 'inter-latin-600-normal', bold: 'inter-latin-700-normal', italic: 'inter-latin-400-italic', boldItalic: 'inter-latin-700-italic', heading: 'plus-jakarta-sans-latin-700-normal', subheading: 'plus-jakarta-sans-latin-600-normal' })) pdf.registerFont(name, path.join(__dirname, 'fonts', `${file}.woff`));
  const output = fs.createWriteStream(temporary, { flags: 'wx' });
  const completed = new Promise((resolve, reject) => {
    output.once('finish', resolve); output.once('error', reject); pdf.once('error', reject);
  });
  completed.catch(() => {});
  pdf.pipe(output);
  try {
    const width = pdf.page.width - 112;
    pdf.font('heading').fontSize(23).fillColor(C.dark).text(meeting.titol, { width });
    pdf.moveDown(0.65);
    const assigned = users.filter(u => meeting.assignats.includes(u.id)).map(u => u.nom).join(', ') || 'Cap persona assignada';
    const state = occurrence.estat || 'finalitzada';
    const rows = [
      ['Tipus', meeting.tipus === 'permanent' ? 'Reunió permanent' : 'Reunió espontània'],
      ['Data', longDate(occurrence.ocurrencia || occurrence)], ['Hora', meeting.hora],
      ['Enllaç', meeting.enllac || 'Sense enllaç', meeting.enllac], ['Persones assignades', assigned],
      ['Estat', state === 'finalitzada' ? 'Finalitzada' : state === 'cancel·lada' ? 'Cancel·lada' : 'Programada'],
      ['Descripció', meeting.descripcio || 'Sense descripció'],
    ];
    // Break the information box into page-sized pieces for long assigned-user lists.
    for (const [label, value, link] of rows) {
      pdf.font('regular').fontSize(10);
      const labelWidth = 112;
      const lines = String(value).split(/(?<=.{220})\s+/u);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const height = Math.max(31, pdf.heightOfString(line, { width: width - labelWidth - 24 }) + 16);
        if (pdf.y + height > pdf.page.height - pdf.page.margins.bottom) pdf.addPage();
        const y = pdf.y;
        pdf.roundedRect(56, y, width, height, 5).fill(C.surface);
        pdf.fillColor(C.dark).font('semibold').text(i === 0 ? label : '', 68, y + 8, { width: labelWidth - 8 });
        pdf.font('regular').fillColor(link ? C.primary : C.text).text(line, 68 + labelWidth, y + 8, { width: width - labelWidth - 24, ...(link ? { link, underline: true } : {}) });
        pdf.x = 56; pdf.y = y + height + 3;
      }
    }
    pdf.moveDown(1);
    for (const block of htmlBlocks(sanitize(document.contingutHtml))) {
      const heading = block.tag === 'h2' || block.tag === 'h3';
      const size = heading ? (block.tag === 'h2' ? 15 : 12) : 10.5;
      if (pdf.y + (heading ? 65 : 28) > pdf.page.height - pdf.page.margins.bottom) pdf.addPage();
      const indent = Math.min(block.indent, 84);
      const x = 56 + indent + (heading ? 10 : 0);
      if (heading) pdf.rect(56, pdf.y + 2, 3, size + 2).fill(C.primary);
      const runs = block.prefix ? [{ text: block.prefix }, ...block.runs] : block.runs;
      runs.forEach((run, i) => {
        const font = heading ? (block.tag === 'h2' ? 'heading' : 'subheading') : run.bold ? (run.italic ? 'boldItalic' : 'bold') : run.italic ? 'italic' : 'regular';
        pdf.font(font).fontSize(size).fillColor(run.link ? C.primary : heading ? C.dark : C.text);
        const options = { width: width - indent - (heading ? 10 : 0), continued: i < runs.length - 1, underline: Boolean(run.underline || run.link), link: run.link || null, lineGap: 3 };
        if (i === 0) pdf.text(run.text, x, pdf.y, options); else pdf.text(run.text, options);
      });
      pdf.x = 56; pdf.moveDown(heading ? 0.6 : 0.65);
    }
    const { start, count } = pdf.bufferedPageRange();
    const generated = new Intl.DateTimeFormat('ca-ES', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Madrid' }).format(new Date());
    for (let page = start; page < start + count; page++) {
      pdf.switchToPage(page);
      pdf.save();
      // Stamping outside the flow area must not create additional pages.
      const bottom = pdf.page.margins.bottom;
      pdf.page.margins.bottom = 0;
      const logo = path.join(__dirname, 'assets', 'logo_principia.png');
      pdf.image(logo, 56, 32, { fit: [35, 35] });
      pdf.font('heading').fontSize(19).fillColor(C.dark).text('Principia', 100, 36, { width: 180, lineBreak: false });
      pdf.font('subheading').fontSize(11).text('Acta de reunió', 310, 43, { width: width - 254, align: 'right', lineBreak: false });
      pdf.moveTo(56, 85).lineTo(pdf.page.width - 56, 85).lineWidth(2).stroke(C.primary);
      const y = pdf.page.height - 44;
      pdf.font('regular').fontSize(8).fillColor(C.text).text('Principia · Acta de reunió', 56, y, { width: 220, lineBreak: false });
      pdf.text(`Generat el ${generated}`, 56, y + 13, { width: 220, lineBreak: false });
      pdf.text(`Pàgina ${page - start + 1} de ${count}`, 340, y, { width: pdf.page.width - 396, align: 'right', lineBreak: false });
      pdf.page.margins.bottom = bottom;
      pdf.restore();
    }
    pdf.end();
    await completed;
    await fsp.rename(temporary, outPath);
  } catch (error) {
    pdf.destroy(); output.destroy();
    // Wait for the file handle to close before deleting the temporary file on Windows.
    if (!output.closed) await new Promise(resolve => output.once('close', resolve));
    await fsp.unlink(temporary).catch(() => {});
    throw error;
  }
}
module.exports = { generateMinutesPdf, htmlBlocks };
