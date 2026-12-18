// LANTERNFALL: The Last Tidekeeper — entry builder.
// Run with: node main.ts   (Node 22+, no dependencies, no network)
// Writes out/dossier.json from game/ and screenshots/ using the make.fun kit.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = join(root, 'out');
mkdirSync(outDir, { recursive: true });

// Only text_max_bytes shapes the dossier bytes; the scorer supplies the same cap,
// so the file written here matches what the scorer rebuilds from game/ + screenshots/.
const dossier = buildDossier(root, { text_max_bytes: 163840 });
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('LANTERNFALL: The Last Tidekeeper');
console.log('84 unique cards · 6 factions · 12 named rivals · 5 modes · 24 achievements · 18 relics · 8 lethal puzzles');
console.log('Wrote out/dossier.json (' + dossier.length + ' bytes)');
