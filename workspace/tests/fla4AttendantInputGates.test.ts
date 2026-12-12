// fla4 (docs/parity-mac/fade-input-audit.md, L3h): the Lobby attendant's prompts take their first key like the ROM. ROM numbers are first-taken
// advances from the key-poll (tools/probe/romKeyPoll.py on a round-end state of REPLAY_LOBBY seed 7300003, 4 dwell variants each, all equal),
// counted from the trigger A at advance 0. Compare traces: tools/compare/traces/fla4-*.json.
import { describe, expect, it } from "vitest";
import {
  advanceFactoryLobbyAttendant,
  attendantAcceptsInput,
  attendantMenuAppearAge,
  attendantMenuInputAge,
  createFactoryLobbyAttendantState,
  type AttendantInput,
  type AttendantScreenId,
  type FactoryLobbyAttendantState,
} from "../src/engine/factoryLobbyAttendant.ts";

const NONE: AttendantInput = { a: false, b: false, up: false, down: false };
const A: AttendantInput = { ...NONE, a: true, aHeld: true };
const B: AttendantInput = { ...NONE, b: true };
const DOWN: AttendantInput = { ...NONE, down: true };

const sig = (s: FactoryLobbyAttendantState) => JSON.stringify([s.screen, s.page, s.phase, s.pendingCursor ?? s.cursor, s.lead === null]);

function ready(state: FactoryLobbyAttendantState): FactoryLobbyAttendantState {
  let s = state;
  for (let i = 0; i < 3000 && s.done === null && !attendantAcceptsInput(s); i += 1) s = advanceFactoryLobbyAttendant(s, NONE);
  return s;
}

function reach(screen: AttendantScreenId): FactoryLobbyAttendantState {
  let s = ready(createFactoryLobbyAttendantState(0));
  for (let i = 0; i < 40 && s.screen !== screen; i += 1) s = ready(advanceFactoryLobbyAttendant(s, A));
  expect(s.screen).toBe(screen);
  return s;
}

/** The first advance k >= 1 after the trigger tick at which `probe`, pressed alone, changes the conversation (the ROM key-poll's "first taken"). */
function firstTaken(afterTrigger: FactoryLobbyAttendantState, probe: AttendantInput): number {
  const base = [sig(afterTrigger)];
  const snaps = [afterTrigger];
  let s = afterTrigger;
  for (let i = 0; i < 300; i += 1) {
    s = advanceFactoryLobbyAttendant(s, NONE);
    base.push(sig(s));
    snaps.push(s);
  }
  for (let k = 1; k <= 250; k += 1) {
    let t = advanceFactoryLobbyAttendant(snaps[k - 1]!, probe);
    for (let d = 0; d < 6; d += 1) {
      if (sig(t) !== base[k + d]) return k;
      t = advanceFactoryLobbyAttendant(t, NONE);
    }
  }
  throw new Error("probe never taken");
}

const trigger = (from: FactoryLobbyAttendantState, input: AttendantInput = A) => advanceFactoryLobbyAttendant(ready(from), input);

describe("fla4: the save question is a script yesnobox (Task_HandleYesNoInput waits 5 task runs, a multichoice 2)", () => {
  it("level A -> the save question's A / B / DOWN are first taken at 80 (was 77); the menu still draws on the same frame", () => {
    const after = trigger(reach("level"));
    expect(firstTaken(after, A)).toBe(80);
    expect(firstTaken(after, B)).toBe(80);
    expect(firstTaken(after, DOWN)).toBe(80);
  });

  it("only the input gate moves: the save question's draw age is unchanged, its input age is 3 later", () => {
    expect(attendantMenuInputAge("saveQuestion")! - attendantMenuAppearAge("saveQuestion")!).toBe(3);
    expect(attendantMenuInputAge("ask")).toBe(attendantMenuAppearAge("ask"));
    expect(attendantMenuInputAge("level")).toBe(attendantMenuAppearAge("level"));
  });
});

describe("fla4: the save dialog's YES / NO takes its first key on its draw frame (no sProcessInputDelay)", () => {
  it("YES at the save question -> the save dialog's A / B / DOWN first taken at 41 (was 42)", () => {
    const after = trigger(reach("saveQuestion"));
    expect(firstTaken(after, A)).toBe(41);
    expect(firstTaken(after, B)).toBe(41);
    expect(firstTaken(after, DOWN)).toBe(41);
  });

  it("YES at the save dialog -> the overwrite question's A / B / DOWN first taken at 60 (was 61)", () => {
    const after = trigger(reach("saveInfo"));
    expect(firstTaken(after, A)).toBe(60);
    expect(firstTaken(after, B)).toBe(60);
    expect(firstTaken(after, DOWN)).toBe(60);
  });

  it("the save dialog's menus take input one frame before they draw; the draw age is unchanged", () => {
    expect(attendantMenuInputAge("saveInfo")! - attendantMenuAppearAge("saveInfo")!).toBe(-1);
    expect(attendantMenuInputAge("overwrite")! - attendantMenuAppearAge("overwrite")!).toBe(-1);
  });
});

describe("fla4: untouched gates stay at the ROM numbers", () => {
  it("welcome pages, ask, level and the farewells after ask / level / save question", () => {
    const open = createFactoryLobbyAttendantState(0);
    expect(firstTaken(open, A)).toBe(58);
    expect(firstTaken(trigger(reach("ask")), A)).toBe(68);
    expect(firstTaken(trigger(reach("ask"), B), A)).toBe(41);
    expect(firstTaken(trigger(reach("level"), B), A)).toBe(41);
    expect(firstTaken(trigger(reach("saveQuestion"), B), A)).toBe(41);
  });
});
