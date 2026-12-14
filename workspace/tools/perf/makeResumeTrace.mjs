/**
 * ldt3: records a seeded winning-swap play (draft, then --battle-frames frames of battle) as a resume trace for `loadTime.mjs --trace`.
 *   node --experimental-strip-types tools/perf/makeResumeTrace.mjs --out FILE [--scene on|off] [--seed 1] [--battle-frames 1500] [--start draft|after-save]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const out = resolve(flag("out", ".integration/evidence/ldt3/trace.json"));
const scene = flag("scene", "on");
const seed = Number(flag("seed", "1"));
const battleFrames = Number(flag("battle-frames", "1500"));
const start = flag("start", "draft");

const { FactorySession } = await import("../../src/factorySession.ts");
const { battleDataNeeded } = await import("../../src/engine/battleDataNeeds.ts");
const { ActionLog, RandomPlayer, Rng } = await import("../soak/randomRoundSoakDriver.ts");
const session = new FactorySession({ battleScene: scene, gameplaySeed: seed, presentationSeed: seed, ...(start === "after-save" ? { start } : {}) });
const player = new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap");
const trace = [];
let battleStart = null;
for (let frame = 0; frame < 30000; frame += 1) {
  const wanted = [...player.decide(session.state)].sort();
  const last = trace[trace.length - 1];
  if (last && last.buttons.join() === wanted.join()) last.frames += 1;
  else trace.push({ frames: 1, buttons: wanted });
  session.tick(new Set(wanted), 0);
  if (battleStart === null && battleDataNeeded(session.state)) battleStart = frame;
  if (battleStart !== null && frame - battleStart >= battleFrames) break;
}
const total = trace.reduce((sum, segment) => sum + segment.frames, 0);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(trace));
console.log(`${out}: ${total} frames in ${trace.length} segments, scene ${scene}, start ${start}, battle side from frame ${battleStart}`);
