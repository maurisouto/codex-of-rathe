// Disposable profile-verification identities; never use this server outside local tests.
import http from "node:http";
import * as jose from "jose";
const port = Number(process.argv[2] ?? 54349), origin = `http://localhost:${port}`;
const identities = {
  empty: { id: "11111111-1111-4111-8111-111111111111", email: "empty@profile-test.local" },
  played: { id: "22222222-2222-4222-8222-222222222222", email: "played@profile-test.local" },
};
const { publicKey, privateKey } = await jose.generateKeyPair("RS256");
const jwk = { ...(await jose.exportJWK(publicKey)), kid: "profile-test", alg: "RS256", use: "sig" };
const user = (identity) => ({ ...identity, aud: "authenticated", role: "authenticated", user_metadata: {}, app_metadata: { provider: "email" } });
http.createServer(async (req, res) => {
  const send = (status, data) => { res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,OPTIONS" }); res.end(JSON.stringify(data)); };
  if (req.method === "OPTIONS") return send(204, {});
  const url = new URL(req.url, origin);
  if (url.pathname === "/auth/v1/.well-known/jwks.json") return send(200, { keys: [jwk] });
  if (url.pathname === "/auth/v1/user") {
    try {
      const { payload } = await jose.jwtVerify(req.headers.authorization?.replace(/^Bearer /i, "") ?? "", publicKey);
      return send(200, user(Object.values(identities).find(i => i.id === payload.sub)));
    } catch { return send(401, { error: "Invalid test identity." }); }
  }
  if (url.pathname === "/playtest/session") {
    const identity = identities[url.searchParams.get("user") ?? "played"];
    if (!identity) return send(400, { error: "Unknown test identity." });
    const expires = Math.floor(Date.now() / 1000) + 21600;
    const access_token = await new jose.SignJWT({ email: identity.email, role: "authenticated" })
      .setProtectedHeader({ alg: "RS256", kid: jwk.kid }).setSubject(identity.id)
      .setIssuer(`${origin}/auth/v1`).setAudience("authenticated").setIssuedAt().setExpirationTime(expires).sign(privateKey);
    return send(200, { access_token, token_type: "bearer", expires_in: 21600, expires_at: expires, refresh_token: "local-only", user: user(identity) });
  }
  send(404, { error: "Not found." });
}).listen(port, () => console.log(`Profile test auth: ${origin}`));
