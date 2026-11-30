import { describe, expect, it } from "vitest";
import type { BattleMoveAnimationRequest } from "../src/engine/battleMoveAnimation.ts";
import type { BattleResolutionDisplayedField } from "../src/engine/battleResolutionPresentation.ts";
import { liveMoveUniversalRows } from "../src/engine/battleResolutionPresentationRender.ts";
import { liveSubstituteSwapApplies } from "../src/engine/liveSubstituteSwap.ts";

// sws1: a subbed attacker's primary-status body (Sing 47, Thunder Wave 86, Toxic 92, Lovely Kiss 142) holds the swap composite's tail 4 rows, not the hit
// bodies' 5: the status animation was +1 in labs jyx1-jynx-doll-player-on / sws1-jynx-thunderwave-player-on / sws1-jynx-sing-s2-player-on and in the T2W s2440 Lovely Kiss windows.
const mon = (species: number, battler: 0 | 1, doll: boolean) => ({
  species, name: "MON", side: battler === 0 ? "player" as const : "trainer" as const, battler, partyIndex: 0 as const, level: 50,
  hp: 100, maxHP: 100, gender: "male" as const, status: "none" as const, moveIds: [0, 0, 0, 0] as const,
  currentPP: [0, 0, 0, 0] as const, ppBonuses: 0, ...(doll ? { substituteDoll: true as const } : {}),
});
const field = (attacker: 0 | 1): BattleResolutionDisplayedField =>
  ({ player: mon(124, 0, attacker === 0), opponent: mon(80, 1, attacker === 1) }) as unknown as BattleResolutionDisplayedField;
const req = (moveId: number, attacker: 0 | 1): BattleMoveAnimationRequest =>
  ({ moveId, attacker, target: attacker === 0 ? 1 : 0, turn: 0, power: 0, damage: 0, friendship: 70, multihit: 0 }) as BattleMoveAnimationRequest;

describe("sws1 swap composite tail by the following command", () => {
  it.each([[47, 4], [86, 4], [92, 4], [142, 4], [94, 5], [85, 5], [58, 5], [109, 5], [213, 5]] as const)("move %i holds %i post rows on both sides", (id, post) => {
    for (const attacker of [0, 1] as const) {
      expect(liveSubstituteSwapApplies(req(id, attacker), field(attacker)), `move ${id} side ${attacker}`).toBe(true);
      expect(liveMoveUniversalRows(req(id, attacker), field(attacker))).toEqual({ pre: 0, post });
    }
  });
});
