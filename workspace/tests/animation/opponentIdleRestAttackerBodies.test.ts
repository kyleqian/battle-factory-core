import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveBattlerX2MoveRoleClass } from "../../src/engine/liveBattlerX2History.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// rqa2 (ISSUES #194 / #152): an opponent attacker resting at a non-zero front-idle x2 (RATTATA, ONIX: +1) keeps that rest until a
// body writes x2 absolutely. Each receipt below is a Scene-ON ROM window (two fresh probes agree) that rendered wrong before its fix.
interface Receipt extends Fixture {
  romFrameSha256: string[];
  evidenceSha256: string;
  secondFreshEvidenceSha256: string;
  rqa2ResidualBeforeFix: { framesDiff: string; px: number };
  acceptance: { status: string; framebufferMatching: number };
}

const DIR = "tools/compare/fixtures/";
const CASES = [
  { file: "rqa2-quick-attack-body2-opponent-rattata-player-onix.json", species: "RATTATA", move: "QUICK_ATTACK", frames: 33 },
  { file: "rqa2-aerial-ace-body2-opponent-rattata-player-onix.json", species: "RATTATA", move: "AERIAL_ACE", frames: 50 },
  { file: "rqa2-swagger-after-quick-attack-opponent-rattata-player-onix.json", species: "RATTATA", move: "SWAGGER", frames: 161 },
  { file: "rqa2-dragon-rage-opponent-rattata-player-onix.json", species: "RATTATA", move: "DRAGON_RAGE", frames: 150 },
  { file: "rqa2-swift-opponent-onix-player-onix.json", species: "ONIX", move: "SWIFT", frames: 80 },
  { file: "rqa2-tail-glow-opponent-onix-player-onix.json", species: "ONIX", move: "TAIL_GLOW", frames: 203 },
  { file: "rqa2-aurora-beam-opponent-onix-player-onix.json", species: "ONIX", move: "AURORA_BEAM", frames: 216 },
  { file: "rqa2-tri-attack-opponent-onix-player-onix.json", species: "ONIX", move: "TRI_ATTACK", frames: 284 },
  { file: "rqa2-reflect-opponent-onix-player-onix.json", species: "ONIX", move: "REFLECT", frames: 79 },
  { file: "rqa2-magical-leaf-opponent-onix-player-onix.json", species: "ONIX", move: "MAGICAL_LEAF", frames: 182 },
  { file: "rqa2-leech-seed-opponent-onix-player-onix.json", species: "ONIX", move: "LEECH_SEED", frames: 141 },
  { file: "rqa2-crabhammer-opponent-onix-player-onix.json", species: "ONIX", move: "CRABHAMMER", frames: 105 },
  { file: "rqa2-dragon-breath-opponent-onix-player-murkrow.json", species: "ONIX", move: "DRAGON_BREATH", frames: 87 },
  { file: "rqa2-dragon-breath-opponent-rattata-player-murkrow.json", species: "RATTATA", move: "DRAGON_BREATH", frames: 87 },
  { file: "rqa2-body-slam-opponent-onix-player-onix.json", species: "ONIX", move: "BODY_SLAM", frames: 107 },
  { file: "rqa2-brick-break-opponent-onix-player-onix.json", species: "ONIX", move: "BRICK_BREAK", frames: 151 },
  { file: "rqa2-double-edge-opponent-onix-player-onix.json", species: "ONIX", move: "DOUBLE_EDGE", frames: 141 },
  { file: "rqa2-attract-opponent-onix-player-onix.json", species: "ONIX", move: "ATTRACT", frames: 435 },
  { file: "rqa2-bind-opponent-onix-player-murkrow.json", species: "ONIX", move: "BIND", frames: 3 },
];

for (const c of CASES) {
  const receipt = JSON.parse(readFileSync(DIR + c.file, "utf8")) as Receipt;
  describe(`opponent ${c.species} ${c.move} (rqa2 Scene-ON ROM receipt ${c.file})`, () => {
    it("pins the recorded receipt", () => {
      expect(receipt.attacker.species).toBe(c.species);
      expect(receipt.attacker.geometry.side).toBe("opponent");
      expect(receipt.move).toBe(c.move);
      expect(receipt.secondFreshEvidenceSha256).toBe(receipt.evidenceSha256);
      expect(receipt.acceptance).toEqual({ status: "exact", framebufferMatching: c.frames });
      expect(receipt.romFrameSha256).toHaveLength(c.frames);
      expect(receipt.rqa2ResidualBeforeFix.px).toBeGreaterThan(0);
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

describe("ellipse bodies zero the attacker's x2 (history table)", () => {
  it("Quick Attack 98 and Aerial Ace 332 end the attacker at 0 (ROM RATTATA 1 -> 0, the next body starts at 0)", () => {
    expect(liveBattlerX2MoveRoleClass(98, "attacker")).toBe("zeroed");
    expect(liveBattlerX2MoveRoleClass(332, "attacker")).toBe("zeroed");
  });
  it("relative-only attacker moves keep the rest (Hyper Fang 158, Swagger 207, Dragon Breath 225, Pursuit 228)", () => {
    for (const id of [158, 207, 225, 228]) expect(liveBattlerX2MoveRoleClass(id, "attacker")).toBe("keep");
  });
});
