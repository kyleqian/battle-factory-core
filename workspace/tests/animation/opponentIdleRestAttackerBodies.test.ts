import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderBattleResolutionLiveView } from "../../src/engine/battleScene.ts";
import { liveBattlerX2MoveRoleClass } from "../../src/engine/liveBattlerX2History.ts";
import { liveView, type Fixture } from "../../tools/integration/liveAdapterFramebuffer.ts";

// rqa2 (ISSUES #194 / #152): an opponent attacker resting at a non-zero front-idle x2 (RATTATA, ONIX: +1) keeps that rest until a
// body writes x2 absolutely. rqa3 adds the bespoke attacker draws, the metallic shine corner, the Water Spout launch and RATTATA Pursuit. Each receipt below is a Scene-ON ROM window (two fresh probes agree) that rendered wrong before its fix.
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
  { file: "rqa2-block-opponent-onix-player-onix.json", species: "ONIX", move: "BLOCK", frames: 146 },
  { file: "rqa2-whirlwind-opponent-onix-player-onix.json", species: "ONIX", move: "WHIRLWIND", frames: 83 },
  { file: "rqa2-pin-missile-opponent-onix-player-onix.json", species: "ONIX", move: "PIN_MISSILE", frames: 93 },
  { file: "rqa2-leaf-blade-opponent-onix-player-onix.json", species: "ONIX", move: "LEAF_BLADE", frames: 224 },
  { file: "rqa2-vice-grip-opponent-onix-player-onix.json", species: "ONIX", move: "VICE_GRIP", frames: 42 },
  { file: "rqa2-sweet-kiss-opponent-onix-player-onix.json", species: "ONIX", move: "SWEET_KISS", frames: 159 },
  { file: "rqa2-needle-arm-opponent-onix-player-onix.json", species: "ONIX", move: "NEEDLE_ARM", frames: 108 },
  { file: "rqa2-ember-opponent-onix-player-onix.json", species: "ONIX", move: "EMBER", frames: 63 },
  { file: "rqa2-fire-spin-opponent-onix-player-onix.json", species: "ONIX", move: "FIRE_SPIN", frames: 104 },
  { file: "rqa2-lick-opponent-onix-player-onix.json", species: "ONIX", move: "LICK", frames: 73 },
  { file: "rqa2-comet-punch-opponent-onix-player-onix.json", species: "ONIX", move: "COMET_PUNCH", frames: 37 },
  { file: "rqa2-scratch-opponent-onix-player-onix.json", species: "ONIX", move: "SCRATCH", frames: 26 },
  { file: "rqa2-constrict-opponent-onix-player-onix.json", species: "ONIX", move: "CONSTRICT", frames: 79 },
  { file: "rqa2-cut-opponent-onix-player-onix.json", species: "ONIX", move: "CUT", frames: 43 },
  { file: "rqa2-triple-kick-opponent-onix-player-onix.json", species: "ONIX", move: "TRIPLE_KICK", frames: 37 },
  { file: "rqa2-blaze-kick-opponent-onix-player-onix.json", species: "ONIX", move: "BLAZE_KICK", frames: 78 },
  { file: "rqa2-psybeam-opponent-onix-player-onix.json", species: "ONIX", move: "PSYBEAM", frames: 160 },
  { file: "rqa2-water-gun-opponent-onix-player-onix.json", species: "ONIX", move: "WATER_GUN", frames: 116 },
  { file: "rqa2-acid-opponent-onix-player-onix.json", species: "ONIX", move: "ACID", frames: 136 },
  { file: "rqa2-torment-opponent-onix-player-onix.json", species: "ONIX", move: "TORMENT", frames: 177 },
  { file: "rqa2-bubble-beam-opponent-onix-player-onix.json", species: "ONIX", move: "BUBBLE_BEAM", frames: 239 },
  { file: "rqa2-mega-drain-opponent-onix-player-onix.json", species: "ONIX", move: "MEGA_DRAIN", frames: 218 },
  { file: "rqa2-absorb-opponent-onix-player-onix.json", species: "ONIX", move: "ABSORB", frames: 194 },
  { file: "rqa2-giga-drain-opponent-onix-player-onix.json", species: "ONIX", move: "GIGA_DRAIN", frames: 230 },
  { file: "rqa2-heal-bell-opponent-onix-player-onix.json", species: "ONIX", move: "HEAL_BELL", frames: 261 },
  { file: "rqa2-calm-mind-opponent-onix-player-onix.json", species: "ONIX", move: "CALM_MIND", frames: 101 },
  { file: "rqa2-flash-opponent-onix-player-onix.json", species: "ONIX", move: "FLASH", frames: 64 },
  { file: "rqa2-roar-opponent-onix-player-onix.json", species: "ONIX", move: "ROAR", frames: 104 },
  { file: "rqa2-scary-face-opponent-onix-player-onix.json", species: "ONIX", move: "SCARY_FACE", frames: 190 },
  { file: "rqa2-growth-opponent-onix-player-onix.json", species: "ONIX", move: "GROWTH", frames: 63 },
  { file: "rqa2-night-shade-opponent-onix-player-onix.json", species: "ONIX", move: "NIGHT_SHADE", frames: 228 },
  { file: "rqa2-vine-whip-opponent-onix-player-onix.json", species: "ONIX", move: "VINE_WHIP", frames: 28 },
  { file: "rqa2-arm-thrust-opponent-onix-player-onix.json", species: "ONIX", move: "ARM_THRUST", frames: 55 },
  { file: "rqa2-double-slap-opponent-onix-player-onix.json", species: "ONIX", move: "DOUBLE_SLAP", frames: 34 },
  { file: "rqa2-reversal-opponent-onix-player-onix.json", species: "ONIX", move: "REVERSAL", frames: 173 },
  { file: "rqa2-rock-throw-opponent-onix-player-onix.json", species: "ONIX", move: "ROCK_THROW", frames: 87 },
  { file: "rqa2-tickle-opponent-onix-player-onix.json", species: "ONIX", move: "TICKLE", frames: 205 },
  { file: "rqa2-flame-wheel-opponent-onix-player-onix.json", species: "ONIX", move: "FLAME_WHEEL", frames: 170 },
  { file: "rqa2-secret-power-opponent-onix-player-onix.json", species: "ONIX", move: "SECRET_POWER", frames: 102 },
  { file: "rqa2-slam-opponent-onix-player-onix.json", species: "ONIX", move: "SLAM", frames: 54 },
  { file: "rqa2-submission-opponent-onix-player-onix.json", species: "ONIX", move: "SUBMISSION", frames: 124 },
  { file: "rqa2-tail-whip-opponent-onix-player-onix.json", species: "ONIX", move: "TAIL_WHIP", frames: 77 },
  { file: "rqa2-mud-shot-opponent-onix-player-onix.json", species: "ONIX", move: "MUD_SHOT", frames: 144 },
  { file: "rqa2-hydro-pump-opponent-onix-player-onix.json", species: "ONIX", move: "HYDRO_PUMP", frames: 141 },
  { file: "rqa2-hi-jump-kick-opponent-onix-player-onix.json", species: "ONIX", move: "HI_JUMP_KICK", frames: 91 },
  { file: "rqa2-rolling-kick-opponent-onix-player-onix.json", species: "ONIX", move: "ROLLING_KICK", frames: 55 },
  { file: "rqa2-low-kick-opponent-onix-player-onix.json", species: "ONIX", move: "LOW_KICK", frames: 33 },
  { file: "rqa2-howl-opponent-onix-player-onix.json", species: "ONIX", move: "HOWL", frames: 102 },
  { file: "rqa2-metal-sound-opponent-onix-player-onix.json", species: "ONIX", move: "METAL_SOUND", frames: 85 },
  { file: "rqa3-agility-opponent-onix-player-onix.json", species: "ONIX", move: "AGILITY", frames: 87 },
  { file: "rqa3-swords-dance-opponent-onix-player-onix.json", species: "ONIX", move: "SWORDS_DANCE", frames: 70 },
  { file: "rqa3-yawn-opponent-onix-player-onix.json", species: "ONIX", move: "YAWN", frames: 213 },
  { file: "rqa3-teeter-dance-opponent-onix-player-onix.json", species: "ONIX", move: "TEETER_DANCE", frames: 169 },
  { file: "rqa3-pain-split-opponent-onix-player-onix.json", species: "ONIX", move: "PAIN_SPLIT", frames: 81 },
  { file: "rqa3-heat-wave-opponent-onix-player-onix.json", species: "ONIX", move: "HEAT_WAVE", frames: 168 },
  { file: "rqa3-leer-opponent-onix-player-onix.json", species: "ONIX", move: "LEER", frames: 70 },
  { file: "rqa3-glare-opponent-onix-player-onix.json", species: "ONIX", move: "GLARE", frames: 213 },
  { file: "rqa3-haze-opponent-onix-player-onix.json", species: "ONIX", move: "HAZE", frames: 202 },
  { file: "rqa3-dragon-dance-opponent-onix-player-onix.json", species: "ONIX", move: "DRAGON_DANCE", frames: 142 },
  { file: "rqa3-acid-armor-opponent-onix-player-onix.json", species: "ONIX", move: "ACID_ARMOR", frames: 119 },
  { file: "rqa3-iron-defense-opponent-onix-player-onix.json", species: "ONIX", move: "IRON_DEFENSE", frames: 101 },
  { file: "rqa3-iron-tail-opponent-onix-player-onix.json", species: "ONIX", move: "IRON_TAIL", frames: 135 },
  { file: "rqa3-metal-claw-opponent-onix-player-onix.json", species: "ONIX", move: "METAL_CLAW", frames: 154 },
  { file: "rqa3-steel-wing-opponent-onix-player-onix.json", species: "ONIX", move: "STEEL_WING", frames: 197 },
  { file: "rqa3-poison-tail-opponent-onix-player-onix.json", species: "ONIX", move: "POISON_TAIL", frames: 187 },
  { file: "rqa3-water-spout-opponent-onix-player-onix.json", species: "ONIX", move: "WATER_SPOUT", frames: 278 },
  { file: "rqa3-pursuit-opponent-rattata-player-onix.json", species: "RATTATA", move: "PURSUIT", frames: 103 },
  { file: "rqa3-bind-opponent-onix-player-onix.json", species: "ONIX", move: "BIND", frames: 42 },
  { file: "rqa3-wrap-opponent-onix-player-onix.json", species: "ONIX", move: "WRAP", frames: 38 },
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
