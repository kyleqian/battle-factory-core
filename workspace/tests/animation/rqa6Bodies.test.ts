import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// rqa6 (ISSUES #194 remainder): opponent-ONIX attacker bodies that rendered wrong after rqa3. Each receipt is a Scene-ON ROM window
// (two fresh probes agree); the render must match every recorded frame sha256.
interface Receipt extends Fixture {
  romFrameSha256: string[];
  evidenceSha256: string;
  secondFreshEvidenceSha256: string;
  rqa2ResidualBeforeFix: { framesDiff: string; px: number };
  acceptance: { status: string; framebufferMatching: number };
}

const DIR = "tools/compare/fixtures/";
const CASES = [
  { file: "rqa6-sonic-boom-opponent-onix-player-onix.json", species: "ONIX", side: "opponent", move: "SONIC_BOOM", frames: 52 },
  { file: "rqa6-cross-chop-opponent-onix-player-onix.json", species: "ONIX", side: "opponent", move: "CROSS_CHOP", frames: 88 },
  // #148: the opponent ONIX is the target; its x2 history must stay known after Return (friendship 255) and a Razor Wind charge/strike pair.
  { file: "rqa6-return-body2-player-dragonair-opponent-onix.json", species: "DRAGONAIR", side: "player", move: "RETURN", frames: 282 },
  { file: "rqa6-razor-wind-body3-player-nuzleaf-opponent-onix.json", species: "NUZLEAF", side: "player", move: "RAZOR_WIND", frames: 46 },
];

for (const c of CASES) {
  const receipt = JSON.parse(readFileSync(DIR + c.file, "utf8")) as Receipt;
  describe(`${c.side} ${c.species} ${c.move} (rqa6 Scene-ON ROM receipt ${c.file})`, () => {
    it("pins the recorded receipt", () => {
      expect(receipt.attacker.species).toBe(c.species);
      expect(receipt.attacker.geometry.side).toBe(c.side);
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
