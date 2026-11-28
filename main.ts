// HomeLedger — the hand-in program (Node 22, standard library only).
//
// The site is plain static files in app/ beside this file: index.html, one
// stylesheet and four ES modules, with its figures in app/data.js. Nothing it
// runs, styles or shows loads over the network, so it opens from disk or from
// any static server. Its screenshots are real renders of it in a browser,
// listed in shots.json.
//
// This program hands the site in: it copies app/ and screenshots/ beside this
// file into the output directory and writes dossier.json there, the summary
// the judge reads (the screenshots, the first load's files and bytes, and the
// site's source), using the vendored make.fun library.
//
// The grader runs this program twice with no arguments and no network, in a
// container where the repository is read-only and /output is writable; outside
// that container MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer rebuilds
// the dossier with its own copy and compares the two byte for byte, so this
// file must not be edited.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing: the site cannot be handed in without it');
}
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
