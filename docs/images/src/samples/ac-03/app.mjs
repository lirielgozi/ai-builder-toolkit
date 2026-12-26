// A tiny made up app with a login. One page forgot to ask for it.
export const allowlist = ['GET /', 'GET /login'];
export const router = new Map([
  ['GET /', () => 200],
  ['GET /login', () => 200],
  ['GET /orders', (s) => (s ? 200 : 401)],
  ['GET /customers', (s) => (s ? 200 : 401)],
  ['GET /export', (s) => (process.env.FIXED && !s ? 401 : 200)],
]);
