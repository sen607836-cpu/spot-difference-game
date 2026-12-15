// Twin Lanterns — packaging step for the make.fun grader.
//
// When the grader runs this file it expects two things to appear in the output
// directory (/output, or $MAKEFUN_OUTPUT_DIR when testing locally):
//   game/         — the playable static files, copied from beside this file
//   screenshots/  — up to four PNG/JPEG stills, the first by name is the cover
//   dossier.json  — the machine-readable summary produced by the vendored
//                   make.fun library in vendor/makefun-game.ts
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Exit code 0 means the dossier was written; 1 means the entry breaks one of
// the platform caps and the reasons are listed on stderr.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The limits the scorer enforces. text_max_bytes only trims how much source
// text lands in the dossier; the rest are hard refusals, mirrored here so a
// local run fails the same way the grader would.
const CAPS: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function stageFiles(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(entryDir, 'game'), join(outputDir, 'game'), { recursive: true });
  const shotsFrom = join(entryDir, 'screenshots');
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(shotsFrom)) {
    cpSync(shotsFrom, join(outputDir, 'screenshots'), { recursive: true });
  }
}

stageFiles();
try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier throws on the first problem it meets; for a local run it is
  // far more useful to see every problem at once, so re-check the staged
  // output ourselves and print the full list before giving up.
  const problems = auditOutput(outputDir, CAPS);
  if (problems.length === 0) {
    console.error(`main.ts: dossier not written: ${err.message}`);
  } else {
    console.error(`main.ts: dossier not written, ${problems.length} problem(s) found:`);
    for (const problem of problems) console.error(`  - ${problem}`);
    console.error(`  (buildDossier reported first: ${err.message})`);
  }
  process.exitCode = 1;
}

// ---------------------------------------------------------------------------
// Self-audit: re-derives every refusal buildDossier could raise, so one local
// run surfaces all of them instead of one at a time.
// ---------------------------------------------------------------------------

interface TreeEntry {
  relPath: string;
  bytes: number;
  kind: 'file' | 'dir' | 'other';
}

function walkTree(root: string): TreeEntry[] {
  const found: TreeEntry[] = [];
  const visit = (rel: string): void => {
    let names: string[];
    try {
      names = readdirSync(rel === '' ? root : join(root, rel));
    } catch {
      return;
    }
    for (const name of names) {
      const childRel = rel === '' ? name : `${rel}/${name}`;
      const stat = lstatSync(join(root, childRel));
      if (stat.isDirectory()) {
        found.push({ relPath: childRel, bytes: 0, kind: 'dir' });
        visit(childRel);
      } else if (stat.isFile()) {
        found.push({ relPath: childRel, bytes: stat.size, kind: 'file' });
      } else {
        found.push({ relPath: childRel, bytes: 0, kind: 'other' });
      }
    }
  };
  visit('');
  return found;
}

function auditGameDir(problems: string[]): void {
  const gameDir = join(outputDir, 'game');
  let isDir = false;
  try {
    isDir = lstatSync(gameDir).isDirectory();
  } catch {
    isDir = false;
  }
  if (!isDir) {
    problems.push('game/ is missing — the entry needs a game/ folder of static files with index.html at its root');
    return;
  }

  const entries = walkTree(gameDir);
  const files = entries.filter((e) => e.kind === 'file');
  const maxEntries = CAPS.game_max_files ?? Number.POSITIVE_INFINITY;
  const maxBytes = CAPS.game_max_bytes ?? Number.POSITIVE_INFINITY;
  const maxPath = CAPS.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;
  const num = (v: number): string => v.toLocaleString('en-US');

  for (const entry of entries) {
    if (entry.kind === 'other') {
      problems.push(`game/${entry.relPath} is a link or special file; only plain files and folders are allowed`);
    }
    const pathBytes = Buffer.byteLength(entry.relPath);
    if (pathBytes > maxPath) {
      problems.push(`game/${entry.relPath} has a ${num(pathBytes)}-byte path, over the ${num(maxPath)}-byte limit`);
    }
  }
  if (entries.length > maxEntries) {
    problems.push(`game/ holds ${num(entries.length)} files and folders, over the limit of ${num(maxEntries)}`);
  }
  const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
  if (totalBytes > maxBytes) {
    const heaviest = [...files]
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 3)
      .map((f) => `game/${f.relPath} (${num(f.bytes)} bytes)`)
      .join(', ');
    problems.push(`game/ files total ${num(totalBytes)} bytes, over the ${num(maxBytes)}-byte limit; largest: ${heaviest}`);
  }

  const index = files.find((f) => f.relPath === 'index.html');
  if (entries.some((e) => e.relPath === 'index.html' && e.kind === 'dir')) {
    problems.push('game/index.html is a folder, not the page the browser should open');
  } else if (index === undefined) {
    problems.push('game/index.html is missing — that page is the entry point');
  } else if (index.bytes > INDEX_HTML_MAX_BYTES) {
    problems.push(`game/index.html is ${num(index.bytes)} bytes, over the ${num(INDEX_HTML_MAX_BYTES)}-byte limit`);
  }
}

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const SHOT_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function looksLikeImage(path: string): boolean {
  const head = readFileSync(path).subarray(0, 8);
  const isPng = PNG_MAGIC.every((byte, i) => head[i] === byte);
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  return isPng || isJpeg;
}

function auditScreenshots(problems: string[]): void {
  const shotsDir = join(outputDir, 'screenshots');
  let isDir = false;
  try {
    isDir = lstatSync(shotsDir).isDirectory();
  } catch {
    isDir = false;
  }
  if (!isDir) {
    problems.push('screenshots/ is missing — it should hold the PNG/JPEG stills, first by name is the cover');
    return;
  }

  const maxShots = Math.min(CAPS.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(CAPS.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  const names = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.') && lstatSync(join(shotsDir, name)).isFile())
    .sort();

  if (names.length === 0) problems.push('screenshots/ is empty — at least one image is required');
  if (names.length > maxShots) {
    problems.push(`screenshots/ has ${names.length} images, over the limit of ${maxShots}: ${names.join(', ')}`);
  }
  for (const name of names) {
    if (!SHOT_NAME.test(name)) {
      problems.push(`screenshots/${name}: names may use letters, digits and . _ - only, 1-128 characters, no leading dot or dash`);
    }
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > maxShotBytes) {
      problems.push(`screenshots/${name} is ${size.toLocaleString('en-US')} bytes, over the ${maxShotBytes.toLocaleString('en-US')}-byte limit`);
    }
    if (!looksLikeImage(join(shotsDir, name))) {
      problems.push(`screenshots/${name} is neither PNG nor JPEG data`);
    }
  }
}

function auditOutput(_dir: string, _caps: DossierCaps): string[] {
  const problems: string[] = [];
  try {
    auditGameDir(problems);
    auditScreenshots(problems);
  } catch {
    // Something vanished mid-audit; buildDossier's own message still stands.
  }
  return problems;
}
