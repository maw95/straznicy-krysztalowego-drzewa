// The author's review form: `make przeglad` -> http://localhost:5190. Questions come from docs/PRZEGLAD.json,
// answers are saved to .tmp/przeglad/odpowiedzi.json (outside git). Listens on localhost only.
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const PORT = Number(process.env.PORT ?? 5190);
const ROOT = process.cwd();
const ANSWERS = join(ROOT, '.tmp/przeglad/odpowiedzi.json');
/** Folders the page may show files from. */
const PUBLIC = ['public/assets/', '.tmp/podglad/', '.tmp/research-anim/', '.tmp/przeglad/media/'];
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.ogg': 'audio/ogg', '.woff2': 'font/woff2',
};
const HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

createServer((req, res) => {
  const send = (code: number, body = '', type = 'text/plain; charset=utf-8') => {
    res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  };
  // A foreign page must not reach this server through the browser.
  if (!HOSTS.has(req.headers.host ?? '')) return send(403);
  let path: string;
  try {
    path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname).slice(1);
  } catch {
    return send(400);
  }

  if (path === 'odpowiedzi' && req.method === 'POST') {
    if (req.headers['content-type'] !== 'application/json') return send(415);
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        const answers = JSON.parse(body);
        mkdirSync(join(ROOT, '.tmp/przeglad'), { recursive: true });
        writeFileSync(`${ANSWERS}.new`, JSON.stringify(answers, null, 2));
        renameSync(`${ANSWERS}.new`, ANSWERS);
        send(204);
      } catch {
        send(400);
      }
    });
    return;
  }
  if (path === 'odpowiedzi') return send(200, existsSync(ANSWERS) ? readFileSync(ANSWERS, 'utf8') : '{}', TYPES['.json']);
  if (path === '') return send(200, readFileSync(join(ROOT, 'scripts/przeglad/page.html'), 'utf8'), TYPES['.html']);
  if (path === 'pytania') return send(200, readFileSync(join(ROOT, 'docs/PRZEGLAD.json'), 'utf8'), TYPES['.json']);

  const file = normalize(path);
  if (!PUBLIC.some((dir) => file.startsWith(dir)) || !existsSync(join(ROOT, file)) || !statSync(join(ROOT, file)).isFile()) return send(404, 'Brak pliku');
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(join(ROOT, file)).pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`Przegląd: http://localhost:${PORT}`));
