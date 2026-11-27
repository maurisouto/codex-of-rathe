import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const freezeCheckout = process.argv[2];
if (!freezeCheckout) throw new Error("Pass the path to the verified frozen design checkout.");

const preview = fileURLToPath(new URL(".", import.meta.url));
const frozen = resolve(freezeCheckout);
const prototype = resolve(frozen, "apps/web/src/design/three-of-a-kind");
const { CARDS, BOARDS } = await import(pathToFileURL(resolve(prototype, "fixtures.ts")).href);
const artRoot = resolve(frozen, "apps/web/public/design/three-of-a-kind");
const paths = new Map([
  ["/", [resolve(preview, "index.html"), "text/html"]],
  ["/preview.css", [resolve(preview, "preview.css"), "text/css"]],
  ["/preview.mjs", [resolve(preview, "preview.mjs"), "text/javascript"]],
  ["/frozen.css", [resolve(prototype, "prototype.module.css"), "text/css"]],
  ["/design/three-of-a-kind/emblem.webp", [resolve(artRoot, "emblem.webp"), "image/webp"]],
  ["/fonts/inter.woff2", [resolve(frozen, "apps/web/.next/dev/static/media/e4af272ccee01ff0-s.p.woff2"), "font/woff2"]],
  ["/fonts/cinzel.woff2", [resolve(frozen, "apps/web/.next/dev/static/media/a273567b21a7c318-s.p.woff2"), "font/woff2"]],
]);

const cards = CARDS.map(({ id, name, variants }) => ({
  id, name, variants: variants.map(({ pitch, cost, defense, attack, artUrl }) => {
    paths.set(artUrl, [resolve(artRoot, artUrl.replace("/design/three-of-a-kind/", "")), "image/jpeg"]);
    return { pitch, cost, defense, attack, artUrl };
  }),
}));
const boards = Object.fromEntries(Object.entries(BOARDS).map(([key, board]) => {
  const labels = (conditions) => conditions.map(({ label, shortLabel }) => ({ label, shortLabel }));
  return [key, {
    rows: labels(board.rows),
    columns: labels(board.columns),
    cells: board.cells.map(({ cardId, pitch }) => ({ cardId, pitch })),
  }];
}));

const payload = JSON.stringify({ cards, boards });
const port = Number(process.env.COLLECTIVE_PREVIEW_PORT ?? 3051);
createServer(async (request, response) => {
  const pathname = new URL(request.url ?? "/", "http://127.0.0.1").pathname;
  if (pathname === "/fixture.json") {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(payload);
    return;
  }
  const entry = paths.get(pathname);
  try {
    if (!entry) {
      response.writeHead(404).end();
      return;
    }
    const [file, contentType] = entry;
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": contentType, "Cache-Control": "no-store" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Collective design review at http://127.0.0.1:${port}`);
});
