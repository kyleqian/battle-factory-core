/**
 * pft2: per-frame cost of the BUILT browser library while it plays (docs/pft2-phone-frame-time.md).
 *
 * What it measures. The library's frame callback (`loop` in src/lib.ts: tick(s) + render + putImageData) is timed from the page with
 * performance.now() around every requestAnimationFrame callback, at the phone profile (393 x 659 viewport, CDP
 * `Emulation.setCPUThrottlingRate`, default x4, like tools/perf/loadTime.mjs). Per callback that DREW a frame it records the total cost and its
 * split (tick = session.tick, render = everything before the pixel copy, blit = imageData.set + putImageData) and the presentation state the
 * frame showed (`move:<id>` while a move animation command plays, `cmd:<type>` for other battle commands, `phase:<name>`, `battle:menu`,
 * `room`, `prebattle`, `swap`, `battle:intro` (the entry scripts), `battle:command` (the command menus), `draft/other`). A callback that did not draw (the loop HOLDS for a picture / animation file) is counted apart.
 * It reports p50 / p95 / p99 / max, the frames over 16.7 ms (a dropped frame at 60 Hz) and the states ranked by total over-budget time.
 * It measures the callback only: the browser's own raster / composite after it is not included (headless Chromium, software GL).
 *
 * How the input is driven. A fixed input trace per (scene, seed): the soak's `winning-swap` RandomPlayer plays the headless engine for --frames
 * frames (node, once; cached as JSON), and the page replays it through game.press / release keyed on the game's own frame counter, so the
 * same buttons hit the same game frames in every run and every build (the page's trace is checked against the input: `traceOk`). The page's
 * requestAnimationFrame is replaced by a pump that calls the library's loop back to back with a synthetic 60 Hz clock (one game frame per
 * callback, no waiting), so a run is as long as the frames cost, not as the play lasts. The seeds are played one after the other in ONE page
 * (new mount per seed, the JIT and the shared picture / animation stores stay warm like a second challenge); the first seed's first seconds are
 * therefore the cold frames. The library is the minified copy of a `dist-lib/` (esbuild per file, like the website's Vite), audio muted.
 * No src/ file is changed: the hooks are wrappers installed from the page (rAF, session.tick of the object mountFactoryGameInternal returns,
 * CanvasRenderingContext2D.putImageData, Uint8ClampedArray.set).
 *
 *   node --experimental-strip-types tools/perf/frameTime.mjs --dist /tmp/x/dist-lib --label after --scene on,off --seeds 1,2,3 --frames 30000 \
 *        --runs 3 --cpu 4 [--out DIR] [--trace-dir DIR] [--budget 16.7]
 * `--profile FILE` also writes a CDP CPU profile (.cpuprofile, 0.2 ms sampling) of the whole run (use a short --frames; add `--readable` to keep function names: no minify). `--traces-only` generates the input traces and prints the distinct moves each reaches (pick seeds with it). Writes DIR/<label>-<scene>-cpu<N>-run<K>.json (raw per-frame arrays; a run whose file exists is skipped, so an interrupted matrix resumes) and
 * prints the median-over-runs table per scene. `--report FILE...` reprints the tables from run files without a browser.
 * Needs the git-ignored Playwright install (header of tools/browser/randomPlay.mjs) and `npm run build:lib` output; the trace generation needs
 * node's --experimental-strip-types (it imports src/ and tools/soak). Run it with `nice -n 10`, one browser at a time.
 */
import { createServer } from "node:http";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { BUDGET_MS, median, medianRanking, parseScenes, parseSeeds, prettyLabel, rankStates, summarizeCosts, toSegments, tracesAgree } from "./frameTimeStats.mjs";

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const outDir = resolve(flag("out", ".integration/evidence/pft2/runs"));
const traceDir = resolve(flag("trace-dir", ".integration/evidence/pft2/traces"));
const budget = Number(flag("budget", String(BUDGET_MS)));
const topN = Number(flag("top", "10"));
const profileFile = flag("profile", "") ? resolve(flag("profile", "")) : "";

function moveNameTable() {
  const file = resolve("src/data/gen/moves.json");
  if (!existsSync(file)) return {};
  return Object.fromEntries(JSON.parse(readFileSync(file, "utf8")).moves.map((m) => [m.id, m.name]));
}

function fmt(n, digits = 1) {
  return n === null || n === undefined ? "-" : n.toFixed(digits);
}

/** The per-scene tables from run files of ONE (label, scene, cpu). */
function reportRuns(title, runs, names) {
  const summaries = runs.map((r) => summarizeCosts(r.cost, budget));
  const pick = (field) => median(summaries.map((s) => s[field]));
  console.log(`\n${title}: median over ${runs.length} run(s)`);
  console.log(`  frames ${pick("frames")} | mean ${fmt(pick("meanMs"), 2)} ms | p50 ${fmt(pick("p50"), 2)} | p95 ${fmt(pick("p95"), 2)} | p99 ${fmt(pick("p99"), 2)} | max ${fmt(pick("max"))} ms`
    + ` | over ${budget} ms: ${pick("over")} (${fmt(pick("overShare") * 100, 2)} %), ${fmt(pick("overMs"), 0)} ms over budget in total | holds ${median(runs.map((r) => r.holds))}`);
  const parts = ["tickMs", "renderMs", "blitMs"].map((k) => median(runs.map((r) => r[k].reduce((a, b) => a + b, 0) / Math.max(1, r.cost.length))));
  console.log(`  mean split: tick ${fmt(parts[0], 2)} ms, render+rest ${fmt(parts[1], 2)} ms, blit ${fmt(parts[2], 2)} ms`);
  const rankings = runs.map((r) => rankStates(r.cost.map((cost, i) => ({ cost, label: r.labels[(r.labelIndex ?? r.label)[i]] })), budget));
  const rows = medianRanking(rankings).slice(0, topN);
  console.log(`  top ${topN} states by over-budget time (median over runs):`);
  console.log("    state                              frames   over  over-ms      p95      max | mean tick / render+rest / blit ms");
  const split = new Map(); // label -> [frames, tick, render, blit], pooled over the runs
  for (const r of runs) {
    const index = r.labelIndex ?? r.label;
    for (let i = 0; i < r.cost.length; i += 1) {
      const e = split.get(r.labels[index[i]]) ?? [0, 0, 0, 0];
      e[0] += 1; e[1] += r.tickMs[i]; e[2] += r.renderMs[i]; e[3] += r.blitMs[i];
      split.set(r.labels[index[i]], e);
    }
  }
  for (const row of rows) {
    const e = split.get(row.label) ?? [1, 0, 0, 0];
    console.log(`    ${prettyLabel(row.label, names).padEnd(34)} ${String(row.frames).padStart(6)} ${String(row.over).padStart(6)} ${fmt(row.overMs, 0).padStart(8)} ${fmt(row.p95).padStart(8)} ${fmt(row.max).padStart(8)} | ${fmt(e[1] / e[0], 2)} / ${fmt(e[2] / e[0], 2)} / ${fmt(e[3] / e[0], 2)}`);
  }
  return { summary: Object.fromEntries(["frames", "meanMs", "p50", "p95", "p99", "max", "over", "overShare", "overMs"].map((k) => [k, pick(k)])), top: rows };
}

if (args.includes("--report")) {
  const files = args.slice(args.indexOf("--report") + 1).filter((a) => !a.startsWith("--"));
  const names = moveNameTable();
  const groups = new Map();
  for (const file of files) {
    const run = JSON.parse(readFileSync(file, "utf8"));
    if (Array.isArray(run.label)) {
      // the first run files stored the per-frame state index under `label`, which shadowed the build label
      run.labelIndex = run.label;
      run.label = file.split("/").pop().replace(/-(on|off)-cpu\d+-run\d+\.json$/, "");
    }
    const key = `${run.label} ${run.scene} cpu x${run.cpu}`;
    groups.set(key, [...(groups.get(key) ?? []), run]);
  }
  for (const [key, runs] of groups) reportRuns(key, runs, names);
  process.exit(0);
}

const dist = resolve(flag("dist", "dist-lib"));
const label = flag("label", "run");
const scenes = parseScenes(flag("scene", "on,off"));
const seeds = parseSeeds(flag("seeds", "1,2,3"));
const frames = Number(flag("frames", "30000"));
const runsWanted = Number(flag("runs", "3"));
const cpuRate = Number(flag("cpu", "4"));
mkdirSync(outDir, { recursive: true });
mkdirSync(traceDir, { recursive: true });

/** One input trace (RLE) per (scene, seed): the soak's winning-swap player against the headless engine, cached. */
async function inputTrace(scene, seed) {
  const file = join(traceDir, `${scene}-${seed}-${frames}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const ROOT = resolve(".");
  await import(pathToFileURL(`${ROOT}/src/engine/monPicPixelsInstall.ts`).href);
  const { FactorySession } = await import(pathToFileURL(`${ROOT}/src/factorySession.ts`).href);
  const { ActionLog, RandomPlayer, Rng } = await import(pathToFileURL(`${ROOT}/tools/soak/randomRoundSoakDriver.ts`).href);
  const session = new FactorySession({ battleScene: scene, gameplaySeed: seed, presentationSeed: seed });
  const player = new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap");
  const perFrame = [];
  const moves = new Set();
  for (let f = 0; f < frames; f += 1) {
    const buttons = [...player.decide(session.state)];
    perFrame.push(buttons);
    session.tick(new Set(buttons), 0);
    const bp = session.state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = bp?.segments?.[bp.segmentIndex]?.commands?.[bp.commandIndex];
    if (cmd?.type === "move-animation" && cmd.animation) moves.add(cmd.animation.moveId);
  }
  const trace = { scene, seed, frames, moves: [...moves].sort((a, b) => a - b), segments: toSegments(perFrame) };
  writeFileSync(file, JSON.stringify(trace));
  return trace;
}

if (args.includes("--traces-only")) {
  for (const scene of scenes) for (const seed of seeds) {
    const t = await inputTrace(scene, seed);
    console.log(`${scene} seed ${seed}: ${t.segments.length} segments, ${t.moves.length} distinct moves: ${t.moves.map((id) => moveNameTable()[id]).join(" ")}`);
  }
  process.exit(0);
}

// ---- static server for the minified copy of dist-lib ----
const MIME = { ".js": "text/javascript; charset=utf-8", ".html": "text/html; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".json": "application/json" };
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
}
const { transformSync } = await import(pathToFileURL(resolve("node_modules/esbuild/lib/main.js")).href).catch(() => import("esbuild"));
const staged = new Map();
for (const file of walk(dist)) {
  const rel = relative(dist, file).split(sep).join("/");
  if (rel.startsWith("chunks-headless/") || rel.startsWith("audio/") || rel === "headless.js" || rel.endsWith(".d.ts")) continue;
  let body = readFileSync(file);
  if (rel.endsWith(".js")) body = Buffer.from(transformSync(body.toString("utf8"), { minify: !args.includes("--readable"), keepNames: args.includes("--readable"), format: "esm", target: "es2022", legalComments: "none" }).code);
  staged.set(`/lib/${rel}`, { type: MIME[extname(rel)] ?? "application/octet-stream", body });
}

// The page: the pump, the hooks, the per-seed play. Everything it records is page-side numbers; no library file is touched.
const PAGE = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=393"><body style="margin:0"><canvas id=c></canvas><script type=module>
const FRAME_TS = 1000 / 60;
const queue = new Map();
let nextId = 1;
window.requestAnimationFrame = (cb) => { const id = nextId++; queue.set(id, cb); return id; };
window.cancelAnimationFrame = (id) => { queue.delete(id); };
let tickAcc = 0, lastSetAt = 0, drew = false;
const put = CanvasRenderingContext2D.prototype.putImageData;
CanvasRenderingContext2D.prototype.putImageData = function (...a) { drew = true; return put.apply(this, a); };
const setClamped = Uint8ClampedArray.prototype.set;
Uint8ClampedArray.prototype.set = function (...a) { lastSetAt = performance.now(); return setClamped.apply(this, a); };
const { mountFactoryGameInternal } = await import("/lib/index.js");
const out = { cost: [], tickMs: [], renderMs: [], blitMs: [], label: [], seedIndex: [], labels: [], holds: 0, holdMs: 0, ticksNoDraw: 0, errors: [], seeds: [], done: false, progress: "" };
const labelIds = new Map();
const intern = (s) => { let i = labelIds.get(s); if (i === undefined) { i = out.labels.length; labelIds.set(s, i); out.labels.push(s); } return i; };
function labelOf(state) {
  const o = state.factoryRoundBattleOrchestrator;
  const bp = o && o.battleResolutionPresentation;
  if (bp) {
    const cmd = bp.segments[bp.segmentIndex] && bp.segments[bp.segmentIndex].commands[bp.commandIndex];
    if (cmd) return cmd.type === "move-animation" && cmd.animation ? "move:" + cmd.animation.moveId : "cmd:" + cmd.type;
    return "phase:" + (bp.lifecycle && bp.lifecycle.phase);
  }
  if (state.factorySwap || state.swapReturn) return "swap";
  if (state.prebattleRoom) return "prebattle";
  if (state.battleRoom) return "room";
  if (o) return o.battleStartIntro ? "battle:intro" : o.battleCommandPresentation ? "battle:command" : "battle:other";
  return "draft/other";
}
function playSeed(config, seedIndex, seed, trace) {
  return new Promise((resolve) => {
    const canvas = document.getElementById("c");
    const game = mountFactoryGameInternal({ canvas, battleScene: config.scene, gameplaySeed: seed, presentationSeed: seed, audio: { enabled: false }, challengeRequest: "hold",
      onEvent: () => {}, onError: (e) => out.errors.push(e.message) });
    const session = game.session;
    const realTick = session.tick;
    session.tick = function (...a) { const t = performance.now(); try { return realTick.apply(this, a); } finally { tickAcc += performance.now() - t; } };
    const segs = trace.segments; let si = 0, segStart = 0; const heldNow = new Set();
    const total = trace.frames;
    function applyInput() {
      const f = game.frame;
      while (si < segs.length && f >= segStart + segs[si].frames) { segStart += segs[si].frames; si += 1; }
      const want = new Set(si < segs.length ? segs[si].buttons : []);
      for (const b of heldNow) if (!want.has(b)) { game.release(b); heldNow.delete(b); }
      for (const b of want) if (!heldNow.has(b)) { game.press(b); heldNow.add(b); }
    }
    let clock = 0, last = performance.now(), count = 0;
    const channel = new MessageChannel();
    function step() {
      const callbacks = [...queue]; queue.clear();
      clock += FRAME_TS;
      for (const [, cb] of callbacks) {
        applyInput();
        tickAcc = 0; lastSetAt = 0; drew = false;
        const t0 = performance.now();
        const framesBefore = game.frame;
        cb(clock);
        const t1 = performance.now();
        if (drew) {
          const renderEnd = lastSetAt > t0 ? lastSetAt : t1;
          out.cost.push(t1 - t0); out.tickMs.push(tickAcc); out.renderMs.push(Math.max(0, renderEnd - t0 - tickAcc)); out.blitMs.push(t1 - renderEnd);
          out.label.push(intern(labelOf(session.state))); out.seedIndex.push(seedIndex);
        } else { out.holds += 1; out.holdMs += t1 - t0; if (game.frame !== framesBefore) out.ticksNoDraw += 1; }
      }
      count += 1;
      if (performance.now() - last > 3000) { last = performance.now(); out.progress = "seed " + seed + " frame " + game.frame + "/" + total; }
      if (game.frame >= total || out.errors.length > 0) {
        const played = game.trace();
        const result = { seed, frames: game.frame, played, errors: [...out.errors] };
        game.destroy(); queue.clear();
        resolve(result);
        return;
      }
      channel.port2.postMessage(0);
    }
    channel.port1.onmessage = step;
    channel.port2.postMessage(0);
  });
}
window.__start = (config) => {
  (async () => {
    for (let i = 0; i < config.traces.length; i += 1) {
      const t = config.traces[i];
      const result = await playSeed(config, i, t.seed, t);
      out.seeds.push(result);
      if (result.errors.length > 0) break;
    }
    out.done = true;
  })().catch((e) => { out.errors.push(String(e && e.stack || e)); out.done = true; });
};
window.__out = out;
window.__ready = true;
</script>`;
staged.set("/", { type: MIME[".html"], body: Buffer.from(PAGE) });
const server = createServer((request, response) => {
  const file = staged.get(normalize(new URL(request.url, "http://x").pathname));
  if (!file) return void response.writeHead(404).end();
  response.writeHead(200, { "content-type": file.type, "content-length": file.body.length, "cache-control": "no-store" }).end(file.body);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const port = server.address().port;

const playwrightPath = resolve(".integration/browser/node_modules/playwright/index.mjs");
if (!existsSync(playwrightPath)) throw new Error(`playwright missing at ${playwrightPath}`);
const { chromium } = await import(pathToFileURL(playwrightPath).href);
const syslibs = resolve(".integration/browser/syslibs/root/usr/lib/aarch64-linux-gnu");
const env = existsSync(syslibs) ? { ...process.env, LD_LIBRARY_PATH: [syslibs, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":") } : undefined;
const browser = await chromium.launch({ headless: true, ...(env ? { env } : {}) });
const names = moveNameTable();

async function oneRun(scene, traces, run) {
  const context = await browser.newContext({ viewport: { width: 393, height: 659 }, deviceScaleFactor: 1 });
  const tab = await context.newPage();
  const cdp = await context.newCDPSession(tab);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpuRate });
  if (profileFile) {
    await cdp.send("Profiler.enable");
    await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
    await cdp.send("Profiler.start");
  }
  const problems = [];
  tab.on("pageerror", (error) => problems.push(`pageerror: ${String(error).split("\n")[0]}`));
  tab.on("console", (message) => message.type() === "error" && problems.push(`console.error: ${message.text().split("\n")[0]}`));
  await tab.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
  await tab.waitForFunction(() => window.__ready === true, null, { timeout: 120_000, polling: 200 });
  const started = Date.now();
  await tab.evaluate((config) => window.__start(config), { scene, traces });
  let lastLine = 0;
  for (;;) {
    const state = await tab.evaluate(() => ({ done: window.__out.done, progress: window.__out.progress, frames: window.__out.cost.length }));
    if (state.done) break;
    if (Date.now() - lastLine > 20_000) {
      lastLine = Date.now();
      console.log(`  ${label} ${scene} run ${run}: ${state.progress} (${state.frames} frames drawn, ${Math.round((Date.now() - started) / 1000)} s)`);
    }
    if (Date.now() - started > 40 * 60_000) throw new Error("run took over 40 minutes");
    await new Promise((done) => setTimeout(done, 1500));
  }
  const out = await tab.evaluate(() => window.__out);
  if (profileFile) writeFileSync(profileFile, JSON.stringify((await cdp.send("Profiler.stop")).profile));
  await context.close();
  const traceChecks = out.seeds.map((s, i) => ({ seed: s.seed, frames: s.frames, ...tracesAgree(traces[i].segments, s.played) }));
  return { label, scene, cpu: cpuRate, run, dist, budget, frames: out.cost.length, seeds: traces.map((t) => ({ seed: t.seed, frames: t.frames, moves: t.moves })), traceChecks,
    traceOk: traceChecks.length === traces.length && traceChecks.every((c) => c.ok), holds: out.holds, holdMs: out.holdMs, ticksNoDraw: out.ticksNoDraw, errors: [...out.errors, ...problems],
    wallMs: Date.now() - started, labels: out.labels, cost: out.cost, tickMs: out.tickMs, renderMs: out.renderMs, blitMs: out.blitMs, labelIndex: out.label, seedIndex: out.seedIndex };
}

try {
  for (const scene of scenes) {
    const traces = [];
    for (const seed of seeds) traces.push(await inputTrace(scene, seed));
    console.log(`${label} ${scene}: ${traces.map((t) => `seed ${t.seed}: ${t.moves.length} moves`).join(", ")}`);
    const runs = [];
    for (let run = 1; run <= runsWanted; run += 1) {
      const file = join(outDir, `${label}-${scene}-cpu${cpuRate}-run${run}.json`);
      if (existsSync(file)) {
        console.log(`  ${file} exists, skipped`);
        runs.push(JSON.parse(readFileSync(file, "utf8")));
        continue;
      }
      const result = await oneRun(scene, traces, run);
      writeFileSync(file, JSON.stringify(result));
      runs.push(result);
      const s = summarizeCosts(result.cost, budget);
      console.log(`${label} ${scene} cpu x${cpuRate} run ${run}: ${s.frames} frames, p50 ${s.p50.toFixed(2)} p95 ${s.p95.toFixed(2)} p99 ${s.p99.toFixed(2)} max ${s.max.toFixed(1)} ms, over ${budget}: ${s.over} (${(s.overShare * 100).toFixed(2)} %), trace ${result.traceOk ? "ok" : "MISMATCH"}, holds ${result.holds}, ${Math.round(result.wallMs / 1000)} s${result.errors.length ? `, ERRORS ${result.errors.slice(0, 2).join(" | ")}` : ""}`);
    }
    reportRuns(`${label} ${scene} cpu x${cpuRate}`, runs, names);
  }
} finally {
  await browser.close();
  server.close();
}
