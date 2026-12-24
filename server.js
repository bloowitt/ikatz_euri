// Tiny static server for local play. Serves only the game's own files.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT) || 5173;
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css' };

http.createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (!/^(index\.html|style\.css|src\/\w+\.js)$/.test(file)) {
    res.writeHead(404).end('Not found');
    return;
  }
  try {
    const body = await readFile(root + file);
    res.writeHead(200, { 'Content-Type': types[file.split('.').pop()] + '; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Ikatz & Euri -> http://localhost:${port}`));
