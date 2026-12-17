import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// rqa5: Scene-ON ROM receipts (3 legal mons per side, two fresh probes agree). `declinedPx` is the old decline (scene-off static fallback);
// `liftedPx` the same ROM frames with only the old gate removed (the residual the rqa5 model change removes).
interface Receipt extends Fixture {
  romFrameSha256: string[];
  evidenceSha256: string;
  secondFreshEvidenceSha256: string;
  acceptance: { status: string; framebufferMatching: number };
  rqa5ResidualBeforeFix?: { declinedFallback: { px: number }; gateLiftedOnly: { px: number } };
}

const CASES = [
  { file: "rqa5-extrasensory-player-nuzleaf-opponent-onix.json", move: "EXTRASENSORY", attacker: "NUZLEAF", target: "ONIX", attackerSide: "player", window: 161, declinedPx: 3006011, liftedPx: 3693 },
];

for (const c of CASES) {
  const receipt = JSON.parse(readFileSync(`tools/compare/fixtures/${c.file}`, "utf8")) as Receipt;
  describe(`${c.move} ${c.attacker} vs ${c.target} (rqa5 Scene-ON ROM receipt ${c.file})`, () => {
    it("pins the recorded receipt", () => {
      expect(receipt.attacker).toMatchObject({ species: c.attacker, geometry: { side: c.attackerSide } });
      expect(receipt.target).toMatchObject({ species: c.target });
      expect(receipt.move).toBe(c.move);
      expect(receipt.secondFreshEvidenceSha256).toBe(receipt.evidenceSha256);
      expect(receipt.romFrameSha256).toHaveLength(c.window);
      expect(receipt.acceptance).toEqual({ status: "exact", framebufferMatching: c.window });
      if (c.declinedPx !== undefined) {
        expect(receipt.rqa5ResidualBeforeFix?.declinedFallback.px).toBe(c.declinedPx);
        expect(receipt.rqa5ResidualBeforeFix?.gateLiftedOnly.px).toBe(c.liftedPx);
      }
    });

    it(`renders ages 0..${c.window - 1} with 0 px difference from the recorded ROM frames`, () => {
      const mismatched: number[] = [];
      for (let age = 0; age < c.window; age++) {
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
