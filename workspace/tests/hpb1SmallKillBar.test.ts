// hpb1 (ISSUES #219; ROM labs hpb1-{k,kd,kn,n}*, T2T s8651 d4): a small-drain kill's hp command has no 28-row floor, so the bar lasts exactly the ROM's MoveBattleBar steps + 1 rows (1 HP per frame at maxHP >= 48).
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import speciesTypes from "../src/data/gen/species-types.json" with { type: "json" };
import { createFactoryFullTurnBattleState, submitFactoryFullTurnDecision } from "../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { projectBattleResolutionCommands } from "../src/engine/battleResolutionPresentation.ts";
import { battleResolutionCommandDuration } from "../src/engine/battleResolutionPresentationRender.ts";
import { battleHealthBarAnimationFrames } from "../src/engine/healthboxAssembly.ts";

const SCRATCH = 10, DEFENSE_CURL = 111, MAX_HP = 201;
const battler = (level: number, moveId: number, speed: number, hp: number) => {
  const entry = speciesTypes.species[18]!;
  return { species: 19, moveId, moves: [moveId, moveId, moveId, moveId], ability: 0, item: 0, personality: 0, attack: 100, defense: 100, spAttack: 100,
    spDefense: 100, speed, hp, maxHp: MAX_HP, level, types: [entry.types[0], entry.types[1]] as const };
};

function killOf(foeHp: number) {
  const state = createFactoryFullTurnBattleState({ requestId: 1, rngSeed: 305419897, player: battler(50, SCRATCH, 120, MAX_HP), trainer: battler(50, DEFENSE_CURL, 40, foeHp) } as never);
  const before = state.rules.rulesContext;
  const submit = (s: any, requestId: number, side: "player" | "trainer", foe: 0 | 1) => {
    try { return submitFactoryFullTurnDecision(s, { requestId, side, decision: { kind: "use-move", moveSlot: 0, targetBattler: foe } as never }); } catch { return submitFactoryFullTurnDecision(s, { requestId, side, decision: { kind: "use-move", moveSlot: 0, targetBattler: 1 - foe } as never }); }
  };
  const a = submit(state, 1, "player", 1);
  const b = submit(a.state, 2, "trainer", 0);
  const make = (index: 0 | 1, moveId: number) => Object.freeze({ species: 19, name: "RATTATA", side: index === 0 ? "player" as const : "trainer" as const, battler: index, partyIndex: 0 as const,
    level: 50, hp: before.battlers[index].hp, maxHP: MAX_HP, gender: "male", status: "none" as const, moveIds: [moveId, moveId, moveId, moveId], currentPP: [10, 10, 10, 10] as const, ppBonuses: 0 });
  const field = Object.freeze({ player: make(0, SCRATCH), opponent: make(1, DEFENSE_CURL) }) as never;
  const commands = projectBattleResolutionCommands(b.events as never, before, b.state.rules.rulesContext, field, null, { className: "BIRD KEEPER", name: "DESTIN", speechLose: ["a", "b"], speechWin: ["c", "d"] }) as readonly any[];
  return { commands, field };
}

describe("hpb1: small-drain kill bar length", () => {
  for (const foeHp of [1, 4, 8, 16]) {
    it(`a ${foeHp}-HP kill drains ${foeHp} bar frames + 1 row, no 28-row floor`, () => {
      const { commands, field } = killOf(foeHp);
      const hp = commands.find((c) => c.type === "hp" && c.battler === 1 && c.to === 0);
      expect(hp).toBeDefined();
      expect(hp.from).toBe(foeHp);
      expect(hp.timing.minimumFrames).toBe(0);
      const bar = battleHealthBarAnimationFrames({ maxHp: MAX_HP, from: hp.from, to: 0 });
      expect(bar).toBe(foeHp);
      expect(battleResolutionCommandDuration(hp, field)).toBe(bar + 1 + (hp.timing.tailFrames ?? 0));
    });
  }
});
