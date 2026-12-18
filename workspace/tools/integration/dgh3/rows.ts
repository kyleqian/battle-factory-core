// dgh3: production command rows of a one-turn foe-move-vs-player exchange (Scene ON), like tools/integration/chg161Anchors.ts.
//   node --experimental-strip-types --no-warnings tools/integration/dgh3/rows.ts PLAYER_SPECIES PLAYER_MOVE FOE_SPECIES FOE_MOVE
import "../../../src/engine/monPicPixelsInstall.ts";
import speciesTypes from "../../../src/data/gen/species-types.json" with { type: "json" };
import { createFactoryFullTurnBattleState, submitFactoryFullTurnDecision } from "../../../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { projectBattleResolutionCommands } from "../../../src/engine/battleResolutionPresentation.ts";
import { battleResolutionCommandDuration } from "../../../src/engine/battleResolutionPresentationRender.ts";

const [ps, pm, fs, fm] = process.argv.slice(2).map(Number) as [number, number, number, number];
const battler = (species: number, move: number, speed: number) => {
  const entry = speciesTypes.species[species - 1]!;
  return { species, moveId: move, moves: [move, move, move, move], ability: 0, item: 0, personality: 0, attack: 100, defense: 100, spAttack: 100, spDefense: 100, speed, hp: 160, maxHp: 160, types: [entry.types[0], entry.types[1]] as const };
};
const state = createFactoryFullTurnBattleState({ requestId: 1, rngSeed: 305419897, player: battler(ps, pm, 120), trainer: battler(fs, fm, 40) } as never);
const beforeRules = state.rules.rulesContext;
const a = submitFactoryFullTurnDecision(state, { requestId: 1, side: "player", decision: { kind: "use-move", moveSlot: 0, targetBattler: pm === 150 ? 0 : 1 } as never });
const b = submitFactoryFullTurnDecision(a.state, { requestId: 2, side: "trainer", decision: { kind: "use-move", moveSlot: 0, targetBattler: 0 } as never });
const make = (index: 0 | 1, species: number, name: string, move: number, rules: any) => Object.freeze({
  species, name, side: index === 0 ? "player" as const : "trainer" as const, battler: index, partyIndex: 0 as const, level: 50,
  hp: rules.battlers[index].hp, maxHP: rules.battlers[index].maxHp ?? rules.battlers[index].hp, gender: "male", status: "none" as const,
  moveIds: [move, move, move, move], currentPP: [10, 10, 10, 10] as const, ppBonuses: 0,
});
const field = Object.freeze({ player: make(0, ps, "PLAYER", pm, beforeRules), opponent: make(1, fs, "FOE", fm, beforeRules) }) as never;
const commands = projectBattleResolutionCommands(b.events as never, beforeRules, b.state.rules.rulesContext, field, null, null, 0, true, false);
let t = 0;
for (const command of commands) {
  const frames = battleResolutionCommandDuration(command, field);
  const c = command as any;
  console.log(t, command.type, frames, c.lines ? JSON.stringify(c.lines.join("|")) : c.animation?.moveId ?? "", c.leadFrames ? `lead ${c.leadFrames}` : "", c.timing ? JSON.stringify(c.timing) : "");
  t += frames;
}
