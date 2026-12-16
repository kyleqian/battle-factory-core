import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { aerialAceAnimationAtAge } from "../../src/animation/aerialAce.ts";
import { quickAttackAnimationAtAge } from "../../src/animation/quickAttack.ts";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// rqa1 (ISSUES #194): an opponent attacker resting at a non-zero front-idle x2 (RATTATA, ONIX: +1) loses that rest when
// AnimTask_TranslateMonEllipticalRespectSide writes x2 / y2 absolutely (battle_anim_mon_movement.c:442-445). Quick Attack
// and Aerial Ace both run it on the attacker; the live render kept the +1 (RATTATA Quick Attack: 25 / 33 frames, 14,739 px).
interface Receipt extends Fixture {
  romFrameSha256: string[];
  evidenceSha256: string;
  secondFreshEvidenceSha256: string;
  rqa1ResidualBeforeFix: { px: number };
  acceptance: { status: string; framebufferMatching: number };
}

const CASES = [
  { species: "RATTATA", move: "QUICK_ATTACK", frames: 33, path: "tools/compare/fixtures/quick-attack-opponent-rattata-player-onix.json" },
  { species: "ONIX", move: "QUICK_ATTACK", frames: 33, path: "tools/compare/fixtures/quick-attack-opponent-onix-player-onix.json" },
  { species: "RATTATA", move: "AERIAL_ACE", frames: 50, path: "tools/compare/fixtures/aerial-ace-opponent-rattata-player-onix.json" },
  { species: "ONIX", move: "AERIAL_ACE", frames: 50, path: "tools/compare/fixtures/aerial-ace-opponent-onix-player-onix.json" },
];

for (const c of CASES) {
  const receipt = JSON.parse(readFileSync(c.path, "utf8")) as Receipt;
  describe(`opponent ${c.species} ${c.move} vs player ONIX (Scene-ON ROM receipt)`, () => {
    it("pins the recorded receipt", () => {
      expect(receipt.attacker.species).toBe(c.species);
      expect(receipt.attacker.geometry.side).toBe("opponent");
      expect(receipt.move).toBe(c.move);
      expect(receipt.secondFreshEvidenceSha256).toBe(receipt.evidenceSha256);
      expect(receipt.acceptance).toEqual({ status: "exact", framebufferMatching: c.frames });
      expect(receipt.romFrameSha256).toHaveLength(c.frames);
      expect(receipt.rqa1ResidualBeforeFix.px).toBeGreaterThan(0);
    });

    it(`renders all ${c.frames} frames with 0 px difference from the recorded ROM frames`, () => {
      const mismatched: number[] = [];
      for (let age = 0; age < c.frames; age++) {
        const rgba = new Uint8Array(240 * 160 * 4);
        renderBattleResolutionLiveView(rgba, liveView(receipt, age));
        const rgb = Buffer.alloc(240 * 160 * 3);
        for (let p = 0; p < 240 * 160; p++) {
          rgb[p * 3] = rgba[p * 4]!;
          rgb[p * 3 + 1] = rgba[p * 4 + 1]!;
          rgb[p * 3 + 2] = rgba[p * 4 + 2]!;
        }
        if (createHash("sha256").update(rgb).digest("hex") !== receipt.romFrameSha256[age]) mismatched.push(age);
      }
      expect(mismatched).toEqual([]);
    });
  });
}

describe("ellipse task replaces the attacker's front-idle rest", () => {
  it("Quick Attack: the BG copy shows the reset from the first travel age", () => {
    expect(quickAttackAnimationAtAge(51, "opponent", 0).attackerRestReplaced).toBe(false);
    expect(quickAttackAnimationAtAge(52, "opponent", 0).attackerRestReplaced).toBe(true);
    expect(quickAttackAnimationAtAge(80, "opponent", 0).attackerRestReplaced).toBe(true);
  });
  it("Aerial Ace: the OBJ attacker shows the reset one age earlier (creation step)", () => {
    expect(aerialAceAnimationAtAge(49, "opponent").attackerRestReplaced).toBe(false);
    expect(aerialAceAnimationAtAge(50, "opponent").attackerRestReplaced).toBe(true);
  });
});
