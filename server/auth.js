'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);
const publicUser = ({ passwordHash, salt, ...user }) => user;
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  return { salt, passwordHash: (await scrypt(password, salt, 64)).toString('hex') };
}
async function verifyPassword(password, user) {
  if (typeof password !== 'string' || !user?.salt || !user?.passwordHash) return false;
  const hash = await scrypt(password, user.salt, 64);
  const expected = Buffer.from(user.passwordHash, 'hex');
  return expected.length === hash.length && crypto.timingSafeEqual(hash, expected);
}
function createAuth(store) {
  const secretReady = (async () => {
    await store.ready;
    const file = path.join(store.dataDir, 'secret.key');
    try { await fs.writeFile(file, crypto.randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 }); }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
    const secret = (await fs.readFile(file, 'utf8')).trim();
    if (!/^[a-f0-9]{64}$/.test(secret)) throw new Error('La clau de sessió no és vàlida');
    return secret;
  })();
  // Keep startup failures observable through middleware without an unhandled rejection.
  secretReady.catch(() => {});
  const sign = async text => crypto.createHmac('sha256', await secretReady).update(text).digest('hex');
  function cookie(req, res, value, age) {
    res.setHeader('Set-Cookie', `principia_sessio=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}${process.env.NODE_ENV === 'production' && req.secure ? '; Secure' : ''}`);
  }
  async function startSession(req, res, user) {
    const payload = `${user.id}.${Date.now() + 7 * 86400000}`;
    cookie(req, res, `${payload}.${await sign(payload)}`, 7 * 86400);
  }
  async function requireAuth(req, res, next) {
    const raw = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith('principia_sessio='))?.slice(17);
    const parts = raw?.split('.');
    if (!parts || parts.length !== 3 || !/^\d+$/.test(parts[1]) || Number(parts[1]) <= Date.now() || !/^[a-f0-9]{64}$/.test(parts[2])) return res.status(401).json({ error: 'Cal iniciar sessió' });
    const expected = Buffer.from(await sign(`${parts[0]}.${parts[1]}`), 'hex');
    if (!crypto.timingSafeEqual(expected, Buffer.from(parts[2], 'hex'))) return res.status(401).json({ error: 'Cal iniciar sessió' });
    req.user = (await store.read('users')).find(u => u.id === parts[0]);
    if (!req.user) return res.status(401).json({ error: 'Cal iniciar sessió' });
    next();
  }
  const requireActive = (req, res, next) => req.user.rol === 'pendent' ? res.status(403).json({ error: "Compte pendent d'aprovació" }) : next();
  const requireRole = (...roles) => (req, res, next) => roles.includes(req.user.rol) ? next() : res.status(403).json({ error: 'No tens permís per fer aquesta acció' });
  return { ready: secretReady, startSession, requireAuth, requireActive, requireRole, logout: (req, res) => cookie(req, res, '', 0) };
}
module.exports = { createAuth, hashPassword, verifyPassword, publicUser };
