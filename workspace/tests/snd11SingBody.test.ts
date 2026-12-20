import { describe, expect, it } from "vitest";
import { liveMoveAnimationDuration, liveSingBodyRows } from "../src/engine/liveMoveAnimation.ts";
import type { BattleMoveAnimationRequest } from "../src/engine/battleMoveAnimation.ts";
import type { BattleResolutionDisplayedField } from "../src/engine/battleResolutionPresentation.ts";

// snd11 (docs/snd2-sound-residual-ranking.md): the presented Sing body follows the note geometry (liveSingBodyRows), not a constant 248 / 245.
// ROM labs tools/battle-lab/snd11-*-s1.json (foe Sing, player Splash, Scene ON): SE_M_SING -> SE_M_SNORE (Status_Sleep) gap in script rows = the body.
const mon = (species: number, battler: 0 | 1) => ({
  species, name: "MON", side: battler === 0 ? "player" as const : "trainer" as const, battler, partyIndex: 0 as const, level: 50,
  hp: 100, maxHP: 100, gender: "male" as const, status: "none" as const, moveIds: [0, 0, 0, 0] as const,
  currentPP: [0, 0, 0, 0] as const, ppBonuses: 0, personality: 2349019075,
});
const foeSing = { moveId: 47, attacker: 1, target: 0, turn: 0, power: 0, damage: 0, friendship: 70, multihit: 0 } as BattleMoveAnimationRequest;
const pair = (foe: number, player: number) => ({ player: mon(player, 0), opponent: mon(foe, 1) }) as unknown as BattleResolutionDisplayedField;

describe("snd11: the foe's Sing body follows the note geometry", () => {
  // [lab, foe species, player species, ROM SE_M_SING -> SE_M_SNORE gap]
  const labs: [string, number, number, number][] = [
    ["ws Wigglytuff -> Snorlax", 40, 143, 241], ["wb Wigglytuff -> Wobbuffet", 40, 202, 237], ["wk Wigglytuff -> Shuckle", 40, 213, 241],
    ["js Jigglypuff -> Snorlax", 39, 143, 245], ["ls Lapras -> Snorlax", 131, 143, 244],
  ];
  it.each(labs)("%s: the presented rows are the ROM body - 1", (_name, foe, player, romGap) => {
    expect(liveSingBodyRows(foeSing, pair(foe, player))).toBe(romGap);
    expect(liveMoveAnimationDuration(foeSing, pair(foe, player))).toBe(romGap - 1);
  });
  it.each([["wm Wigglytuff -> Muk", 40, 89], ["wc Wigglytuff -> Charizard", 40, 6], ["wq Wigglytuff -> Masquerain", 40, 284]])(
    "%s (ROM gap 249, exact before): the constant 248 is kept", (_name, foe, player) => {
      expect(liveMoveAnimationDuration(foeSing, pair(foe, player))).toBe(248);
    });
});
