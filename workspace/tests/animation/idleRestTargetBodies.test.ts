import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// rqa4: player-attacker bodies against an opponent target that rests at front-idle x2 = +1 (ONIX, RATTATA) are live. The target keeps its rest until
// the body's first absolute x2 / y2 write (docs/qak247-clip-sweep.md rqa4). Each receipt is a Scene-ON ROM window (the player attacker x4 the move vs
// a Splash target, 3 legal mons per side, two fresh probes agree). `gateLiftedOnlyPx` is the residual of the same ROM frames with the old decline
// removed and nothing else changed; `declinedFallbackPx` the old decline (scene-off static fallback).
interface Receipt extends Fixture {
  romFrameSha256: string[];
  evidenceSha256: string;
  secondFreshEvidenceSha256: string;
  acceptance: { status: string; framebufferMatching: number };
  rqa4ResidualBeforeFix: { declinedFallback: { px: number }; gateLiftedOnly: { px: number } };
}

const CASES = [
  { file: "rqa4-revenge-player-hitmonlee-opponent-onix.json", move: "REVENGE", attacker: "HITMONLEE", species: "ONIX", window: 145, declinedPx: 228641, liftedPx: 99435 },
  { file: "rqa4-revenge-player-hitmonlee-opponent-rattata.json", move: "REVENGE", attacker: "HITMONLEE", species: "RATTATA", window: 145, declinedPx: 144677, liftedPx: 37733 },
  { file: "rqa4-extrasensory-player-nuzleaf-opponent-rattata.json", move: "EXTRASENSORY", attacker: "NUZLEAF", species: "RATTATA", window: 161, declinedPx: 3079241, liftedPx: 4920 },
  { file: "rqa4-shock-wave-player-pikachu-opponent-rattata.json", move: "SHOCK_WAVE", attacker: "PIKACHU", species: "RATTATA", window: 267, declinedPx: 3858585, liftedPx: 26670 },
  { file: "rqa4-superpower-player-machamp-opponent-onix.json", move: "SUPERPOWER", attacker: "MACHAMP", species: "ONIX", window: 248, declinedPx: 1185030, liftedPx: 223777 },
  { file: "rqa4-superpower-player-machamp-opponent-rattata.json", move: "SUPERPOWER", attacker: "MACHAMP", species: "RATTATA", window: 248, declinedPx: 1014822, liftedPx: 84114 },
  { file: "rqa4-fury-cutter-player-scyther-opponent-onix.json", move: "FURY_CUTTER", attacker: "SCYTHER", species: "ONIX", window: 43, declinedPx: 31105, liftedPx: 16365 },
  { file: "rqa4-fury-cutter-player-scyther-opponent-rattata.json", move: "FURY_CUTTER", attacker: "SCYTHER", species: "RATTATA", window: 43, declinedPx: 12648, liftedPx: 6150 },
  { file: "rqa4-overheat-player-charizard-opponent-onix.json", move: "OVERHEAT", attacker: "CHARIZARD", species: "ONIX", window: 230, declinedPx: 3364740, liftedPx: 117724 },
  { file: "rqa4-overheat-player-charizard-opponent-rattata.json", move: "OVERHEAT", attacker: "CHARIZARD", species: "RATTATA", window: 230, declinedPx: 3483836, liftedPx: 44247 },
  { file: "rqa4-will-o-wisp-player-ninetales-opponent-onix.json", move: "WILL_O_WISP", attacker: "NINETALES", species: "ONIX", window: 214, declinedPx: 276676, liftedPx: 174971 },
  { file: "rqa4-will-o-wisp-player-ninetales-opponent-rattata.json", move: "WILL_O_WISP", attacker: "NINETALES", species: "RATTATA", window: 214, declinedPx: 143949, liftedPx: 63695 },
  { file: "rqa4-pursuit-player-umbreon-opponent-onix.json", move: "PURSUIT", attacker: "UMBREON", species: "ONIX", window: 103, declinedPx: 1646021, liftedPx: 64369 },
  { file: "rqa4-pursuit-player-umbreon-opponent-rattata.json", move: "PURSUIT", attacker: "UMBREON", species: "RATTATA", window: 103, declinedPx: 1728909, liftedPx: 24190 },
  { file: "rqa4-extreme-speed-player-dragonite-opponent-onix.json", move: "EXTREME_SPEED", attacker: "DRAGONITE", species: "ONIX", window: 320, declinedPx: 5344823, liftedPx: 737699 },
  { file: "rqa4-extreme-speed-player-dragonite-opponent-rattata.json", move: "EXTREME_SPEED", attacker: "DRAGONITE", species: "RATTATA", window: 320, declinedPx: 5623921, liftedPx: 684760 },
  { file: "rqa4-psych-up-player-alakazam-opponent-onix.json", move: "PSYCH_UP", attacker: "ALAKAZAM", species: "ONIX", window: 179, declinedPx: 3024336, liftedPx: 195289 },
  { file: "rqa4-psych-up-player-alakazam-opponent-rattata.json", move: "PSYCH_UP", attacker: "ALAKAZAM", species: "RATTATA", window: 179, declinedPx: 3114649, liftedPx: 73390 },
  // Psywave has no rest gate (livePsywaveInputs / case 149 keep the battler OBJ at its idle rest): these receipts prove the existing live body is exact; declinedPx is what a decline would cost.
  { file: "rqa4-psywave-player-alakazam-opponent-onix.json", move: "PSYWAVE", attacker: "ALAKAZAM", species: "ONIX", window: 205, declinedPx: 3640161, liftedPx: 0 },
  { file: "rqa4-psywave-player-alakazam-opponent-rattata.json", move: "PSYWAVE", attacker: "ALAKAZAM", species: "RATTATA", window: 205, declinedPx: 3715626, liftedPx: 0 },
];

for (const c of CASES) {
  const receipt = JSON.parse(readFileSync(`tools/compare/fixtures/${c.file}`, "utf8")) as Receipt;
  describe(`${c.move} vs opponent ${c.species} (rqa4 Scene-ON ROM receipt ${c.file})`, () => {
    it("pins the recorded receipt", () => {
      expect(receipt.attacker).toMatchObject({ species: c.attacker, geometry: { side: "player" } });
      expect(receipt.target).toMatchObject({ species: c.species, geometry: { side: "opponent" } });
      expect(receipt.move).toBe(c.move);
      expect(receipt.secondFreshEvidenceSha256).toBe(receipt.evidenceSha256);
      expect(receipt.romFrameSha256).toHaveLength(c.window);
      expect(receipt.acceptance.framebufferMatching).toBe(c.window);
      expect(receipt.rqa4ResidualBeforeFix.declinedFallback.px).toBe(c.declinedPx);
      expect(receipt.rqa4ResidualBeforeFix.gateLiftedOnly.px).toBe(c.liftedPx);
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
