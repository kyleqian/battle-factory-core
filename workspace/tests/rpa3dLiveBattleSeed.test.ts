// rpa3d: a battle starts from the game's running RNG at its inBattle frame, like the ROM's (docs/rpa3d-live-rng.md item 1).
// ROM (.integration/evidence/rpa3d/rom, REPLAY_GAP / REPLAY_DWELL runs): gRngValue at the frame gMain.inBattle sets is the battle's start; the first
// action menu is k LCG steps on (the round replay's alignment k for the same battle), and a dwell in the battle room (the walk-in and the intro text)
// moves it. The engine started every battle from the round's stored value, so the player's timing never moved a battle's rolls.
// Tier 1: the engine's reference game (seed 28, Scene off) walks from battle 1's end to battle 2's first command with the presses held K frames from the
// battle room's first frame (tools/integration/gapEngine.ts engineBattleStartUnderDwell); the battle's RNG at its first command must be the live value at
// the inBattle frame plus the battle's own start draws (2 here), so different dwells give different battles.
import { describe, expect, it } from "vitest";
import { advanceRngValue } from "../src/engine/rng.ts";
import { engineBattleStartUnderDwell } from "../tools/integration/gapEngine.ts";

const steps = (value: number, n: number) => {
  let v = value >>> 0;
  for (let i = 0; i < n; i += 1) v = advanceRngValue(v) >>> 0;
  return v;
};

// [run, battle after the gap, gRngValue at inBattle, gRngValue at the first action menu, k (= the round replay's alignment k)]
const ROM_BATTLE_STARTS: readonly (readonly [string, number, number, number, number])[] = [
  ["2993001-power-v1-never-gap", 1, 0xe9014a40, 0xbe306faa, 2],
  ["2993001-power-v1-never-dw20@0-room", 1, 0x2f210c31, 0xf863f583, 2],
  ["2160000-power-v1-never-c3-gap", 1, 0x1cc91ed3, 0xc44896e7, 4],
  // the Factory Head (battle 7) without and with a 20-frame room dwell
  ["2160000-power-v1-never-c3-gap", 6, 0x6020b654, 0x0dbfcbde, 2],
  ["2160000-power-v1-never-c3-dw20@5-room", 6, 0xc0d15fa6, 0x45f49280, 2],
  // after a swap (weakest), without and with a 200-frame intro dwell
  ["2160062-power-v1-weakest-c0-gap", 2, 0x06d5340e, 0xa70044d2, 4],
  ["2160062-power-v1-weakest-c0-dw200@1-intro", 2, 0x69a718f5, 0x76e91129, 4],
];

describe("rpa3d the battle's RNG starts from the live value at inBattle", () => {
  it("ROM: the first action menu is k draws after gRngValue at inBattle, and a dwell moved it (no swap, the Head, after a swap)", () => {
    for (const [, , inBattle, menu, k] of ROM_BATTLE_STARTS) expect(steps(inBattle, k)).toBe(menu);
    for (const [a, b] of [[0, 1], [3, 4], [5, 6]] as const) expect(ROM_BATTLE_STARTS[a]![2]).not.toBe(ROM_BATTLE_STARTS[b]![2]);
  });

  it("engine: the battle's RNG at its first command is the live value at inBattle + 2, and an intro dwell moves it", () => {
    const rows = [0, 250, 400].map((k) => engineBattleStartUnderDwell(28, "off", 0, "intro", k));
    for (const r of rows) {
      expect(r.battleRngAtMenu).not.toBeNull();
      expect(r.battleRngAtMenu).toBe(steps(r.liveAtInBattle, 2));
    }
    // the dwell moves the inBattle frame, the live value and so the battle (the stored value would give the same battle three times)
    expect(new Set(rows.map((r) => r.inBattleFrame)).size).toBe(3);
    expect(new Set(rows.map((r) => r.battleRngAtMenu)).size).toBe(3);
  }, 120_000);
});
