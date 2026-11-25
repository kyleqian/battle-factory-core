// hih1 (ISSUES #219, t2k12 Next 3; T2 ON s8108 d3 / d12): the "snapped out of its confusion" print (BattleScript_MoveUsedIsConfusedNoMore: printstring, waitmessage, return; no end2) opens
// on the action-transition rule like the other pre-move prints, so a status move's used print after it is no longer ~11 rows early (s8108 d3 head ROM 158 / engine 149, Sandstorm SE 219 -11 -> -1).
// The two-turn second-turn print after it (s8108 d12 Dig, ROM used glyph row 285) carries 68 instead of the 57 that had absorbed the missing head transition.
// No battle lab reaches a confusion-ended head followed by a status move (confusion length is RNG), so this is T2-pinned; the labs with a confusion head are unchanged.
import { describe, expect, it } from "vitest";
import { ACTION_TRANSITION_NEXT_PRINTS, TWO_TURN_AFTER_CONFUSION_PRINT_ROWS } from "../src/engine/battleResolutionPresentation.ts";

describe("confusion-ended head print (hih1)", () => {
  it("STRINGID_PKMNHEALEDCONFUSION is an action-transition print, with the used-print and the other pre-move heads", () => {
    for (const id of ["STRINGID_USEDMOVE", "STRINGID_PKMNISCONFUSED", "STRINGID_PKMNFASTASLEEP", "STRINGID_PKMNINLOVE", "STRINGID_PKMNHEALEDCONFUSION"]) expect(ACTION_TRANSITION_NEXT_PRINTS.has(id)).toBe(true);
  });
  it("the two-turn used print after the confusion-ended print owes 68 rows past its execution (ROM s8108 d12 used glyph row 285)", () => {
    expect(TWO_TURN_AFTER_CONFUSION_PRINT_ROWS).toBe(68);
  });
});
