// dmx1: the engine's reference game for a GO ON variant (rpa9) or a gap (rpa3) after battle N >= 1 of a round. sessionAtAnchor used to press nothing on the swap
// screen, so no reference game ever got past the first swap and `REPLAY_GOON_VARIANT=1:wander` reported "no reference game reaches the GO ON menu after battle 1".
import { describe, expect, it } from "vitest";
import { engineGoonVariant } from "../tools/integration/goonVariantEngine.ts";
import { sessionAtAnchor } from "../tools/integration/gapEngine.ts";

describe("dmx1 the reference game plays through the swap screen to a later battle's end", () => {
  it("anchors at the end of battle 0 and of battle 1 (postwin open, VBlank RNG)", () => {
    for (const after of [0, 1]) {
      const st = sessionAtAnchor(28, "off", after).state;
      expect(st.rngMode).toBe("vblank");
      expect(st.postwin).not.toBeNull();
    }
  }, 120_000);

  it("a GO ON variant after battle 1 completes with the same presses as after battle 0", () => {
    const first = engineGoonVariant("wander", 0, "off");
    const later = engineGoonVariant("wander", 1, "off");
    expect(later.done).toBe(true);
    expect(later.presses.map((p) => [p.stage, p.key, p.cursorBefore, p.toNextInput, p.draws])).toEqual(first.presses.map((p) => [p.stage, p.key, p.cursorBefore, p.toNextInput, p.draws]));
  }, 240_000);
});
