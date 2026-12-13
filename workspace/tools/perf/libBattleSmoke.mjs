/**
 * esp1: does the BUILT library (dist-lib) run a battle? Records a seeded winning-swap play in node (the draft, then up to --battle-frames frames of battle),
 * mounts dist-lib in headless Chromium with that trace as `resume` (the fast-forward waits for the deferred chunks, battle code included), checks the
 * mount reaches the trace's frame with no error, then mashes A at 8x speed for --seconds, drawing battle frames through the deferred stubs.
 *   node --experimental-strip-types tools/perf/libBattleSmoke.mjs --dist dist-lib [--scene on|off] [--seed 1] [--battle-frames 1500] [--seconds 20]
 * Exits 1 on any onError / pageerror / console error, a frame mismatch, or a blank canvas. Needs the git-ignored Playwright install (tools/browser/randomPlay.mjs).
 */
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const dist = resolve(flag("dist", "dist-lib"));
const scene = flag("scene", "on");
const seed = Number(flag("seed", "1"));
const battleFrames = Number(flag("battle-frames", "1500"));
const seconds = Number(flag("seconds", "20"));

const { FactorySession } = await import("../../src/factorySession.ts");
const { battleDataNeeded } = await import("../../src/engine/battleDataNeeds.ts");
const { ActionLog, RandomPlayer, Rng } = await import("../soak/randomRoundSoakDriver.ts");
const session = new FactorySession({ battleScene: scene, gameplaySeed: seed, presentationSeed: seed });
const player = new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap");
const trace = [];
let battleStart = null;
for (let frame = 0; frame < 20000; frame += 1) {
  const wanted = [...player.decide(session.state)].sort();
  const last = trace[trace.length - 1];
  if (last && last.buttons.join() === wanted.join()) last.frames += 1;
  else trace.push({ frames: 1, buttons: wanted });
  session.tick(new Set(wanted), 0);
  if (battleStart === null && battleDataNeeded(session.state)) battleStart = frame;
  if (battleStart !== null && frame - battleStart >= battleFrames) break;
}
const total = trace.reduce((sum, segment) => sum + segment.frames, 0);
console.log(`trace: ${total} frames in ${trace.length} segments, battle side from frame ${battleStart}`);

const MIME = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".txt": "text/plain" };
const files = new Map();
const walk = (dir) => { for (const name of readdirSync(dir)) { const path = join(dir, name); if (statSync(path).isDirectory()) walk(path); else files.set(`/lib/${relative(dist, path).split(sep).join("/")}`, path); } };
walk(dist);
const page = `<!doctype html><meta charset=utf-8><canvas id=c></canvas><script type=module>
const { mountFactoryGame } = await import("/lib/index.js");
window.__errors = [];
window.__ready = false;
const game = mountFactoryGame({ canvas: document.getElementById("c"), battleScene: ${JSON.stringify(scene)}, gameplaySeed: ${seed}, presentationSeed: ${seed}, audio: { enabled: false },
  resume: await (await fetch("/trace.json")).json(),
  onEvent: (event) => { if (event.type === "ready") window.__ready = true; }, onError: (error) => window.__errors.push(error.message) });
window.__game = game;
</script>`;
const server = createServer((request, response) => {
  const path = normalize(new URL(request.url, "http://x").pathname);
  if (path === "/") return void response.writeHead(200, { "content-type": MIME[".html"] }).end(page);
  if (path === "/trace.json") return void response.writeHead(200, { "content-type": MIME[".json"] }).end(JSON.stringify(trace));
  const file = files.get(path);
  if (!file) return void response.writeHead(404).end();
  response.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

const playwrightPath = resolve(".integration/browser/node_modules/playwright/index.mjs");
if (!existsSync(playwrightPath)) throw new Error(`playwright missing at ${playwrightPath}`);
const { chromium } = await import(pathToFileURL(playwrightPath).href);
const syslibs = resolve(".integration/browser/syslibs/root/usr/lib/aarch64-linux-gnu");
const env = existsSync(syslibs) ? { ...process.env, LD_LIBRARY_PATH: [syslibs, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":") } : undefined;
const browser = await chromium.launch({ headless: true, ...(env ? { env } : {}) });
const tab = await (await browser.newContext({ viewport: { width: 393, height: 659 } })).newPage();
const problems = [];
const requested = [];
tab.on("request", (request) => requested.push(new URL(request.url()).pathname));
tab.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
tab.on("console", (message) => { if (message.type() === "error") problems.push(`console: ${message.text()}`); });
await tab.goto(`http://127.0.0.1:${server.address().port}/`);
await tab.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
await tab.waitForFunction((n) => window.__game.frame >= n, total, { timeout: 120000 });
const atTrace = await tab.evaluate(() => window.__game.frame);
console.log(`ready; resumed to frame ${atTrace} (trace ${total})`);
await tab.evaluate(() => window.__game.setSpeed(8));
const until = Date.now() + seconds * 1000;
while (Date.now() < until) {
  await tab.evaluate(() => { window.__game.press("A"); });
  await tab.waitForTimeout(60);
  await tab.evaluate(() => { window.__game.release("A"); });
  await tab.waitForTimeout(60);
}
const after = await tab.evaluate(() => ({ frame: window.__game.frame, errors: window.__errors, lit: (() => { const c = document.getElementById("c"); const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 30) n += 1; return n; })() }));
console.log(`after ${seconds}s: frame ${after.frame}, lit pixels ${after.lit}, onError ${after.errors.length}, page problems ${problems.length}`);
console.log(`deferred chunks fetched: ${requested.filter((path) => /battle-code|deferred-data/.test(path)).join(", ") || "none"}`);
await browser.close();
server.close();
const bad = [...problems, ...after.errors.map((m) => `onError: ${m}`)];
if (atTrace < total) bad.push(`resume stopped at ${atTrace} of ${total}`);
if (after.frame <= atTrace) bad.push("the game did not advance after the resume");
if (after.lit < 1000) bad.push("blank canvas");
for (const line of bad) console.error(line);
process.exit(bad.length === 0 ? 0 : 1);
