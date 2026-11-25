// spd3: the scripted driver behind tests/spd2RentalSwapSpindaSpots.test.ts's seed 28 story (the old `makeSpinda.mjs`, which lived on the Mac).
//
// A FactorySession (Scene ON, the fixture's gameplay / presentation seeds, a draft start) played by the soak's RandomPlayer on the
// "winning-swap" policy (RandomPlayer(new Rng(28), ..., "winning-swap")), with ONE scripted override: whenever a swap screen is up the
// script below presses instead of the policy.
//   swap 1 (after battle 1, whose opponent leads with SPINDA 2945348007): the policy's worst player row, SWITCH, the enemy SPINDA, YES.
//   swap 2 (after battle 2): the player's SPINDA row, SUMMARY, the summary page, B back, then B on the popup (the popup's close).
// The run stops 18 frames after that last B. Everything else (battles, menus) is the policy's, so a timing change anywhere in the engine
// moves the presses with it: nothing here is a fixed frame. Deterministic, about 5 s for the ~26k frames.
//
//   node --experimental-strip-types tools/integration/spd3/makeSpinda.ts [out.json]   # writes {challenge, segments} + marks
//
// `driveSpindaSwapSeed28(onFrame)` also hands every frame's state to `onFrame` (1-based frame = FactorySession.frame after the step)
// and returns the phase marks the test reads (docs/spd2-rental-swap-spinda-spots.md "spd3").

import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import "../../../src/engine/monPicPixelsInstall.ts";
import type { EngineState } from "../../../src/engine/core.ts";
import type { GbaButton } from "../../../src/input.ts";
import { FactorySession, type FactorySessionOptions } from "../../../src/factorySession.ts";
import { ActionLog, buildWinningSwapPlan, RandomPlayer, Rng } from "../../soak/randomRoundSoakDriver.ts";

export const SPINDA_SWAP_SEED = 28;
export const SPINDA_SWAP_CHALLENGE: FactorySessionOptions = Object.freeze({
  battleScene: "on",
  gameplaySeed: 4238843518,
  presentationSeed: 3045276795,
  start: "draft",
});
const SPINDA_PERSONALITY = 2945348007;
/** Frames the run goes on after the popup's close press (the old traces were trimmed there: close + 18). */
const TAIL_FRAMES = 18;
/** Idle frames between two scripted presses, and before the popup's closing B (the picture settles well inside it). */
const PRESS_GAP = 6;
/** Frames a swap phase stays input-ready before the script presses in it (the test's checks sit inside this window). */
const READY_HOLD = 40;
const SUMMARY_HOLD = 60;
const MAX_FRAMES = 120_000;

export type SpindaMarks = Readonly<{
  /** Swap 1's accept prompt with the enemy SPINDA under the cursor: its first input-ready frame. */
  enemyAcceptReady: number;
  /** Swap 2's player popup (before any summary) on SPINDA's row: its first input-ready frame. */
  playerOptionsReady: number;
  /** Swap 2's popup after the summary's return (`returnedFromSummary`): its first input-ready frame. */
  summaryReturnReady: number;
  /** The frame of the closing B. */
  popupClose: number;
  /** Frames driven (popupClose + TAIL_FRAMES). */
  endFrame: number;
}>;

export type SpindaRun = Readonly<{
  challenge: FactorySessionOptions;
  segments: readonly (readonly [number, string])[];
  marks: SpindaMarks;
}>;

/** `marks` fills in as the run goes: a mark is there from the frame it names on. */
export type FrameObserver = (frame: number, state: EngineState, marks: Readonly<Partial<SpindaMarks>>) => void;

const NO_BUTTONS: ReadonlySet<GbaButton> = new Set();

export function driveSpindaSwapSeed28(onFrame?: FrameObserver): SpindaRun {
  const session = new FactorySession({ ...SPINDA_SWAP_CHALLENGE, challengeRequest: "hold" });
  const player = new RandomPlayer(new Rng(SPINDA_SWAP_SEED), new ActionLog(false), "winning-swap");
  const segments: [number, string][] = [];
  const marks: Partial<Record<keyof SpindaMarks, number>> = {};

  let swapIndex = -1;
  let inSwap = false;
  let wait = 0;
  let summaryHold = 0;
  let readyKey = "";
  let readyAge = 0;
  let closedAt: number | null = null;
  let workRow: number | null = null;

  const press = (button: GbaButton): ReadonlySet<GbaButton> => {
    wait = PRESS_GAP;
    return new Set([button]);
  };

  /** `frame` is the frame count of `state`, as the observer sees it (FactorySession.frame after the step). */
  const scripted = (state: EngineState, frame: number): ReadonlySet<GbaButton> => {
    const swap = state.factorySwap!;
    const c = swap.controller;
    const key = `${c.phase}/${swap.returnedFromSummary}`;
    if (!c.inputReady) readyKey = "";
    else if (key !== readyKey) {
      readyKey = key;
      readyAge = 0;
      if (swapIndex === 0 && c.phase === "acceptPrompt") marks.enemyAcceptReady ??= frame;
      if (swapIndex === 1 && c.phase === "playerOptions") {
        if (swap.returnedFromSummary) marks.summaryReturnReady ??= frame;
        else marks.playerOptionsReady ??= frame;
      }
    } else readyAge += 1;
    if (wait > 0) {
      wait -= 1;
      return NO_BUTTONS;
    }
    if (c.phase === "summaryFade") {
      // The summary page: leave after a short look, once it takes the press (onInfoPage).
      if (!state.summaryScreen.onInfoPage) return NO_BUTTONS;
      summaryHold += 1;
      return summaryHold > SUMMARY_HOLD ? press("B") : NO_BUTTONS;
    }
    if (!c.inputReady || readyAge < READY_HOLD) return NO_BUTTONS;
    if (swapIndex === 0) {
      switch (c.phase) {
        case "playerPicker": {
          workRow ??= buildWinningSwapPlan(c.rentalMons).worstPlayerRow;
          return c.cursor !== workRow ? press("RIGHT") : press("A");
        }
        case "playerOptions":
          return c.playerOptionCursor !== 1 ? press("DOWN") : press("A");
        case "enemyPicker": {
          const spinda = c.enemyParty.findIndex((mon) => mon.species === "SPINDA" && mon.personality === SPINDA_PERSONALITY);
          if (spinda < 0) throw new Error(`spd3: no SPINDA ${SPINDA_PERSONALITY} in swap 1's enemy party (${c.enemyParty.map((m) => m.species).join(",")})`);
          return c.cursor !== spinda ? press("RIGHT") : press("A");
        }
        case "acceptPrompt":
          return c.yesNoCursor !== 0 ? press("UP") : press("A");
        default:
          return NO_BUTTONS;
      }
    }
    // swap 2
    switch (c.phase) {
      case "playerPicker": {
        workRow ??= c.playerParty.findIndex((mon) => mon.species === "SPINDA" && mon.personality === SPINDA_PERSONALITY);
        if (workRow < 0) throw new Error(`spd3: no SPINDA ${SPINDA_PERSONALITY} in swap 2's player party (${c.playerParty.map((m) => m.species).join(",")})`);
        return c.cursor !== workRow ? press("RIGHT") : press("A");
      }
      case "playerOptions": {
        if (!swap.returnedFromSummary) {
          return c.playerOptionCursor !== 0 ? press("UP") : press("A");
        }
        closedAt = frame;
        return press("B");
      }
      default:
        return NO_BUTTONS;
    }
  };

  let held = "";
  let run = 0;
  for (let frame = 1; frame <= MAX_FRAMES; frame += 1) {
    const state = session.state;
    const nowInSwap = state.factorySwap !== null;
    if (nowInSwap && !inSwap) {
      swapIndex += 1;
      workRow = null;
      readyKey = "";
      summaryHold = 0;
      wait = 0;
    }
    inSwap = nowInSwap;
    const buttons = nowInSwap ? scripted(state, session.frame) : player.decide(state);
    session.replayStep(buttons);
    const key = [...buttons].sort().join("+");
    if (key === held) run += 1;
    else {
      if (run > 0) segments.push([run, held]);
      held = key;
      run = 1;
    }
    onFrame?.(session.frame, session.state, marks);
    if (closedAt !== null && frame >= closedAt + TAIL_FRAMES) {
      segments.push([run, held]);
      const { enemyAcceptReady, playerOptionsReady, summaryReturnReady } = marks;
      if (!enemyAcceptReady || !playerOptionsReady || !summaryReturnReady) throw new Error(`spd3: marks missing ${JSON.stringify(marks)}`);
      return { challenge: SPINDA_SWAP_CHALLENGE, segments, marks: { enemyAcceptReady, playerOptionsReady, summaryReturnReady, popupClose: closedAt, endFrame: session.frame } };
    }
    if (swapIndex >= 2) throw new Error(`spd3: a third swap screen at frame ${frame} before swap 2's popup closed`);
  }
  throw new Error(`spd3: no swap 2 popup close within ${MAX_FRAMES} frames`);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const run = driveSpindaSwapSeed28();
  console.log(JSON.stringify(run.marks));
  const out = process.argv[2];
  if (out !== undefined) writeFileSync(out, `${JSON.stringify({ challenge: run.challenge, segments: run.segments })}\n`);
}
