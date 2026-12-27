'use strict';
const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { createStore } = require('./store');
const { createAuth } = require('./auth');
const { serializeRequests } = require('./routes/helpers');
function createApp({ dataDir } = {}) {
  const app = express();
  const store = createStore(dataDir);
  const auth = createAuth(store);
  app.locals.store = store; app.locals.auth = auth;
  app.disable('x-powered-by');
  // Behind a reverse proxy (nginx, Render…) set TRUST_PROXY=1 so HTTPS is detected for Secure cookies.
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
  app.use(express.json({ limit: '2mb' }));
  app.use('/api', (req, res, next) => {
    if (req.body === undefined) req.body = {};
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return res.status(400).json({ error: 'El cos de la petició ha de ser un objecte JSON' });
    next();
  });
  // Avoid caching personal records and PDFs, including session responses.
  app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  app.use('/api/auth', require('./routes/auth')(store, auth));
  const protectedApi = express.Router();
  // Shared queue prevents cross-file races between finalization, edits and deletion.
  const serialize = serializeRequests();
  protectedApi.use('/users', require('./routes/users')(store, auth, serialize));
  protectedApi.use('/meetings', require('./routes/meetings')(store, auth, serialize));
  protectedApi.use('/documents', require('./routes/documents')(store, auth, serialize));
  app.use('/api', protectedApi);
  app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no trobada' }));
  const build = path.resolve(process.env.PRINCIPIA_BUILD_DIR || path.join(__dirname, '..', 'build'));
  if (fs.existsSync(build)) {
    app.use(express.static(build));
    // A regular expression works with Express 5, including the root route.
    app.get(/.*/, (req, res, next) => res.sendFile(path.join(build, 'index.html'), error => { if (error) next(error); }));
  }
  app.use((req, res) => res.status(404).json({ error: 'Ruta no trobada' }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'El cos JSON no és vàlid' });
    if (error.type === 'entity.too.large') return res.status(400).json({ error: 'El cos de la petició no pot superar els 2 MB' });
    if (error instanceof URIError) return res.status(400).json({ error: 'La ruta no és vàlida' });
    if (error.isPublic && error.status >= 400 && error.status < 500) return res.status(error.status).json({ error: error.message, ...(error.actual ? { actual: error.actual } : {}) });
    console.error('Error intern del servidor:', error);
    res.status(500).json({ error: 'Error intern del servidor' });
  });
  return app;
}
module.exports = { createApp };
if (require.main === module) {
  const app = createApp();
  Promise.all([app.locals.store.ready, app.locals.auth.ready]).then(() => {
    const port = process.env.PORT || 4000;
    const server = app.listen(port, () => console.log(`Servidor de Principia escoltant al port ${server.address().port}`));
  }).catch(error => { console.error('No s’ha pogut iniciar el servidor:', error); process.exitCode = 1; });
}
