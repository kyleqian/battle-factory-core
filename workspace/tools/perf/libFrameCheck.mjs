// esp1/esp2: pixel check of the BUILT library (dist-lib: ldt1 deferred data + esp1/esp2 deferred battle code) against the headless engine.
// Per case (scene:seed:frames): record a seeded winning-swap trace headless, resume it in the built lib in Chromium (the fast-forward waits for the
// deferred chunks), let it idle ~3 s, then synchronously take frame + trace + canvas pixels and destroy. The returned trace is replayed headless to the
// same frame and rendered; every pixel (RGB) must be equal, with no pageerror / console error / onError.
//   node --experimental-strip-types tools/perf/libFrameCheck.mjs --dist dist-lib --cases on:3:8000,off:4:8000
// Needs a built dist-lib (npm run build:lib) and Playwright under .integration/browser. Exit 1 on any FAIL.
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
  resume: await (await fetch("/trace.json")).json(), onEvent: (e) => { if (e.type === "ready") window.__ready = true; }, onError: (e) => window.__errors.push(e.message) });
</script>`;
const server = createServer((request, response) => {
  const path = normalize(new URL(request.url, "http://x").pathname);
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
  const session = new FactorySession({ battleScene: c.scene, gameplaySeed: c.seed, presentationSeed: c.seed });
  const player = new RandomPlayer(new Rng(c.seed), new ActionLog(false), "winning-swap");
  const trace = [];
  for (let f = 0; f < c.frames; f += 1) {
    const wanted = [...player.decide(session.state)].sort();
    const last = trace[trace.length - 1];
    if (last && last.buttons.join() === wanted.join()) last.frames += 1; else trace.push({ frames: 1, buttons: wanted });
    session.tick(new Set(wanted), 0);
  }
  current = { scene: c.scene, seed: c.seed, trace };
  const tab = await (await browser.newContext()).newPage();
  const problems = [];
  tab.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  tab.on("console", (m) => { if (m.type() === "error") problems.push(`console: ${m.text()}`); });
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  await tab.waitForFunction(() => window.__ready === true, null, { timeout: 300000, polling: 200 });
  await tab.waitForFunction((n) => window.__game.frame >= n, c.frames, { timeout: 300000, polling: 200 });
  await tab.waitForTimeout(3000);
  const snap = await tab.evaluate(() => { const g = window.__game; const cv = document.getElementById("c"); const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; const out = { frame: g.frame, trace: g.trace(), w: cv.width, h: cv.height, px: Array.from(d), errors: window.__errors }; g.destroy(); return out; });
  await tab.close();
  const replay = new FactorySession({ battleScene: c.scene, gameplaySeed: c.seed, presentationSeed: c.seed });
  let n = 0; const frames = [];
  const want = snap.frame;
  outer: for (const seg of snap.trace) for (let k = 0; k < seg.frames; k += 1) { if (n >= want) break outer; replay.tick(new Set(seg.buttons), 0); n += 1; }
  const traced = n;
  while (n < want) { replay.tick(new Set(), 0); n += 1; }
  const rgba = render(replay.state);
  let diff = 0;
  for (let i = 0; i < rgba.length; i += 4) if (rgba[i] !== snap.px[i] || rgba[i + 1] !== snap.px[i + 1] || rgba[i + 2] !== snap.px[i + 2]) diff += 1;
  const stage = Object.keys(replay.state).filter((k) => replay.state[k] !== null && typeof replay.state[k] === "object" && /battle|swap|lobby|round|draft|terminal/i.test(k)).slice(0, 4).join(",");
  const ok = diff === 0 && problems.length === 0 && snap.errors.length === 0 && n === want && snap.w === 240;
  if (!ok) failures += 1;
  console.log(`${ok ? "OK  " : "FAIL"} ${c.scene} seed ${c.seed}: resumed ${c.frames}, snapshot frame ${snap.frame} (trace ${traced} + idle ${n - traced}), canvas ${snap.w}x${snap.h}, differing pixels ${diff}, errors ${problems.length + snap.errors.length} ${[...problems, ...snap.errors].slice(0, 2).join(" | ")} [${stage}]`);
}
await browser.close(); server.close();
process.exit(failures === 0 ? 0 : 1);
