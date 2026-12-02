// Local stand-in for Supabase Auth, for the Future Sight playtest only. It serves a JWKS so the API
// verifies real signed access tokens, and the user/token endpoints the browser client calls.
// Usage: node scripts/future-sight/local-auth.mjs [port]  →  prints session JSON for the playtest.
import http from "node:http";
import * as jose from "jose";

const port = Number(process.argv[2] ?? 54329);
const origin = `http://localhost:${port}`;
const { publicKey, privateKey } = await jose.generateKeyPair("RS256");
const jwk = { ...(await jose.exportJWK(publicKey)), kid: "future-sight-playtest", alg: "RS256", use: "sig" };
const user = { id: "00000000-0000-4000-8000-00000000f5f5", aud: "authenticated", role: "authenticated", email: "seer@playtest.local", user_metadata: { full_name: "Playtest Seer" }, app_metadata: { provider: "email" } };

async function session() {
  const expiresAt = Math.floor(Date.now() / 1000) + 6 * 3600;
  const access_token = await new jose.SignJWT({ email: user.email, role: "authenticated", user_metadata: user.user_metadata })
    .setProtectedHeader({ alg: "RS256", kid: jwk.kid }).setSubject(user.id).setIssuer(`${origin}/auth/v1`).setAudience("authenticated")
    .setIssuedAt().setExpirationTime(expiresAt).sign(privateKey);
  return { access_token, token_type: "bearer", expires_in: 6 * 3600, expires_at: expiresAt, refresh_token: "playtest-refresh", user };
}

http.createServer(async (req, res) => {
  const send = (status, body) => { res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,OPTIONS" }); res.end(JSON.stringify(body)); };
  if (req.method === "OPTIONS") return send(204, {});
  const path = new URL(req.url, origin).pathname;
  if (path === "/auth/v1/.well-known/jwks.json") return send(200, { keys: [jwk] });
  if (path === "/auth/v1/user") return send(200, user);
  if (path === "/auth/v1/token" || path === "/playtest/session") return send(200, await session());
  if (path === "/auth/v1/logout") return send(204, {});
  send(404, { error: "not found" });
}).listen(port, () => console.log(`local auth on ${origin}`));
