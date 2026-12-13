/**
 * esp1: which src modules does the DRAFT execute, and which only the battle side? The code twin of deferredReadProbe.mjs (that one: generated JSON).
 * V8 precise coverage (node:inspector, call counts, counters reset at every take) around a seeded FactorySession play: phases
 *   import     loading src/factorySession.ts, core.ts, ... (module scope)
 *   construct  new FactorySession(...) (the lib builds it at mount)
 *   draft      tick + render every frame while the state has no battle-side stage field (src/engine/battleDataNeeds.ts is the lib's gate)
 *   battle     everything after that, up to the 3rd battle's start
 * Per module and phase: the number of functions called at least once (the module-scope function itself is excluded), first by phase.
 *   node --experimental-strip-types tools/perf/deferredCodeProbe.mjs [--scenes on,off] [--seeds 1,2,3] [--policies winning-swap,full] [--battle-seeds 1] [--battle-frames 20000] --out FILE
 * A module with zero `draft` + `construct` functions in every run never runs a line of code in the draft (only its module scope at import, if loaded).
 */
import { register } from "node:module";
import { Session } from "node:inspector";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const scenes = flag("scenes", "on,off").split(",");
const seeds = flag("seeds", "1,2,3").split(",").map(Number);
const policies = flag("policies", "winning-swap,full").split(","); // "full" also peeks at the draft's SUMMARY screens
const battleSeeds = flag("battle-seeds", "1").split(",").map(Number); // these seeds play on into battles (first policy only); the rest stop when the draft ends
const battleFrames = Number(flag("battle-frames", "20000"));
const out = flag("out", null);

register("./probeHooks.mjs", import.meta.url); // src JSON behind a Proxy (node needs the import attribute); with no probe object it records nothing

const session = new Session();
session.connect();
const post = (method, params) => new Promise((resolve, reject) => session.post(method, params, (error, result) => (error ? reject(error) : resolve(result))));
await post("Profiler.enable");
await post("Profiler.startPreciseCoverage", { callCount: true, detailed: true });

/** file -> phase -> Set(function key "name@start") called in that phase (union over runs); also each file's function total. */
const called = new Map();
const totals = new Map();
async function take(phase, runKey) {
  const { result } = await post("Profiler.takePreciseCoverage");
  const perFile = new Map(); // this take only: file -> functions called (esp2: per-run SUMMARY-view evidence)
  for (const script of result) {
    if (!script.url.startsWith("file://") || !script.url.includes("/src/") || script.url.endsWith(".json") || script.url.includes("?")) continue;
    const file = fileURLToPath(script.url).replace(/^.*\/src\//, "src/");
    let length = 0;
    for (const fn of script.functions) for (const r of fn.ranges) length = Math.max(length, r.endOffset);
    const phases = called.get(file) ?? new Map();
    called.set(file, phases);
    const set = phases.get(phase) ?? new Set();
    phases.set(phase, set);
    let n = 0;
    for (const fn of script.functions) {
      const r = fn.ranges[0];
      if (r.startOffset === 0 && r.endOffset === length) continue; // the module-scope function
      n += 1;
      if (r.count > 0) {
        set.add(`${fn.functionName || "(anon)"}@${r.startOffset}`);
        perFile.set(file, (perFile.get(file) ?? 0) + 1);
      }
    }
    totals.set(file, Math.max(totals.get(file) ?? 0, n));
  }
  return perFile;
}

const { FactorySession } = await import("../../src/factorySession.ts");
const { render } = await import("../../src/engine/core.ts");
const { battleDataNeeded } = await import("../../src/engine/battleDataNeeds.ts");
const { ActionLog, RandomPlayer, Rng } = await import("../soak/randomRoundSoakDriver.ts");
await take("import");
// Everything the soak driver itself pulled in is test-harness code, not the lib's: record the phase, but only the lib-reachable files matter (the graph filter does that).

const runs = [];
for (const scene of scenes) {
 for (const policy of policies) {
  for (const seed of seeds) {
    const s = new FactorySession({ battleScene: scene, gameplaySeed: 0x1234abcd + seed, presentationSeed: seed, challengeRequest: "continue" });
    await take("construct");
    const player = new RandomPlayer(new Rng(seed), new ActionLog(false), policy);
    if (policy === "full") player.summaryExplore = true;
    const goOn = policy === policies[0] && battleSeeds.includes(seed);
    let phase = "draft";
    let summaryFns = 0;
    let draftFrames = 0;
    let battles = 0;
    let lastRound = null;
    let i = 0;
    for (; i < (goOn ? battleFrames : 100000); i += 1) {
      const state = s.state;
      if (phase === "draft" && battleDataNeeded(state)) {
        const drafted = await take("draft");
        summaryFns = (drafted.get("src/engine/summaryInfoPage.ts") ?? 0) + (drafted.get("src/engine/summaryFrontAnimation.ts") ?? 0);
        phase = "battle";
        if (!goOn) break;
      }
      if (phase === "draft") draftFrames += 1;
      const wanted = player.decide(state);
      s.tick(new Set(wanted), 0);
      if (phase === "draft" || i % 3 === 0) render(s.state);
      const id = s.state.factoryRoundBattleOrchestrator?.config?.id ?? null;
      if (id !== null && id !== lastRound) battles += 1;
      lastRound = id;
      if (battles >= 3 && s.state.factoryRoundBattleOrchestrator?.round.rules.battleIndex >= 2) break;
    }
    const last = await take(phase === "draft" ? "draft" : "battle");
    if (phase === "draft") summaryFns = (last.get("src/engine/summaryInfoPage.ts") ?? 0) + (last.get("src/engine/summaryFrontAnimation.ts") ?? 0);
    runs.push({ scene, policy, seed, frames: i, draftFrames, battles, summaryFns });
    console.log(`scene ${scene} ${policy} seed ${seed}: ${i} frames, draft ${draftFrames} frames, battles ${battles}, SUMMARY-screen functions called in the draft ${summaryFns}`);
  }
 }
}

const rows = [];
for (const [file, phases] of called) {
  const row = { file, functions: totals.get(file) ?? 0, bytes: statSync(file.replace(/^/, "")).size };
  for (const p of ["import", "construct", "draft", "battle"]) row[p] = (phases.get(p) ?? new Set()).size;
  row.draftNames = [...(phases.get("draft") ?? [])].map((k) => k.split("@")[0]).slice(0, 12);
  row.constructNames = [...(phases.get("construct") ?? [])].map((k) => k.split("@")[0]).slice(0, 12);
  rows.push(row);
}
rows.sort((a, b) => a.file.localeCompare(b.file));
const inDraft = rows.filter((r) => r.draft + r.construct > 0);
console.log(`${rows.length} src modules loaded; ${inDraft.length} call a function in construct/draft; ${rows.filter((r) => r.draft + r.construct === 0 && r.battle > 0).length} only in battle; ${rows.filter((r) => r.draft + r.construct + r.battle === 0).length} never beyond module scope`);
if (out) writeFileSync(out, JSON.stringify({ scenes, seeds, policies, runs, rows }, null, 1));
