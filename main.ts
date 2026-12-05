// Syllable Siege: the program that hands this entry in.
//
// It runs on Node 22 with only the standard library, in a container with no
// network. It copies the static game and the screenshots beside this file
// into the output directory and writes the dossier the judge reads, built by
// the vendored make.fun library. When run outside the grader, the output
// directory is MAKEFUN_OUTPUT_DIR instead of /output:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import * as nodeFs from 'node:fs';
import * as nodePath from 'node:path';
import { fileURLToPath as pathFromUrl } from 'node:url';
import { buildDossier as makeDossier } from './vendor/makefun-game.ts';
import { DossierError as DossierRefusal } from './vendor/makefun-game.ts';
import type { DossierCaps as DossierLimits } from './vendor/makefun-game.ts';

const repoDir = pathFromUrl(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

nodeFs.mkdirSync(outputDir, { recursive: true });
nodeFs.cpSync(nodePath.join(repoDir, 'game'), nodePath.join(outputDir, 'game'), { recursive: true });
nodeFs.mkdirSync(nodePath.join(outputDir, 'screenshots'), { recursive: true });
if (nodeFs.existsSync(nodePath.join(repoDir, 'screenshots'))) {
  nodeFs.cpSync(nodePath.join(repoDir, 'screenshots'), nodePath.join(outputDir, 'screenshots'), { recursive: true });
}

// The caps the scorer itself enforces: the dossier text is capped at 160 KiB,
// screenshots at four of 256 KiB each, and the game tree at 993 entries and
// 48 MiB, with no path longer than 1000 bytes.
const dossierLimits: DossierLimits = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993, // the game tree's entry cap
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000, // the longest path the scorer allows
};

try {
  const dossierText = makeDossier(outputDir, dossierLimits);
  nodeFs.writeFileSync(nodePath.join(outputDir, 'dossier.json'), dossierText);
} catch (failure) {
  if (failure instanceof DossierRefusal) {
    console.error(`main.ts: no dossier.json written: ${failure.message}`);
    process.exitCode = 1; // refuse the entry, and say why above
  } else {
    throw failure;
  }
}
