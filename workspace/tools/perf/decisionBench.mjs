// tlp9: the warm per-turn resolution bench (rsp8's hand patch `rec.patch.py`, without a src change). Plays seeded games through the public session API
// (FactorySession.tick with the soak's RandomPlayer, as tools/frame-catcher/makeTrace.mjs does), records every `submitBattleDecision` call's arguments at the
// module boundary (decisionBenchHooks.mjs wraps the export at load time), then replays the recorded calls N times and prints ms per pass and a digest of the results.
//
//   node --experimental-strip-types --no-warnings tools/perf/decisionBench.mjs [--seeds 1,2,3] [--scene on|off] [--policy winning-swap] [--battles 2]
//        [--max-frames 30000] [--warm 5] [--reps 30] [--game WORKSPACE]
//
// --game WORKSPACE benches another tree's src/ (a before / after pair: same seeds, same digest means the same results; compare the ms). The digest covers the
// recorded calls' results in order (thrown errors by message), so it is the exactness check of a speed-only change. Output: one `recorded` line, one `replay` line.
import { createHash } from "node:crypto";
import { register } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i < 0 ? dflt : args[i + 1]; };
const seeds = opt("--seeds", "1,2,3").split(",").map(Number);
const scene = opt("--scene", "on");
const policy = opt("--policy", "winning-swap");
const battlesWanted = Number(opt("--battles", "2"));
const maxFrames = Number(opt("--max-frames", "30000"));
const warm = Number(opt("--warm", "5"));
const reps = Number(opt("--reps", "30"));
const GAME = path.resolve(opt("--game", path.resolve(here, "../..")));

register(pathToFileURL(path.join(here, "decisionBenchHooks.mjs")).href);
globalThis.__DECISION_REC__ = [];
await import(pathToFileURL(`${GAME}/src/engine/monPicPixelsInstall.ts`).href);
const { FactorySession } = await import(pathToFileURL(`${GAME}/src/factorySession.ts`).href);
const { RandomPlayer, Rng, ActionLog } = await import(pathToFileURL(`${GAME}/tools/soak/randomRoundSoakDriver.ts`).href);

const mix = (x) => { x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; return (x ^ (x >>> 16)) >>> 0; };
const rec = globalThis.__DECISION_REC__;
let frames = 0, battlesEnded = 0;
for (const seed of seeds) {
  const session = new FactorySession({ battleScene: scene, gameplaySeed: mix(seed * 2 + 1), presentationSeed: mix(seed * 2 + 2), start: "draft", challengeRequest: "hold" });
  const player = new RandomPlayer(new Rng(seed), new ActionLog(false), policy);
  let ended = 0, wasPostwin = false;
  for (let f = 0; f < maxFrames && ended < battlesWanted; f += 1) {
    session.tick(player.decide(session.state));
    frames += 1;
    const st = session.state;
    const postwin = st.postwin !== null || st.factoryTerminal !== null;
    if (postwin && !wasPostwin) ended += 1;
    wasPostwin = postwin;
  }
  battlesEnded += ended;
}
globalThis.__DECISION_REC__ = null;

const kinds = {};
for (const [state, submission] of rec) { const k = `${state.boundary?.request?.kind}/${submission?.decision?.kind}`; kinds[k] = (kinds[k] ?? 0) + 1; }
const { submitBattleDecision } = await import(`${pathToFileURL(`${GAME}/src/engine/battleDecisionBoundary.ts`).href}?real`);
let ok = 0, thrown = 0;
const run = (i) => {
  const [state, submission, reducer] = rec[i];
  try { const r = submitBattleDecision(state, submission, reducer); ok += 1; return r; } catch (e) { thrown += 1; return { error: String(e?.message) }; }
};
const digest = createHash("sha256");
for (let i = 0; i < rec.length; i += 1) digest.update(JSON.stringify(run(i)));
const [firstOk, firstThrown] = [ok, thrown];
console.log(`recorded ${rec.length} calls from ${seeds.length} seeds (${frames} frames, ${battlesEnded} battles; ${scene}, ${policy}): ${JSON.stringify(kinds)}`);
if (rec.length === 0) throw new Error("decisionBench: no submitBattleDecision call was recorded (is the hook loaded? did the games reach a battle?)");
for (let w = 0; w < warm; w += 1) for (let i = 0; i < rec.length; i += 1) run(i);
const times = [];
for (let r = 0; r < reps; r += 1) { const t0 = performance.now(); for (let i = 0; i < rec.length; i += 1) run(i); times.push(performance.now() - t0); }
times.sort((a, b) => a - b);
const median = times[times.length >> 1];
console.log(`replay x${reps} (after ${warm} warm passes): min ${times[0].toFixed(1)} median ${median.toFixed(1)} ms per pass of ${rec.length} calls (${(median / rec.length).toFixed(3)} ms per call); digest ${digest.digest("hex")} ok ${firstOk} thrown ${firstThrown}`);
