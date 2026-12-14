/**
 * ldt1: which generated JSON files does a play-through read, and WHEN? Loads src/ with every `src/**\/*.json` behind a recording Proxy
 * (probeHooks.mjs), imports the engine, then plays the soak's `winning-swap` policy through the draft and the first battles, rendering every
 * 3rd frame. For each file it reports: read while the modules were imported (module scope), or the first frame / stage / tick-or-render that read it.
 * A file nobody read at import and first read inside a battle can sit behind a lazy load that must arrive before the draft ends.
 *   node --experimental-strip-types tools/perf/deferredReadProbe.mjs [--scene on|off] [--frames 60000] [--seed 1] [--out FILE]
 */
import { register } from "node:module";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const scene = flag("scene", "on");
const maxFrames = Number(flag("frames", "60000"));
const seed = Number(flag("seed", "1"));
const policy = flag("policy", "winning-swap");
const out = flag("out", null);
const start = flag("start", undefined);
const allImportReaders = args.includes("--import-readers");

const probe = {
  phase: "import",
  frame: 0,
  where: "import",
  stage: "",
  key: "import",
  /** file -> (where:stage -> first read there). */
  reads: new Map(),
  mark(where, stage) {
    this.where = where;
    this.stage = stage;
    this.key = `${where}:${stage}`;
  },
  read(name) {
    let uses = this.reads.get(name);
    if (uses === undefined) this.reads.set(name, (uses = new Map()));
    if (uses.has(this.key) && !allImportReaders) return;
    const stack = new Error().stack.split("\n").filter((line) => line.includes("/src/") && !/\.json:\d+:\d+\)?$/.test(line.trim())).slice(0, Number(flag("depth", "3"))).map((line) => line.trim().replace(/^at /, "").replace(/\(?file:\/\/.*\/src\//, "src/"));
    // ldt2 --import-readers: one entry per reading MODULE while the modules are imported (the default keeps only the first reader per stage).
    const key = allImportReaders && this.phase === "import" ? `${this.key}:${(stack[0] ?? "").replace(/:\d+:\d+\)?$/, "")}` : this.key;
    if (uses.has(key)) return;
    uses.set(key, { phase: this.phase, frame: this.frame, where: this.where, stage: this.stage, stack });
  },
};
globalThis.__LDT1_PROBE__ = probe;
register("./probeHooks.mjs", import.meta.url);

const { FactorySession } = await import("../../src/factorySession.ts");
const { render } = await import("../../src/engine/core.ts");
const { ActionLog, RandomPlayer, Rng } = await import("../soak/randomRoundSoakDriver.ts");
probe.phase = "run";
probe.mark("run", "");

const STAGE_FIELDS = ["prebattleEntry", "prebattleRoom", "battleRoom", "battleScene", "postwin", "battleSetup", "roundController", "stagedBattleTurn", "sceneOnPresentation", "factorySwap", "swapReturn", "factoryTerminal", "factoryRoundBattleOrchestrator", "lobbyFreeRoam", "lobbyAttendant", "lobbyNpcs"];
const stageOf = (state) => STAGE_FIELDS.filter((key) => state[key] !== null && state[key] !== undefined).join("+") || "draft";

const session = new FactorySession({ battleScene: scene, gameplaySeed: 0x1234abcd + seed, presentationSeed: seed, challengeRequest: "continue", ...(start ? { start } : {}) });
const player = new RandomPlayer(new Rng(seed), new ActionLog(false), policy);
const stages = [];
let battles = 0;
let lastRound = null;
for (let i = 0; i < maxFrames; i += 1) {
  const state = session.state;
  const stage = stageOf(state);
  if (stages.length === 0 || stages[stages.length - 1].stage !== stage) stages.push({ stage, frame: state.frame });
  probe.frame = state.frame;
  const wanted = player.decide(state);
  probe.mark("tick", stage);
  session.tick(new Set(wanted), 0);
  if (i % 3 === 0) {
    probe.frame = session.state.frame;
    probe.mark("render", stageOf(session.state));
    render(session.state);
  }
  const id = session.state.factoryRoundBattleOrchestrator?.config?.id ?? null;
  if (id !== null && id !== lastRound) battles += 1;
  lastRound = id;
  if (battles >= 3 && session.state.factoryRoundBattleOrchestrator?.round.rules.battleIndex >= 2) break;
}
// One row per file: its first read (the old shape) plus `uses`, every distinct (where:stage) it was read in.
const rows = [...probe.reads.entries()].map(([name, uses]) => {
  const list = [...uses.values()];
  const imported = list.find((use) => use.phase === "import");
  return { name, ...(imported ?? list[0]), uses: list.map((use) => ({ phase: use.phase, where: use.where, stage: use.stage, frame: use.frame, stack: use.stack })) };
});
rows.sort((a, b) => (a.phase === "import" ? -1 : 0) - (b.phase === "import" ? -1 : 0) || a.frame - b.frame);
const draftEnd = stages.find((s) => s.stage !== "draft" && s.stage !== "");
console.log(`scene ${scene} start ${start ?? "default"} seed ${seed} policy ${policy}: ${session.state.frame} frames, rounds built ${battles}, first non-draft stage "${draftEnd?.stage}" at frame ${draftEnd?.frame}; ${rows.length} json files read`);
for (const r of rows) console.log(`${r.phase === "import" ? "IMPORT" : "      "} ${String(r.frame).padStart(6)} ${r.where.padEnd(6)} ${r.name.padEnd(62)} ${r.phase === "import" ? "" : r.stage}${r.phase === "import" ? `   <- ${r.stack[0] ?? ""}` : ""}`);
if (out) writeFileSync(out, JSON.stringify({ scene, seed, frames: session.state.frame, stages, rows }, null, 1));
