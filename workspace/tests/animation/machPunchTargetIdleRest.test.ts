import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// lsc1b: Mach Punch (183) against an opponent that rests at front-idle x2 = +1 (ONIX, RATTATA) is live. The target keeps the rest until
// AnimTask_ShakeMon sets x2 / y2 absolutely at age 58 (the age-60 residual of species audit 9 was the rest held one age too long).
// Each receipt is a Scene-ON ROM window (player HITMONCHAN x4 Mach Punch vs Splash target, 3 legal mons per side, two fresh probes agree).
interface Receipt extends Fixture {
  romFrameSha256: string[];
  evidenceSha256: string;
  secondFreshEvidenceSha256: string;
  acceptance: { status: string; framebufferMatching: number };
  lsc1bResidualBeforeFix: { declinedFallback: { px: number }; gateLiftedOnly: { px: number } };
}

const CASES = [
  // ages 92..107 of the RATTATA window are the lag "event" phase of the optional-lag-age timing policy (16 x 19,159 px, same with or
  // without the idle rest): out of scope here, exact through age 91.
  { file: "lsc1b-mach-punch-player-hitmonchan-opponent-onix.json", species: "ONIX", window: 111, exactAges: 111, gateLiftedOnlyPx: 866 },
  { file: "lsc1b-mach-punch-player-hitmonchan-opponent-rattata.json", species: "RATTATA", window: 110, exactAges: 92, gateLiftedOnlyPx: 306683 },
];

for (const c of CASES) {
  const receipt = JSON.parse(readFileSync(`tools/compare/fixtures/${c.file}`, "utf8")) as Receipt;
  describe(`Mach Punch vs opponent ${c.species} (lsc1b Scene-ON ROM receipt ${c.file})`, () => {
    it("pins the recorded receipt", () => {
      expect(receipt.attacker).toMatchObject({ species: "HITMONCHAN", geometry: { side: "player" } });
      expect(receipt.target).toMatchObject({ species: c.species, geometry: { side: "opponent" } });
      expect(receipt.move).toBe("MACH_PUNCH");
      expect(receipt.secondFreshEvidenceSha256).toBe(receipt.evidenceSha256);
      expect(receipt.acceptance.framebufferMatching).toBe(c.exactAges);
      expect(receipt.romFrameSha256).toHaveLength(c.window);
      expect(receipt.lsc1bResidualBeforeFix.declinedFallback.px).toBeGreaterThan(1_000_000);
      expect(receipt.lsc1bResidualBeforeFix.gateLiftedOnly.px).toBe(c.gateLiftedOnlyPx);
    });

    it(`renders ages 0..${c.exactAges - 1} with 0 px difference from the recorded ROM frames`, () => {
      const mismatched: number[] = [];
      for (let age = 0; age < c.exactAges; age++) {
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
