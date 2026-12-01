// Starts PostgreSQL, a mock Supabase Auth (JWKS + /user), the API and the production web build.
const { spawn } = require('child_process');
const http = require('http');
const { startDb, stopDb } = require('./db.cjs');
const HOME = process.env.HOME;
const AUTH_PORT = 54321, API_PORT = 8787, WEB_PORT = 3000;
const ISSUER = `http://127.0.0.1:${AUTH_PORT}/auth/v1`;
let keys;
async function jose() { return import(HOME + '/work/node_modules/jose/dist/webapi/index.js'); }
async function signToken(user) {
  const j = await jose();
  keys ??= await j.generateKeyPair('ES256', { extractable: true });
  const now = Math.floor(Date.now() / 1000);
  return new j.SignJWT({ email: user.email, role: 'authenticated', user_metadata: { username: user.username } })
    .setProtectedHeader({ alg: 'ES256', kid: 'local' }).setSubject(user.id).setIssuer(ISSUER)
    .setAudience('authenticated').setIssuedAt(now).setExpirationTime(now + 6 * 3600).sign(keys.privateKey);
}
async function startAuth(users) {
  const j = await jose();
  keys ??= await j.generateKeyPair('ES256', { extractable: true });
  const jwk = { ...(await j.exportJWK(keys.publicKey)), kid: 'local', alg: 'ES256', use: 'sig' };
  const server = http.createServer(async (req, res) => {
    const send = (code, body) => { res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }); res.end(JSON.stringify(body)); };
    if (req.method === 'OPTIONS') return send(204, {});
    if (req.url.startsWith('/auth/v1/.well-known/jwks.json')) return send(200, { keys: [jwk] });
    if (req.url.startsWith('/auth/v1/user')) {
      const token = (req.headers.authorization || '').replace(/^Bearer /, '');
      try { const { payload } = await j.jwtVerify(token, keys.publicKey, { issuer: ISSUER }); const u = users.find((x) => x.id === payload.sub); return send(200, userJson(u)); }
      catch { return send(401, { msg: 'invalid token' }); }
    }
    send(404, { msg: 'not mocked' });
  });
  await new Promise((r) => server.listen(AUTH_PORT, '127.0.0.1', r));
  return server;
}
function userJson(u) { return { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, user_metadata: { username: u.username }, app_metadata: { provider: 'email' }, created_at: '2026-11-30T00:00:00Z' }; }
async function sessionCookies(user) {
  const access_token = await signToken(user);
  const now = Math.floor(Date.now() / 1000);
  const session = { access_token, token_type: 'bearer', expires_in: 21600, expires_at: now + 21600, refresh_token: 'local-refresh', user: userJson(user) };
  const value = 'base64-' + Buffer.from(JSON.stringify(session)).toString('base64url');
  const name = 'sb-127-auth-token', size = 3180, cookies = [];
  if (value.length <= size) cookies.push({ name, value });
  else for (let i = 0; i * size < value.length; i++) cookies.push({ name: `${name}.${i}`, value: value.slice(i * size, (i + 1) * size) });
  return { access_token, cookies: cookies.map((c) => ({ ...c, domain: '127.0.0.1', path: '/', sameSite: 'Lax' })) };
}
function proc(cmd, args, opts, label, ready) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { ...opts, stdio: ['ignore', 'pipe', 'pipe'] });
    let log = '';
    const timer = setTimeout(() => reject(new Error(`${label} not ready:\n${log.slice(-2000)}`)), 120000);
    const on = (d) => { log += d; if (ready.test(log)) { clearTimeout(timer); resolve(p); } };
    p.stdout.on('data', on); p.stderr.on('data', on);
    p.on('exit', (code) => { clearTimeout(timer); reject(new Error(`${label} exited ${code}:\n${log.slice(-2000)}`)); });
    p.on('exit', (code, sig) => require('fs').appendFileSync(HOME + '/pt/exits.log', label + ' exited ' + code + ' ' + sig + '\n' + log.slice(-3000) + '\n'));
    p.logs = () => log;
  });
}
async function startEnv(users) {
  await startDb();
  const auth = await startAuth(users);
  const env = { ...process.env, DATABASE_URL: 'postgresql://postgres:postgres@127.0.0.1:54329/codex',
    PORT: String(API_PORT), SUPABASE_URL: `http://127.0.0.1:${AUTH_PORT}`, THREE_OF_A_KIND_POOL_TARGET: '2', API_RATE_LIMIT_MAX: '100000', NODE_ENV: 'development' };
  const api = await proc(HOME + '/work/node_modules/.bin/tsx', ['src/index.ts'], { cwd: HOME + '/work/apps/api', env }, 'api', /listening|8787/i);
  const web = await proc(HOME + '/work/node_modules/.bin/next', ['start', '-p', String(WEB_PORT), '-H', '127.0.0.1'], { cwd: HOME + '/work/apps/web',
    env: { ...process.env, API_PROXY_TARGET: `http://127.0.0.1:${API_PORT}`, NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${AUTH_PORT}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'local-anon-key', NODE_ENV: 'production' } }, 'web', /Ready|started server/i);
  return { stop: async () => { require('fs').writeFileSync(HOME + '/pt/web.log', web.logs()); require('fs').writeFileSync(HOME + '/pt/api.log', api.logs()); web.kill('SIGTERM'); api.kill('SIGTERM'); auth.close(); await new Promise((r) => setTimeout(r, 1500)); stopDb(); }, api, web };
}
module.exports = { startEnv, sessionCookies, API_PORT, WEB_PORT };
if (require.main === module) {
  (async () => {
    const e = await startEnv([]);
    const r = await fetch('http://127.0.0.1:3000/three-of-a-kind'); console.log('web', r.status);
    const h = await fetch('http://127.0.0.1:8787/api/health').catch(() => null); console.log('api', h && h.status);
    await new Promise((r) => setTimeout(r, 60000));
    const L=e.api.logs(); const i=L.indexOf("Error"); console.log(L.slice(0,600)); console.log("----"); console.log(L.slice(Math.max(0,i-300), i+1500));
    await e.stop(); process.exit(0);
  })().catch((err) => { console.error(err.message); stopDb(); process.exit(1); });
}
