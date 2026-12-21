// rpa1 option 2: the engine's own menu variant on the anchor draft (createInitialState), same frame convention as draftHoldFrames.ts: the last press is advance 1; nextInput = advances until the draft takes a cursor key.
import "../../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick, type EngineState } from "../../src/engine/core.ts";
import { advanceRngValue } from "../../src/engine/rng.ts";
import type { GbaButton } from "../../src/input.ts";
import type { DraftMenuOption, EngineDraftMenu } from "./draftMenuReplay.ts";

const NONE: ReadonlySet<GbaButton> = new Set();
const press = (st: EngineState, b?: GbaButton) => tick(st, b ? new Set([b]) : NONE);
const sig = (s: EngineState) => JSON.stringify([s.draftScreen.mode, s.draftScreen.menuCursorPos, s.draftScreen.cursorPos, s.summaryScreen.isOpen, s.draftScreen.selectedIds]);
const accepts = (st: EngineState, b: GbaButton) => sig(press(st, b)) !== sig(press(st));

/** Wait (nothing pressed) for the first advance that takes `b`, then press it. */
function pressWhenTaken(st: EngineState, b: GbaButton): EngineState {
  let cur = st;
  for (let t = 0; t < 600 && !accepts(cur, b); t += 1) cur = press(cur);
  if (!accepts(cur, b)) throw new Error(`the engine's draft screen never took ${b}`);
  return press(cur, b);
}
function lcgDraws(a: number, b: number, limit = 20000): number | null {
  let v = a >>> 0;
  for (let i = 0; i <= limit; i += 1) {
    if (v === b >>> 0) return i;
    v = advanceRngValue(v);
  }
  return null;
}

const STEPS: Record<DraftMenuOption["variant"], GbaButton[]> = {
  close: ["A", "B"],
  others: ["A", "DOWN", "DOWN", "A"],
  deselect: ["A", "DOWN", "A", "A", "DOWN", "A"],
};

export function measureEngineDraftMenu(option: Pick<DraftMenuOption, "variant">): EngineDraftMenu {
  let cur = createInitialState({ buttonMode: "lEqualsA" });
  // bal1: the ROM views are round >= 2 drafts
  cur = { ...cur, draftScreen: { ...cur.draftScreen, chainedDraft: true } };
  for (let n = 0; n < 600 && !accepts(cur, "RIGHT"); n += 1) cur = press(cur);
  const steps = STEPS[option.variant];
  for (const b of steps.slice(0, -1)) cur = pressWhenTaken(cur, b);
  // the last press is the first advance that takes it (the ROM script sends it when the task is ready; a dead press is retried)
  for (let t = 0; t < 600 && !accepts(cur, steps[steps.length - 1]!); t += 1) cur = press(cur);
  const rng0 = cur.rngValue;
  cur = press(cur, steps[steps.length - 1]);
  let n = 1;
  for (; n < 600 && !accepts(cur, "RIGHT"); n += 1) cur = press(cur);
  return { nextInput: n, draws: lcgDraws(rng0, cur.rngValue), selected: [...cur.draftScreen.selectedIds], cursor: cur.draftScreen.cursorPos };
}

if (process.argv[1]?.endsWith("draftMenuFrames.ts")) console.log(JSON.stringify(measureEngineDraftMenu({ variant: (process.argv[2] ?? "close") as DraftMenuOption["variant"] })));
