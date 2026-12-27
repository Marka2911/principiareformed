'use strict';
const readline = require('node:readline');
const { randomUUID } = require('node:crypto');
const { createStore } = require('../store');
const { hashPassword } = require('../auth');
const { credentials } = require('../routes/helpers');
async function main() {
  const args = process.argv.slice(2);
  const options = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!['--nom', '--email', '--password'].includes(args[i]) || args[i + 1] === undefined) throw new Error('Ús: node server/scripts/create-admin.js [--nom NOM --email CORREU --password CONTRASENYA]');
    options[args[i].slice(2)] = args[i + 1];
  }
  let rl;
  try {
    if (!options.nom || !options.email || !options.password) {
      if (!process.stdin.isTTY) throw new Error('Cal indicar --nom, --email i --password en mode no interactiu');
      rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
      const ask = prompt => new Promise(resolve => rl.question(prompt, resolve));
      options.nom ||= await ask('Nom: ');
      options.email ||= await ask('Correu electrònic: ');
      if (!options.password) {
        process.stdout.write('Contrasenya (com a mínim 8 caràcters): ');
        const write = rl._writeToOutput;
        rl._writeToOutput = () => {};
        try { options.password = await ask(''); } finally { rl._writeToOutput = write; process.stdout.write('\n'); }
      }
    }
    const { email, nom } = credentials(options, true);
    const hash = await hashPassword(options.password);
    const store = createStore();
    await store.update('users', users => {
      const existing = users.find(user => user.email.toLowerCase() === email);
      if (existing) { existing.rol = 'admin'; existing.nom = nom; Object.assign(existing, hash); existing.version++; }
      else users.push({ id: randomUUID(), nom, email, rol: 'admin', creatAt: new Date().toISOString(), version: 1, ...hash });
    });
    console.log('El compte d’administració s’ha creat o actualitzat correctament.');
  } finally { rl?.close(); }
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };
