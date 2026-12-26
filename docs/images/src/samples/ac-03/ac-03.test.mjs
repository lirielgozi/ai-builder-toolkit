// Rule AC-03: call every route without a session and compare the ones that answer with the allowlist.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { router, allowlist } from './app.mjs';

test('AC-03 every route without a session', async () => {
  const server = createServer((q, r) => r.writeHead(router.get(`${q.method} ${q.url}`)?.(q.headers.cookie) ?? 404).end());
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const open = [];
  for (const route of router.keys()) {
    const [method, path] = route.split(' ');
    const { status } = await fetch(`http://127.0.0.1:${server.address().port}${path}`, { method });
    console.log(`${status} ${route}`);
    if (status < 400 && !allowlist.includes(route)) open.push(route);
  }
  server.close();
  assert.ok(router.size > 0, 'no routes found');
  assert.deepEqual(open, [], 'open without a login: ' + open);
});
