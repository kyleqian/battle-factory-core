// sv-20261213 (supervisor; ldt1 / esp1 / esp2 live path): the BUILT library (dist-lib) played live, not resumed, while its deferred chunks
// (battle-code, deferred-data) are WITHHELD by the test server: a scripted draft ((A, DOWN, A, RIGHT) x3, then A taps) must reach the end of the
// draft, the game must HOLD there (frame frozen, no error) until the chunks are released, then run on into the battle side; the final frame is
// compared pixel by pixel with a headless replay of the game's own trace (+ idle frames), like tools/perf/libFrameCheck.mjs.
//   node --experimental-strip-types tools/perf/libLiveHold.mjs --dist dist-lib --cases on:1:150,off:2:150      (scene:seed:A-taps after the picks)
// First run (master 60c7886ed): on s1 held at 542, off s2 at 538; 0 errors; 0 px after release.
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const dist = resolve(flag("dist", "dist-lib"));
const cases = flag("cases", "on:1:6000").split(",").map((c) => { const [scene, seed, frames] = c.split(":"); return { scene, seed: Number(seed), frames: Number(frames) }; });
const ROOT = resolve(".");
await import(pathToFileURL(`${ROOT}/src/engine/monPicPixelsInstall.ts`).href);
const { FactorySession } = await import(pathToFileURL(`${ROOT}/src/factorySession.ts`).href);
const { render } = await import(pathToFileURL(`${ROOT}/src/engine/core.ts`).href);
const { ActionLog, RandomPlayer, Rng } = await import(pathToFileURL(`${ROOT}/tools/soak/randomRoundSoakDriver.ts`).href);
const MIME = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json" };
const files = new Map();
const walk = (dir) => { for (const name of readdirSync(dir)) { const path = join(dir, name); if (statSync(path).isDirectory()) walk(path); else files.set(`/lib/${relative(dist, path).split(sep).join("/")}`, path); } };
walk(dist);
let current = { scene: "on", seed: 1, trace: [] };
const page = () => `<!doctype html><meta charset=utf-8><canvas id=c></canvas><script type=module>
const { mountFactoryGame } = await import("/lib/index.js");
window.__errors = []; window.__ready = false;
window.__game = mountFactoryGame({ canvas: document.getElementById("c"), battleScene: ${JSON.stringify(current.scene)}, gameplaySeed: ${current.seed}, presentationSeed: ${current.seed}, audio: { enabled: false },
  onEvent: (e) => { if (e.type === "ready") window.__ready = true; }, onError: (e) => window.__errors.push(e.message) });
</script>`;
let gate = null; let held = 0;
const server = createServer(async (request, response) => {
  const path = normalize(new URL(request.url, "http://x").pathname);
  if (/battle-code|deferred-data/.test(path) && gate) { held += 1; await gate; }
  if (path === "/") return void response.writeHead(200, { "content-type": MIME[".html"] }).end(page());
  if (path === "/trace.json") return void response.writeHead(200, { "content-type": MIME[".json"] }).end(JSON.stringify(current.trace));
  const file = files.get(path);
  if (!file) return void response.writeHead(404).end();
  response.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const { chromium } = await import(pathToFileURL(resolve(".integration/browser/node_modules/playwright/index.mjs")).href);
const syslibs = resolve(".integration/browser/syslibs/root/usr/lib/aarch64-linux-gnu");
const env = existsSync(syslibs) ? { ...process.env, LD_LIBRARY_PATH: [syslibs, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":") } : undefined;
const browser = await chromium.launch({ headless: true, ...(env ? { env } : {}) });
let failures = 0;
for (const c of cases) {
  current = { scene: c.scene, seed: c.seed, trace: [] };
  let release; gate = new Promise((r) => (release = r)); held = 0;
  const tab = await (await browser.newContext()).newPage();
  const problems = [];
  tab.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  tab.on("console", (m) => { if (m.type() === "error") problems.push(`console: ${m.text()}`); });
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  await tab.waitForFunction(() => window.__ready === true, null, { timeout: 300000, polling: 200 });
  const frames = [];
  const tap = async (b) => { await tab.evaluate((x) => window.__game.press(x), b); await tab.waitForTimeout(100); await tab.evaluate((x) => window.__game.release(x), b); await tab.waitForTimeout(600); };
  for (let pick = 0; pick < 3; pick += 1) { for (const b of ["A", "DOWN", "A", "RIGHT"]) await tap(b); }
  for (let k = 0; k < c.frames; k += 1) {
    await tab.evaluate(() => window.__game.press("A")); await tab.waitForTimeout(60);
    await tab.evaluate(() => window.__game.release("A")); await tab.waitForTimeout(60);
    if (k % 10 === 0) frames.push(await tab.evaluate(() => window.__game.frame));
  }
  const heldFrame = await tab.evaluate(() => window.__game.frame);
  await tab.waitForTimeout(2000);
  const stillHeld = await tab.evaluate(() => window.__game.frame);
  release(); gate = null;
  for (let k = 0; k < 60; k += 1) {
    await tab.evaluate(() => window.__game.press("A")); await tab.waitForTimeout(60);
    await tab.evaluate(() => window.__game.release("A")); await tab.waitForTimeout(60);
  }
  await tab.waitForTimeout(1500);
  const snap = await tab.evaluate(() => { const g = window.__game; const cv = document.getElementById("c"); const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; const out = { frame: g.frame, trace: g.trace(), w: cv.width, h: cv.height, px: Array.from(d), errors: window.__errors }; g.destroy(); return out; });
  await tab.close();
  const replay = new FactorySession({ battleScene: c.scene, gameplaySeed: c.seed, presentationSeed: c.seed });
  let n = 0; const want = snap.frame;
  outer: for (const seg of snap.trace) for (let k = 0; k < seg.frames; k += 1) { if (n >= want) break outer; replay.tick(new Set(seg.buttons), 0); n += 1; }
  const traced = n;
  while (n < want) { replay.tick(new Set(), 0); n += 1; }
  const rgba = render(replay.state);
  let diff = 0;
  for (let i = 0; i < rgba.length; i += 4) if (rgba[i] !== snap.px[i] || rgba[i + 1] !== snap.px[i + 1] || rgba[i + 2] !== snap.px[i + 2]) diff += 1;
  const hold = heldFrame === stillHeld && held > 0;
  const ok = diff === 0 && problems.length === 0 && snap.errors.length === 0 && hold && snap.frame > stillHeld + 100;
  if (!ok) failures += 1;
  console.log(`${ok ? "OK  " : "FAIL"} live ${c.scene} seed ${c.seed}: chunk requests held ${held}; frames while held ${frames.slice(-4).join(",")}; held at ${heldFrame} (2 s later ${stillHeld}); after release frame ${snap.frame} (trace ${traced} + idle ${n - traced}); differing pixels ${diff}; errors ${problems.length + snap.errors.length} ${[...problems, ...snap.errors].slice(0, 2).join(" | ")}`);
}
await browser.close(); server.close();
process.exit(failures === 0 ? 0 : 1);
