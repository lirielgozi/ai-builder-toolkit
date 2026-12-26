// Serves the page and the schedule. No packages to install.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const PORT = process.env.PORT || 4173;
const FILES = { '/': 'index.html', '/app.js': 'app.js', '/schedule.js': 'schedule.js', '/schedule.json': 'schedule.json', '/style.css': 'style.css' };
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json' };

createServer(async (req, res) => {
  const file = FILES[new URL(req.url, 'http://localhost').pathname];
  if (!file) return res.writeHead(404).end('Not found');
  res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] + '; charset=utf-8' });
  res.end(await readFile(new URL(file, import.meta.url)));
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
