// Headless verification for LANTERNFALL. Usage: node autotest.mjs
// Finds a Chrome/Chromium (env CHROME, puppeteer cache, or PATH), runs the in-page
// autotest (?autotest=1), and checks the game files make no external references.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const root = dirname(fileURLToPath(import.meta.url));
let failures = 0;
const check = (name, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + name); if (!ok) failures++; };

// 1. No external references anywhere in game/
for (const f of ['index.html', 'data.js', 'app.js']) {
  const src = readFileSync(join(root, 'game', f), 'utf8');
  check('game/' + f + ' has no http(s):// or protocol-relative refs',
    !/https?:\/\//.test(src) && !/(src|href)\s*=\s*["']\/\//.test(src));
}

// 2. Locate a browser
function findChrome() {
  if (process.env.CHROME && existsSync(process.env.CHROME)) return process.env.CHROME;
  const cache = join(homedir(), '.cache', 'puppeteer');
  for (const kind of ['chrome-headless-shell', 'chrome']) {
    try {
      for (const ver of readdirSync(join(cache, kind))) {
        const base = join(cache, kind, ver);
        for (const sub of readdirSync(base)) {
          for (const bin of ['chrome-headless-shell', 'chrome']) {
            const p = join(base, sub, bin);
            if (existsSync(p)) return p;
          }
        }
      }
    } catch { /* keep looking */ }
  }
  return null;
}
const chrome = findChrome();
check('headless Chrome found' + (chrome ? ' (' + chrome + ')' : ''), !!chrome);
if (chrome) {
  const url = 'file://' + join(root, 'game', 'index.html') + '?autotest=1';
  const dom = execFileSync(chrome, ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--virtual-time-budget=8000', '--dump-dom', url], { encoding: 'utf8', timeout: 60000 });
  const m = dom.match(/Autotest: (\d+) passed, (\d+) failed/);
  check('in-page autotest ran', !!m);
  if (m) {
    console.log('  in-page: ' + m[1] + ' passed, ' + m[2] + ' failed');
    check('in-page autotest all pass', Number(m[2]) === 0 && Number(m[1]) >= 28);
    for (const line of dom.match(/FAIL [^<]*/g) || []) console.log('  ' + line);
  }
}
console.log(failures ? failures + ' FAILURES' : 'ALL CHECKS PASS');
process.exit(failures ? 1 : 0);
