// Frame catcher, gameplay check (fcl1): the engine's battle state at each battle action menu, to set beside the ROM's
// `actionMenuStates` (rom/timeline.json: romRun.py records them as [frame, battle, gRngValue, gRandomTurnNumber, mon0, mon1], a mon being
// [species, HP, speed, stat stages, status1]). Replays the trace without drawing, so it takes a fraction of engineRun's time.
//
//   node --experimental-strip-types --no-warnings tools/frame-catcher/engineStates.mjs TRACE.json OUT.json [--game GAME_WORKSPACE]
//
// Writes OUT.json: [[frame, battleIndex, rng, randomTurnNumber, mon0, mon1, partyHp], ...] (partyHp: the HP of each side's party, in order).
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
});
const mon = (b) => [b.species, b.hp, b.speed, Array.from(b.statStages), b.status1];
const states = [];
const texts = []; // [frame, one resolution's battle text (each command's lines)] for the text compare
let episode = null;
let inAction = false;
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
    const m = menuOf(session.state);
    const now = m !== null && m.kind === "battle.action";
    if (now && !inAction) {
      const orch = session.state.factoryRoundBattleOrchestrator;
      const rc = orch.battle.rules.rulesContext;
      const party = (side) => (rc.party?.[side] ?? []).map((p) => p.hp);
      states.push([session.frame, orch.round.rules.battleIndex, orch.battle.rng.value >>> 0, rc.randomTurnNumber, mon(rc.battlers[0]), mon(rc.battlers[1]), [party("player"), party("opponent")]]);
    }
    inAction = now;
  }
}
if (episode !== null) texts.push(episode);
fs.writeFileSync(outPath, JSON.stringify(states));
fs.writeFileSync(outPath.replace(/\.json$/, "") + ".texts.json", JSON.stringify(texts));
console.log(`${states.length} action menus in ${session.frame} frames`);
