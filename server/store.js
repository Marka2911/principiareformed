'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

function createStore(dataDir = process.env.PRINCIPIA_DATA_DIR || path.join(__dirname, 'data')) {
  dataDir = path.resolve(dataDir);
  const queues = new Map();
  const ready = fs.mkdir(path.join(dataDir, 'pdfs'), { recursive: true });
  function file(name) {
    if (!['users', 'meetings', 'documents'].includes(name)) throw new Error('Fitxer de dades desconegut');
    return path.join(dataDir, `${name}.json`);
  }
  async function read(name) {
    await ready;
    let source;
    try { source = await fs.readFile(file(name), 'utf8'); }
    catch (error) { if (error.code === 'ENOENT') return []; throw error; }
    const value = JSON.parse(source);
    if (!Array.isArray(value)) throw new Error('El fitxer de dades no conté una llista');
    return value;
  }
  function update(name, mutator) {
    const task = (queues.get(name) || Promise.resolve()).then(async () => {
      const values = await read(name);
      const result = await mutator(values);
      const destination = file(name);
      const temporary = `${destination}.${randomBytes(12).toString('hex')}.tmp`;
      try {
        await fs.writeFile(temporary, JSON.stringify(values, null, 2), { flag: 'wx' });
        await fs.rename(temporary, destination);
      } finally { await fs.unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error; }); }
      return result;
    });
    queues.set(name, task.catch(() => {}));
    return task;
  }
  return { dataDir, ready, read, update };
}
module.exports = { createStore };
