// main.ts — Mirror Worlds entry point for the make.fun scorer.
//
// Copies game/ and screenshots/ into the output directory (the
// MAKEFUN_OUTPUT_DIR environment variable, or /output by default), then
// writes dossier.json there using the kit's buildDossier, byte for byte
// the same function the scorer runs. Node 22, standard library only.

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const here = import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });

// Start from a clean copy so stale files can never leak into the dossier.
for (const name of ['game', 'screenshots']) {
  rmSync(join(outDir, name), { recursive: true, force: true });
  cpSync(join(here, name), join(outDir, name), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`dossier.json written to ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
