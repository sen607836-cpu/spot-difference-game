// Local preview server for Twin Lanterns.
//
// The game is plain static files under game/, so playing it locally needs
// nothing more than something that hands those files to a browser:
//
//   node serve.ts            # http://localhost:8080
//   node serve.ts --port 9000
//
// Node's standard library only. Paths that try to escape game/ are refused,
// everything is served with no-store so edits show up on refresh, and that is
// the whole feature list — this is for your own machine, not the internet.

import { createReadStream, statSync } from 'node:fs';
import { createServer, type ServerResponse } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME_ROOT = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const DEFAULT_PORT = 8080;

function pickPort(argv: string[]): number {
  const flagAt = argv.indexOf('--port');
  if (flagAt === -1) return DEFAULT_PORT;
  const asked = Number(argv[flagAt + 1]);
  return Number.isInteger(asked) && asked >= 1 && asked <= 65535 ? asked : DEFAULT_PORT;
}

// Content types for everything a small canvas game might ship. Anything not
// listed falls back to a generic binary type.
const CONTENT_TYPES = new Map<string, string>([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.gif', 'image/gif'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
  ['.mp3', 'audio/mpeg'],
  ['.ogg', 'audio/ogg'],
  ['.wav', 'audio/wav'],
  ['.wasm', 'application/wasm'],
  ['.glb', 'model/gltf-binary'],
  ['.gltf', 'model/gltf+json'],
  ['.bin', 'application/octet-stream'],
]);

function refuse(response: ServerResponse, status: number, message: string): void {
  response.writeHead(status, { 'content-type': 'text/plain; charset=utf-8' });
  response.end(message);
}

// Maps a request URL to a file inside game/, or null when the URL is
// malformed or points outside the game folder.
function locateFile(rawUrl: string | undefined): string | null | 'bad-url' {
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(rawUrl ?? '/', 'http://localhost').pathname);
  } catch {
    return 'bad-url';
  }
  if (pathname.endsWith('/')) pathname = `${pathname}index.html`;
  const candidate = resolve(join(GAME_ROOT, normalize(pathname)));
  const inside = candidate === GAME_ROOT || candidate.startsWith(GAME_ROOT + sep);
  return inside ? candidate : null;
}

const port = pickPort(process.argv.slice(2));

createServer((request, response) => {
  const file = locateFile(request.url);
  if (file === 'bad-url') return refuse(response, 400, 'bad request');
  if (file === null) return refuse(response, 403, 'forbidden');

  let size: number;
  try {
    const stat = statSync(file);
    if (!stat.isFile()) return refuse(response, 404, 'not found');
    size = stat.size;
  } catch {
    return refuse(response, 404, 'not found');
  }

  response.writeHead(200, {
    'content-type': CONTENT_TYPES.get(extname(file).toLowerCase()) ?? 'application/octet-stream',
    'content-length': size,
    'cache-control': 'no-store',
  });
  createReadStream(file).pipe(response);
}).listen(port, '127.0.0.1', () => {
  console.log(`Twin Lanterns preview: http://localhost:${port} (serving game/)`);
});
