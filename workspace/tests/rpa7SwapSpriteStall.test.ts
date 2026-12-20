// rpa7 (docs/parity-mac/round-replay.md, swap-variant section): a lag frame has no main-loop pass, so the swap list's balls (SpriteCB_Pokeball, battle_factory_screen.c:1059, a Random() % 5 each
// once the ball's anim has ended) do not advance on it: the first own-list ball roll comes one advance later per lag frame the walk before it has spent. This is an RNG-timing / input-timing
// change. The views are the ROM's (seed 2996016, REPLAY_SWAP_VARIANT=N:updown:hold:F[:0:up], the ROM's own six species): the first roll lands at hold-relative 115 with five lag frames behind
// it (a 200-frame DOWN walk), 108 with none (a 150-frame UP walk), and the cursor changes are the rental rule's. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { holdRecord, parseSwapVariant } from "../tools/integration/swapVariantReplay.ts";
import { measureEngineSwap, sessionAtSwapScreen } from "../tools/integration/swapVariantEngine.ts";

const VIEWS: { spec: string; mons: string[]; changes: number[]; rolls: [number, number][]; draws: number }[] = [
  {
    spec: "0:updown:hold:200",
    mons: ["FARFETCH'D", "SKIPLOOM", "ARIADOS", "BAYLEEF", "AZUMARILL", "MACHOKE"],
    changes: [1, 41, 47, 52, 58, 63, 69, 74, 80, 85, 91, 96, 102, 107, 113, 118, 124, 129, 135, 140, 146, 151, 157, 162, 168, 173, 179, 184, 190, 195],
    rolls: [[115, 3]],
    draws: 203,
  },
  {
    spec: "0:updown:hold:150:0:up",
    mons: ["MURKROW", "AZUMARILL", "GLOOM", "VOLBEAT", "CROCONAW", "MAGBY"],
    changes: [1, 41, 46, 51, 56, 61, 66, 71, 76, 81, 86, 91, 96, 101, 106, 111, 116, 121, 126, 131, 136, 141, 146],
    rolls: [[108, 3]],
    draws: 153,
  },
];

describe("rpa7 the swap list's balls stall on a lag frame", () => {
  const session = sessionAtSwapScreen(28, "off");
  for (const v of VIEWS) {
    it(`${v.spec}: first ball roll at hold advance ${v.rolls[0]![0]}, ${v.draws} draws, as the ROM`, () => {
      const m = measureEngineSwap(session, parseSwapVariant(v.spec), 0, v.mons);
      expect(m.error).toBeNull();
      expect(holdRecord(m.rows)).toMatchObject({ changes: v.changes, rolls: v.rolls, draws: v.draws });
    }, 120_000);
  }
});
