// Frame catcher, gameplay check (fcl1, widened in fcl2): the engine's battle state at each battle action menu, to set beside the ROM's
// `actionMenuStates` (rom/timeline.json, romRun.py battle_state()). Replays the trace without drawing, so it takes a fraction of
// engineRun's time.
//
//   node --experimental-strip-types --no-warnings tools/frame-catcher/engineStates.mjs TRACE.json OUT.json [--game GAME_WORKSPACE]
//
// Writes OUT.json: one object per menu {frame, battle, rng, turnNumber, battlers: [two active battlers], party: {player: [...], opponent: [...]}}.
// A battler is {species, hp, speed, stages, status1, moves, pp, item}; a party member {personality, species, hp, maxHP, status1, item, moves, pp,
// level, readable} (the shape of mons.py read_mon). `rng` is the battle RNG on the frame the menu appears: the frame the engine's action
// selection starts (the engine draws nothing between), which the ROM's turnStart.rng is read on.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i < 0 ? dflt : args[i + 1]; };
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const [tracePath, outPath] = positional;
if (!tracePath || !outPath) { console.error("usage: engineStates.mjs TRACE.json OUT.json [--game GAME_WORKSPACE]"); process.exit(2); }
const GAME = path.resolve(opt("--game", path.resolve(here, "../..")));
globalThis.__POKEBENCH_PLAYER_NAME__ = process.env.POKEBENCH_HARNESS_PLAYER_NAME ?? "MEMORY";
const { FactorySession } = await import(`${GAME}/src/factorySession.ts`);
const { menuOf } = await import(path.join(here, "engineMenus.mjs"));

const trace = JSON.parse(fs.readFileSync(tracePath, "utf8"));
const c = trace.challenge;
const session = new FactorySession({
  battleScene: c.battleScene, gameplaySeed: c.gameplaySeed, presentationSeed: c.presentationSeed,
  start: c.start, frontier: c.frontier, challengeRequest: "hold",
  // fcs6: the same options as engineRun.mjs (a start-streak / Open Level trace replayed as a fresh Level 50 challenge differed at every menu)
  ...(c.level === "open" ? { level: "open" } : {}),
  ...(c.startStreak ? { startStreak: c.startStreak } : {}),
  ...(c.openLevel !== undefined ? { openLevel: c.openLevel } : {}),
  // btn2: absent = NORMAL (a live player's trace); makeTrace.mjs writes "lEqualsA" when it made L presses or a long move-menu hold. The ROM run sets the save byte to match.
  ...(c.buttonMode !== undefined ? { buttonMode: c.buttonMode } : {}),
});
const battler = (b) => ({ species: b.species, hp: b.hp, speed: b.speed, stages: Array.from(b.statStages), status1: b.status1,
  moves: Array.from(b.moves), pp: Array.from(b.pp), item: b.item });
const member = (p) => ({ personality: p.personality >>> 0, species: p.species, hp: p.hp, maxHP: p.maxHP, status1: p.status1 >>> 0, item: p.item,
  moves: Array.from(p.moves), pp: Array.from(p.pp), level: p.level, readable: true });
const states = [];
const texts = []; // [frame, one resolution's battle text (each command's lines)] for the text compare
let episode = null;
let inAction = false;
// Rounds (fcr2): each round's orchestrator brings its own initialRentalGeneration; a battle is keyed round * 7 + battleIndex, as the ROM side's
// (romRun.py counts rounds by curChallengeBattleNum going back to 0). fcs1: unkeyed, every round-2 menu differed only in `battle`.
let lastGeneration = null; let round = -1;
for (const seg of trace.segments) {
  const held = new Set(seg.buttons);
  for (let i = 0; i < seg.frames; i += 1) {
    session.tick(held);
    const res = session.state.factoryRoundBattleOrchestrator?.battleResolutionPresentation ?? null;
    if (res) {
      const cmds = [];
      for (const sg of res.segments ?? []) for (const cmd of sg.commands ?? []) if (cmd.lines) cmds.push(cmd.lines.join(" "));
      if (episode === null) episode = [session.frame, cmds]; else episode[1] = cmds;
    } else if (episode !== null) { texts.push(episode); episode = null; }
    const gen = session.state.factoryRoundBattleOrchestrator?.initialRentalGeneration;
    if (gen && gen !== lastGeneration) { lastGeneration = gen; round += 1; }
    const m = menuOf(session.state);
    const now = m !== null && m.kind === "battle.action";
    if (now && !inAction) {
      const orch = session.state.factoryRoundBattleOrchestrator;
      const rc = orch.battle.rules.rulesContext;
      const party = (side) => (rc.party?.[side] ?? []).filter((p) => p.species).map(member);
      states.push({ frame: session.frame, battle: Math.max(0, round) * 7 + orch.round.rules.battleIndex, rng: orch.battle.rng.value >>> 0, turnNumber: rc.randomTurnNumber,
        battlers: [battler(rc.battlers[0]), battler(rc.battlers[1])], party: { player: party("player"), opponent: party("opponent") } });
    }
    inAction = now;
  }
}
if (episode !== null) texts.push(episode);
fs.writeFileSync(outPath, JSON.stringify(states));
fs.writeFileSync(outPath.replace(/\.json$/, "") + ".texts.json", JSON.stringify(texts));
console.log(`${states.length} action menus in ${session.frame} frames`);
