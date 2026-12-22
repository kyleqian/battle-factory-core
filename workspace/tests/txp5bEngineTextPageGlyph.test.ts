// txp5b (ISSUES #254): the round replay's engine text page is the message's first glyph, not its command entry. A message command's `leadFrames` are rows before that
// glyph, so the player's charge print after a modelled action (lead 8 Bounce / 5 Fly, Scene ON) was stamped that many rows before the ROM page (2180242 T1 235 / 243,
// 2180233 T1 456 / 461). Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { resolutionMessagePageKey } from "../tools/integration/battleActionEngine.ts";

const res = (command: Record<string, unknown>, phase: string, phaseElapsed: number) => ({
  lifecycle: { phase, phaseElapsed },
  segmentIndex: 0,
  commandIndex: 7,
  segments: [{ commands: Object.assign(new Array(7).fill({ type: "turn-end" }), { 7: command }) }],
});
const sprangUp = { type: "message", lines: ["SPOINK sprang up!"], leadFrames: 8, timing: { minimumFrames: 0, holdFrames: 67 } };

describe("txp5b: the engine text page starts at the first glyph", () => {
  it("a message with leadFrames has no page key before its first glyph", () => {
    const keys = Array.from({ length: 12 }, (_, el) => resolutionMessagePageKey(res(sprangUp, "presenting", el)));
    expect(keys.findIndex((k) => k !== "")).toBe(8);
    expect(keys[8]).toBe("0.7");
  });
  it("a message without a lead and an empty box keep their entry", () => {
    expect(resolutionMessagePageKey(res({ type: "message", lines: ["But it failed!"], timing: { minimumFrames: 0, holdFrames: 64 } }, "presenting", 0))).toBe("0.7");
    expect(resolutionMessagePageKey(res({ type: "message", lines: [], leadFrames: 3, timing: { minimumFrames: 8, holdFrames: 0 } }, "presenting", 0))).toBe("0.7");
  });
  it("awaiting the dismissal and non-message commands are unchanged", () => {
    expect(resolutionMessagePageKey(res(sprangUp, "awaiting-message-dismiss", 0))).toBe("0.7");
    expect(resolutionMessagePageKey(res({ type: "move-animation" }, "presenting", 20))).toBe("");
    expect(resolutionMessagePageKey(null)).toBe("");
  });
});
