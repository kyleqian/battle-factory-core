/**
 * ldt1: phone load time of the browser library (docs/ldt1-phone-load-time.md).
 *
 * Serves a COPY of a `dist-lib/` (index.js, chunks/, sprites/) with every JS file minified by esbuild (the website's Vite minifies the package;
 * the lib build itself is readable) and every file compressed like a real host (brotli q11 by default, or gzip -9), loads a one-line page that
 * mounts the library (muted audio, like the site), and measures in Playwright Chromium with CDP `Network.emulateNetworkConditions` +
 * `Emulation.setCPUThrottlingRate`, viewport 393x659, a fresh browser context (cold cache) per run:
 *   - navigation -> `ready` event, navigation -> first drawn frame (first putImageData), mount() call -> `ready`
 *   - compressed bytes received before `ready`, per chunk (Network.dataReceived.encodedDataLength), and the bytes / finish times after it
 *     (what the library fetches during the draft), until the network is idle (`--settle` seconds at most)
 * Reports the median of the N runs per profile and writes the raw runs to --out.
 *
 *   node tools/perf/loadTime.mjs --dist dist-lib --label base --runs 3 [--profiles 4g,slow4g] [--cpu 4] [--codec br|gzip] [--out FILE]
 * Profiles (CDP numbers): 4g = 9 Mbps down / 4 Mbps up / 170 ms RTT (WebPageTest "4G"); slow4g = 1.6 Mbps / 750 kbps / 150 ms (Lighthouse and
 * DevTools "Slow 4G"); `none` = unthrottled network. Needs the git-ignored Playwright install (header of tools/browser/randomPlay.mjs).
 */
import { createServer } from "node:http";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const dist = resolve(flag("dist", "dist-lib"));
const label = flag("label", "run");
const runs = Number(flag("runs", "3"));
const cpuRate = Number(flag("cpu", "4"));
const codec = flag("codec", "br");
const settleSeconds = Number(flag("settle", "30"));
const profileNames = flag("profiles", "4g,slow4g").split(",");
const outFile = resolve(flag("out", `.integration/evidence/ldt1/loadTime-${label}.json`));
// ldt3: the resume path. --trace FILE (a JSON array of {frames, buttons}, from tools/perf/makeResumeTrace.mjs, recorded with seed 1) is passed as `resume`;
// --start after-save and --scene on|off must match the recording.
const traceFile = flag("trace", null);
const startOption = flag("start", "draft");
const sceneOption = flag("scene", "on");
const traceBody = traceFile === null ? null : readFileSync(resolve(traceFile));
const MBPS = 1_000_000 / 8;
const PROFILES = {
  none: null,
  "4g": { offline: false, latency: 170, downloadThroughput: 9 * MBPS, uploadThroughput: 4 * MBPS },
  slow4g: { offline: false, latency: 150, downloadThroughput: 1.6 * MBPS, uploadThroughput: 0.75 * MBPS },
};
for (const name of profileNames) if (!(name in PROFILES)) throw new Error(`unknown profile ${name}`);

const MIME = { ".js": "text/javascript; charset=utf-8", ".html": "text/html; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".ogg": "audio/ogg", ".m4a": "audio/mp4" };
const COMPRESSIBLE = new Set([".js", ".html", ".txt"]);

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(path));
    else files.push(path);
  }
  return files;
}

// Stage the copy: minified JS (esbuild, per file: ESM import / export names survive), no headless entry, no audio files.
const { transformSync } = await import(pathToFileURL(resolve("node_modules/esbuild/lib/main.js")).href).catch(() => import("esbuild"));
const stage = mkdtempSync(join(tmpdir(), "ldt1-serve-"));
const staged = new Map(); // url path -> { body, type, encoding bodies }
for (const file of walk(dist)) {
  const rel = relative(dist, file).split(sep).join("/");
  if (rel.startsWith("chunks-headless/") || rel.startsWith("audio/") || rel === "headless.js" || rel.endsWith(".d.ts")) continue;
  let body = readFileSync(file);
  if (rel.endsWith(".js")) body = Buffer.from(transformSync(body.toString("utf8"), { minify: true, format: "esm", target: "es2022", legalComments: "none" }).code);
  const type = MIME[extname(rel)] ?? "application/octet-stream";
  const encoded = COMPRESSIBLE.has(extname(rel))
    ? codec === "gzip"
      ? { encoding: "gzip", body: gzipSync(body, { level: 9 }) }
      : { encoding: "br", body: brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: body.length } }) }
    : { encoding: null, body };
  staged.set(`/lib/${rel}`, { type, ...encoded });
}
const page = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=393"><body style="margin:0"><canvas id=c></canvas><script type=module>
const mark = (name, extra) => window.__mark(name, performance.now(), extra ?? null);
const put = CanvasRenderingContext2D.prototype.putImageData;
let drew = false;
CanvasRenderingContext2D.prototype.putImageData = function (...a) { if (!drew) { drew = true; mark("firstFrame"); } return put.apply(this, a); };
const resume = ${traceBody === null ? "undefined" : 'await (await fetch("/trace.json")).json()'};
const { mountFactoryGame } = await import("/lib/index.js");
mark("mount");
const game = mountFactoryGame({ canvas: document.getElementById("c"), battleScene: ${JSON.stringify(sceneOption)}, gameplaySeed: ${traceBody === null ? 12345 : 1}, presentationSeed: 1, audio: { enabled: false },
  ...(${JSON.stringify(startOption)} === "after-save" ? { start: "after-save" } : {}), ...(resume ? { resume } : {}),
  onEvent: (event) => { if (event.type === "ready") mark("ready", { engine: game.engine }); }, onError: (error) => mark("error", error) });
window.__game = game;
</script>`;
staged.set("/", { type: MIME[".html"], encoding: null, body: Buffer.from(page) });
if (traceBody !== null) staged.set("/trace.json", { type: "application/json", encoding: null, body: traceBody });
const server = createServer((request, response) => {
  const path = normalize(new URL(request.url, "http://x").pathname);
  const file = staged.get(path);
  if (!file) {
    response.writeHead(404).end();
    return;
  }
  const headers = { "content-type": file.type, "content-length": file.body.length, "cache-control": "no-store" };
  if (file.encoding) headers["content-encoding"] = file.encoding;
  response.writeHead(200, headers).end(file.body);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const port = server.address().port;

const playwrightPath = resolve(".integration/browser/node_modules/playwright/index.mjs");
if (!existsSync(playwrightPath)) throw new Error(`playwright missing at ${playwrightPath}`);
const { chromium } = await import(pathToFileURL(playwrightPath).href);
const syslibs = resolve(".integration/browser/syslibs/root/usr/lib/aarch64-linux-gnu");
const env = existsSync(syslibs) ? { ...process.env, LD_LIBRARY_PATH: [syslibs, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":") } : undefined;
const browser = await chromium.launch({ headless: true, ...(env ? { env } : {}) });

/** `chunks/data-gen-AbC123.js` -> `data-gen`, `sprites/anim/x.txt` -> `sprites/anim/*`, hashes stripped. */
function groupOf(url) {
  const path = new URL(url).pathname.replace(/^\/lib\//, "");
  if (path === "" || path === "/") return "(page)";
  if (path.startsWith("sprites/anim/")) return "anim files";
  if (path.startsWith("sprites/")) return "picture files";
  return path.replace(/^chunks\//, "").replace(/-[A-Za-z0-9_-]{8}\.js$/, "").replace(/\.js$/, "") || path;
}

async function oneRun(profileName) {
  const context = await browser.newContext({ viewport: { width: 393, height: 659 }, deviceScaleFactor: 1 });
  const tab = await context.newPage();
  const cdp = await context.newCDPSession(tab);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  const profile = PROFILES[profileName];
  if (profile) await cdp.send("Network.emulateNetworkConditions", profile);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpuRate });
  const requests = new Map(); // id -> { group, url, bytes, startedAt, finishedAt }
  const marks = {};
  const problems = [];
  let t0 = 0;
  const wall = () => performance.now();
  cdp.on("Network.requestWillBeSent", (e) => requests.set(e.requestId, { group: groupOf(e.request.url), url: e.request.url, bytes: 0, startedAt: wall() - t0, finishedAt: null, atReady: null }));
  cdp.on("Network.dataReceived", (e) => {
    const r = requests.get(e.requestId);
    if (r) r.bytes += e.encodedDataLength;
  });
  cdp.on("Network.loadingFinished", (e) => {
    const r = requests.get(e.requestId);
    if (r) {
      r.finishedAt = wall() - t0;
      r.encoded = e.encodedDataLength;
    }
  });
  tab.on("pageerror", (error) => problems.push(`pageerror: ${String(error).split("\n")[0]}`));
  tab.on("console", (message) => message.type() === "error" && problems.push(`console.error: ${message.text().split("\n")[0]}`));
  await tab.exposeFunction("__mark", (name, pageTime, extra) => {
    marks[name] = { at: wall() - t0, page: pageTime, extra };
    if (name === "ready") for (const r of requests.values()) r.atReady = r.finishedAt === null ? { bytes: r.bytes, done: false } : { bytes: r.encoded ?? r.bytes, done: true };
  });
  t0 = wall();
  await tab.goto(`http://127.0.0.1:${port}/`, { waitUntil: "commit" });
  const deadline = Date.now() + 180_000;
  while (marks.ready === undefined && marks.error === undefined && Date.now() < deadline) await new Promise((done) => setTimeout(done, 100));
  if (marks.ready === undefined) throw new Error(`no ready (${profileName}): ${JSON.stringify(marks.error ?? problems)}`);
  // after ready: wait for the network to go idle (the draft's prefetches), at most --settle seconds
  const settleDeadline = Date.now() + settleSeconds * 1000;
  let quietSince = Date.now();
  while (Date.now() < settleDeadline) {
    const busy = [...requests.values()].some((r) => r.finishedAt === null);
    if (busy) quietSince = Date.now();
    else if (Date.now() - quietSince > 1500) break;
    await new Promise((done) => setTimeout(done, 200));
  }
  const readyAt = marks.ready.at;
  const doneAt = {};
  for (const r of requests.values()) if (r.finishedAt !== null) doneAt[r.group] = Math.max(doneAt[r.group] ?? 0, Math.round(r.finishedAt));
  const before = {};
  const after = {};
  let beforeTotal = 0;
  for (const r of requests.values()) {
    if (r.atReady !== null && r.atReady.bytes > 0 && r.startedAt <= readyAt) {
      before[r.group] = (before[r.group] ?? 0) + r.atReady.bytes;
      beforeTotal += r.atReady.bytes;
    }
    const rest = (r.encoded ?? r.bytes) - (r.atReady?.bytes ?? 0);
    if (rest > 0 || r.startedAt > readyAt) {
      const g = (after[r.group] ??= { bytes: 0, doneAfterReadyMs: 0, files: 0 });
      g.bytes += rest > 0 ? rest : 0;
      g.files += r.startedAt > readyAt ? 1 : 0;
      if (r.finishedAt !== null) g.doneAfterReadyMs = Math.max(g.doneAfterReadyMs, Math.round(r.finishedAt - readyAt));
    }
  }
  await context.close();
  return {
    profile: profileName,
    readyMs: Math.round(marks.ready.at),
    firstFrameMs: marks.firstFrame ? Math.round(marks.firstFrame.at) : null,
    mountToReadyMs: marks.mount ? Math.round(marks.ready.at - marks.mount.at) : null,
    engine: marks.ready.extra?.engine ?? null,
    bytesBeforeReady: beforeTotal,
    doneAt,
    before,
    after,
    problems,
  };
}

const median = (values) => {
  const sorted = values.filter((v) => v !== null).sort((a, b) => a - b);
  return sorted.length === 0 ? null : sorted[Math.floor(sorted.length / 2)];
};
const all = [];
try {
  for (const profileName of profileNames) {
    for (let i = 0; i < runs; i += 1) {
      const run = await oneRun(profileName);
      all.push(run);
      console.log(`${label} ${profileName} run ${i + 1}: ready ${run.readyMs} ms, first frame ${run.firstFrameMs} ms, mount->ready ${run.mountToReadyMs} ms, before ready ${(run.bytesBeforeReady / 1024).toFixed(0)} KiB${run.problems.length ? `, PROBLEMS ${run.problems.join("; ")}` : ""}`);
    }
  }
} finally {
  await browser.close();
  server.close();
  rmSync(stage, { recursive: true, force: true });
}
const summary = {
  label,
  dist,
  codec,
  cpuRate,
  profiles: Object.fromEntries(profileNames.map((name) => [name, PROFILES[name]])),
  runs,
  median: Object.fromEntries(
    profileNames.map((name) => {
      const mine = all.filter((r) => r.profile === name);
      return [name, { readyMs: median(mine.map((r) => r.readyMs)), firstFrameMs: median(mine.map((r) => r.firstFrameMs)), mountToReadyMs: median(mine.map((r) => r.mountToReadyMs)), bytesBeforeReady: median(mine.map((r) => r.bytesBeforeReady)) }];
    }),
  ),
  engine: all[0]?.engine ?? null,
  all,
};
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, `${JSON.stringify(summary, null, 2)}\n`);
console.log(`\n${label}: median over ${runs} runs (CPU x${cpuRate}, ${codec}); engine ${summary.engine}`);
for (const name of profileNames) {
  const m = summary.median[name];
  console.log(`  ${name.padEnd(7)} ready ${m.readyMs} ms | first frame ${m.firstFrameMs} ms | mount->ready ${m.mountToReadyMs} ms | bytes before ready ${(m.bytesBeforeReady / 1024).toFixed(0)} KiB`);
}
const first = all.filter((r) => r.profile === profileNames[0]);
const groups = [...new Set(first.flatMap((r) => [...Object.keys(r.before), ...Object.keys(r.after)]))];
console.log("\n  per chunk (KiB over the wire, first profile, median run): before ready | after ready (finished ms after ready)");
const mid = first[Math.floor(first.length / 2)];
for (const g of groups.sort((a, b) => (mid.before[b] ?? 0) - (mid.before[a] ?? 0))) {
  const b = mid.before[g] ?? 0;
  const a = mid.after[g];
  console.log(`  ${g.padEnd(40)} ${(b / 1024).toFixed(1).padStart(8)} | ${a ? `${(a.bytes / 1024).toFixed(1).padStart(8)} (${a.files} files, done +${a.doneAfterReadyMs} ms)` : ""}  [done at ${mid.doneAt[g] ?? "-"} ms]`);
}
console.log(`wrote ${outFile}`);
