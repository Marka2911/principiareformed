'use strict';
const sanitizeHtml = require('sanitize-html');
function sanitize(content) {
  if (typeof content !== 'string' || Buffer.byteLength(content, 'utf8') > 500 * 1024) {
    const error = new Error('El contingut ha de ser text i no pot superar els 500 KB');
    error.status = 400; error.isPublic = true; throw error;
  }
  return sanitizeHtml(content, {
    allowedTags: ['h2', 'h3', 'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'a'],
    allowedAttributes: { a: ['href', 'rel', 'target'] },
    allowedSchemes: ['http', 'https', 'mailto'], allowProtocolRelative: false,
    transformTags: { a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, rel: 'noopener noreferrer', target: '_blank' } }) },
  });
}
module.exports = { sanitize };
