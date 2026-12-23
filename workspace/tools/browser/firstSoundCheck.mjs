/**
 * sndw1: are the first sounds after a page load on time? A built bundle (`npm run build`, or `--dist DIR`) in headless Chromium with sound
 * locked until a user gesture (as on an iPhone), each sound file served after one round trip plus its bytes at --kbps: the page opens, the player looks for `--look`
 * seconds, presses Z (the gesture), then keeps pressing seeded keys at real speed (A most, the D-pad, sometimes B). Prints the player's
 * late counters (fsn1: lateDelayed = played whole but late, lateClipped = joined part-way, lateLost = never heard) and the sndw1 counters.
 *
 *   node --experimental-strip-types tools/browser/firstSoundCheck.mjs [--dist dist] [--look 3] [--seconds 30] [--press-ms 300] [--seed 3] [--scene on]
 *     [--kbps 1500] [--rtt 150] [--runs 1]
 * Playwright lives outside package.json (tools/browser/randomPlay.mjs); POKEBENCH_BROWSER_DIR overrides .integration/browser.
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { Rng } from "../soak/randomRoundSoakDriver.ts";

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const DIST = resolve(opt("dist", "dist"));
const LOOK = Number(opt("look", 3));
const SECONDS = Number(opt("seconds", 30));
const PRESS_MS = Number(opt("press-ms", 300));
const SEED = Number(opt("seed", 3));
const SCENE = opt("scene", "on");
const KBPS = Number(opt("kbps", 1500));
const RTT = Number(opt("rtt", 150));
const RUNS = Number(opt("runs", 1));
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".png": "image/png" };

const soundRequests = [];
const server = createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (/\.(ogg|m4a)$/.test(url.pathname)) soundRequests.push({ file: url.pathname.split("/").pop(), ms: Date.now() });
  let file = normalize(join(DIST, decodeURIComponent(url.pathname)));
  if (!file.startsWith(DIST + sep) && file !== DIST) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  const body = readFileSync(file);
  const send = () => res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
  // Sound files only: one round trip plus the bytes at KBPS (the page's code is usually cached on a phone).
  if (/\.(ogg|m4a)$/.test(file)) setTimeout(send, RTT + (body.length * 8) / KBPS);
  else send();
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/`;

const browserDir = resolve(process.env.POKEBENCH_BROWSER_DIR ?? ".integration/browser");
const { chromium } = await import(pathToFileURL(join(browserDir, "node_modules/playwright/index.mjs")).href);
// Hosts without root (CAX31): the browser's system libraries unpacked under .integration/browser/syslibs (as tools/browser/randomPlay.mjs).
const syslibs = resolve(".integration/browser/syslibs/root/usr/lib/aarch64-linux-gnu");
const launchEnv = existsSync(syslibs)
  ? { ...process.env, LD_LIBRARY_PATH: [syslibs, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":") }
  : undefined;
const browser = await chromium.launch({ headless: true, args: ["--autoplay-policy=user-gesture-required"], ...(launchEnv ? { env: launchEnv } : {}) });

const rows = [];
for (let run = 0; run < RUNS; run += 1) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  // Safari's rule: an AudioContext stays suspended until a user gesture (Chromium headless runs it at once). resume() outside a gesture fails.
  await page.addInitScript(() => {
    const Native = window.AudioContext;
    let unlocked = false;
    for (const type of ["keydown", "pointerdown"]) window.addEventListener(type, () => { unlocked = true; }, { capture: true });
    window.__SNDW1_LOCK__ = { suspends: 0, refused: 0 };
    window.AudioContext = class extends Native {
      constructor(...a) {
        super(...a);
        const hold = () => {
          if (!unlocked && super.state === "running") {
            window.__SNDW1_LOCK__.suspends += 1;
            void Native.prototype.suspend.call(this);
          }
        };
        hold();
        Native.prototype.addEventListener.call(this, "statechange", hold);
      }
      resume() {
        if (unlocked) return super.resume();
        window.__SNDW1_LOCK__.refused += 1;
        return Promise.reject(new DOMException("not allowed before a gesture", "NotAllowedError"));
      }
    };
  });
  await page.goto(`${base}?audio=1&battleScene=${SCENE}`, { timeout: 120_000 });
  await page.waitForFunction(() => typeof window.__POKEBENCH_AUDIO__ === "function" && window.__POKEBENCH_AUDIO__().stats !== null, null, { polling: 100, timeout: 120_000 });
  await page.waitForTimeout(LOOK * 1000);
  const before = await page.evaluate(() => ({ ...(window.__POKEBENCH_AUDIO__?.().stats ?? {}), lock: window.__SNDW1_LOCK__ }));
  // The first key press is the gesture; then a seeded press every PRESS_MS (A most, the D-pad, sometimes B) for SECONDS.
  soundRequests.length = 0;
  const gestureAt = Date.now();
  const rng = new Rng(SEED);
  const KEYS = ["z", "z", "z", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "x"];
  const until = Date.now() + SECONDS * 1000;
  await page.keyboard.press("z", { delay: 60 });
  while (Date.now() < until) {
    await page.waitForTimeout(PRESS_MS);
    await page.keyboard.press(rng.pick(KEYS), { delay: 60 });
  }
  await page.waitForTimeout(1000);
  const stats = await page.evaluate(() => window.__POKEBENCH_AUDIO__?.().stats ?? null);
  const pick = (s) => (s === null ? null : { state: s.state, fetches: s.fetches, decoded: s.decoded, warmed: s.warmed ?? null, warmHits: s.warmHits ?? null, ...(s.lock ? { lock: s.lock } : {}) });
  rows.push({
    run,
    beforeGesture: pick(before),
    started: Object.values(stats?.started ?? {}).reduce((a, b) => a + b, 0),
    late: stats?.late, lateDelayed: stats?.lateDelayed, lateClipped: stats?.lateClipped, lateLost: stats?.lateLost,
    ...pick(stats),
    errors,
    afterGesture: soundRequests.filter((r) => r.ms >= gestureAt).map((r) => `${r.file} +${r.ms - gestureAt}ms`),
  });
  await context.close();
}
await browser.close();
server.close();
console.log(JSON.stringify({ dist: DIST, look: LOOK, seconds: SECONDS, pressMs: PRESS_MS, seed: SEED, scene: SCENE, kbps: KBPS, rtt: RTT, rows }, null, 1));
