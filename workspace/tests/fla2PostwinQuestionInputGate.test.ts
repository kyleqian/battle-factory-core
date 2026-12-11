// fla2: the RECORD / RETIRE question's first input is one frame after the window's canonical draw edge. The ROM key-poll from the select A
// (tools/probe/romKeyPoll.py, docs/parity-mac/fade-input-audit.md) takes the dismiss A at +72 (record) / +63 (retire); the stored edge is the
// accept frame - 1, so the gate is 73 / 64 ticks past the edge. Before, 72 / 63 (the window's own delay): the engine took the A a frame early.
import { describe, expect, it } from "vitest";
import type { GbaButton } from "../src/input.ts";
import { createInitialState, tick, type EngineState } from "../src/engine/core.ts";
import { INITIAL_POSTWIN_STATE, POSTWIN_QUESTION_INPUT_READY_DELAYS, POSTWIN_QUESTION_WINDOW_DELAYS } from "../src/engine/postwin.ts";

const A: ReadonlySet<GbaButton> = new Set(["A"]);
const DOWN: ReadonlySet<GbaButton> = new Set(["DOWN"]);
const EDGE = 6_639;

function questionAt(kind: "record" | "retire", ticksPastEdge: number): EngineState {
  return {
    ...createInitialState(),
    postwin: {
      ...INITIAL_POSTWIN_STATE,
      elapsed: EDGE + ticksPastEdge,
      healDismissElapsed: 2_000,
      continuationCursorPos: kind === "record" ? 1 : 3,
      question: { kind, edgeElapsed: EDGE },
      questionCursorPos: 1,
      questionCursorDisplayPos: 1,
    },
  };
}

describe("fla2: the question's input gate (ROM 72 / 63 from the select A)", () => {
  it("pins the delays: the window's own + 1", () => {
    expect(POSTWIN_QUESTION_WINDOW_DELAYS).toEqual({ record: 72, retire: 63 });
    expect(POSTWIN_QUESTION_INPUT_READY_DELAYS).toEqual({ record: 73, retire: 64 });
  });

  for (const [kind, gate] of [["record", 73], ["retire", 64]] as const) {
    it(`${kind}: the dismiss A one tick before the gate is ignored, the next tick takes it`, () => {
      // tick advances the postwin first, so a state at gate - 2 ticks past the edge is gate - 1 when the press is read
      expect(tick(questionAt(kind, gate - 2), A).postwin!.questionDismissElapsed).toBeNull();
      expect(tick(questionAt(kind, gate - 1), A).postwin!.questionDismissElapsed).toBe(EDGE + gate - 1);
    });

    it(`${kind}: the cursor does not move before the gate either`, () => {
      expect(tick(questionAt(kind, gate - 2), DOWN).postwin!.questionCursorPos).toBe(1);
      const up = tick({ ...questionAt(kind, gate - 1), postwin: { ...questionAt(kind, gate - 1).postwin!, questionCursorPos: 0 } }, DOWN);
      expect(up.postwin!.questionCursorPos).toBe(1);
    });
  }
});

describe("fla2: the re-asked GO ON menu's first input (ROM 44 from the dismiss A)", () => {
  const dismiss = EDGE + POSTWIN_QUESTION_INPUT_READY_DELAYS.record - 1;
  // the menu is drawn (and the question cleared) at dismiss + 44 canonical; the stored dismiss is the accept frame - 1, so the first taken tick is dismiss + 45
  const reasked = (ticksPastDismiss: number): EngineState => ({
    ...createInitialState(),
    postwin: {
      ...INITIAL_POSTWIN_STATE,
      elapsed: dismiss + ticksPastDismiss,
      healDismissElapsed: 2_000,
      continuationCursorPos: 1,
      continuationCursorDisplayPos: 1,
      question: { kind: "record", edgeElapsed: EDGE },
      questionDismissElapsed: dismiss,
    },
  });

  it("an A on the tick the menu is drawn is ignored; the next tick takes it", () => {
    const early = tick(reasked(43), A);
    expect(early.postwin!.question).toBeNull();
    expect(early.postwin!.continuationConfirmElapsed).toBeNull();
    const taken = tick(tick(reasked(43), new Set()), A);
    expect(taken.postwin!.continuationConfirmElapsed).toBe(dismiss + 45);
  });

  it("the cursor does not move on the drawn tick either, and moves on the next", () => {
    expect(tick(reasked(43), DOWN).postwin!.continuationCursorPos).toBe(0);
    expect(tick(tick(reasked(43), new Set()), DOWN).postwin!.continuationCursorPos).toBe(1);
  });
});
