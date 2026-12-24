// Nuova versione: node tests/bump.mjs 4
// Aggiorna il numero in schermata iniziale e in tutti i link ai file, così nessun browser usa copie vecchie.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { join } from 'node:path';
const v = process.argv[2], root = join(import.meta.dirname, '..'); if (!/^\d+$/.test(v || '')) throw new Error('Uso: node tests/bump.mjs <numero>');
const edit = (f, fn) => { const p = join(root, f); writeFileSync(p, fn(readFileSync(p, 'utf8'))); };
for (const f of readdirSync(join(root, 'src'))) edit('src/' + f, (s) => s.replace(/(from '\.\/[\w-]+\.js)(\?v=\d+)?'/g, `$1?v=${v}'`));
edit('index.html', (s) => s.replace(/((?:src\/main\.js|css\/style\.css))(\?v=\d+)?"/g, `$1?v=${v}"`).replace(/Versione \d+/, 'Versione ' + v));
