// fbd1 (ISSUES #219, docs/aud251-s11-scoreboard-refresh.md "fbd1"): BattleScript_FocusBandActivates' `playanimation B_ANIM_FOCUS_BAND` waits in the
// controller's IsBattleSEPlaying gate behind the hit's effectiveness SE (Scene ON). ROM rows replayed (t2k4 probes, .integration/evidence/fbd1/p1..p3):
//   T2O s6314 d5: hit SE 14, hp 1 > 1 (bar 0)  : FocusBandActivates+0x7 ex2 @197, SE 171 @226 = 197 + 29 (cap)
//   T2M s5712 d16: hit SE 14, confusion 4 > 1  : +0x7 @340, SE 171 @369 = 340 + 29 (cap)
//   T2V s7770 d53: hit SE 13, hp 28 > 1 (bar 27): +0x7 @223, SE 171 @227 = 223 + 4 (73 - (42 + 27))
import { describe, expect, it } from "vitest";
import type { BattleKernelSemanticEvent } from "../src/engine/battleDecisionBoundary.ts";
import { FOCUS_BAND_SE_FIXED_ROWS, focusBandSeGate, type BattleResolutionDisplayedField } from "../src/engine/battleResolutionPresentation.ts";

const field = { player: { maxHP: 114 }, opponent: { maxHP: 114 } } as unknown as BattleResolutionDisplayedField;
const ev = (payload: Record<string, unknown>, sequence: number) => Object.freeze({ sequence, payload: Object.freeze(payload) }) as unknown as BattleKernelSemanticEvent;
const hit = Object.freeze({ kind: "animation", animationId: "HIT_ANIMATION", battler: 1, arguments: Object.freeze([]) });
const band = Object.freeze({ kind: "animation", animationId: "FOCUS_BAND", battler: 1, arguments: Object.freeze([]) });

function gate(songId: number, hp: Array<[number, number]>, between: Record<string, unknown>[] = []): number {
  const payloads = [
    { kind: "play-se", battler: 1, songId }, hit,
    ...hp.map(([from, to]) => ({ kind: "hp-change", battler: 1, from, to })),
    ...between, band,
  ];
  const events = payloads.map((p, i) => ev(p, i));
  return focusBandSeGate(events, events.length - 1, field);
}

describe("fbd1 Focus Band SE gate", () => {
  it("pins the fixed rows", () => expect(FOCUS_BAND_SE_FIXED_ROWS).toBe(42));

  it("T2O s6314 d5: SE 14, bar 0 -> 29 (SE 171 at +29)", () => expect(gate(14, [[1, 1]])).toBe(29));
  it("T2M s5712 d16: SE 14, drain 3 -> 29 (SE 171 at +29)", () => expect(gate(14, [[4, 1]])).toBe(29));
  it("T2V s7770 d53: SE 13, drain 27 -> 4 (SE 171 at +4)", () => expect(gate(13, [[28, 1]])).toBe(4));

  it("a long bar closes the SE before the poll", () => expect(gate(13, [[110, 1]])).toBe(0));
  it("a message between the hit and the script closes the gate", () => expect(gate(14, [[1, 1]], [{ kind: "message", messageId: "STRINGID_ITSNOTVERYEFFECTIVE" }])).toBe(0));
  it("no hit SE before the script: no gate", () => {
    const events = [ev({ kind: "hp-change", battler: 1, from: 1, to: 1 }, 0), ev(band, 1)];
    expect(focusBandSeGate(events, 1, field)).toBe(0);
  });
});
