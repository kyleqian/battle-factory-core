// fla3 (docs/parity-mac/fade-input-audit.md, L3): the Lobby's own YES / NO boxes after a round. ROM numbers are first-taken frames from the key-poll
// (tools/probe/romKeyPoll.py on a round-end state of REPLAY_LOBBY seed 7300003; the gate counts frames from the A that releases the prompt's `\l`).
import { describe, expect, it } from "vitest";
import type { BattlePresentationCommand } from "../src/engine/battlePresentation.ts";
import {
  advanceFactoryTerminalPresentation,
  createFactoryTerminalLossPresentation,
  createFactoryTerminalRoundWonPresentation,
  type FactoryTerminalPresentationState,
} from "../src/engine/factoryTerminalPresentation.ts";

type TerminalInput = Parameters<typeof advanceFactoryTerminalPresentation>[1];

const LOSS = { type: "roundLost", commandId: 1, battleIndex: 0 } as const;
const WON = { type: "roundCompleted", commandId: 1, battleIndex: 6, opponent: {} } as unknown as Extract<
  BattlePresentationCommand,
  { readonly type: "roundCompleted" }
>;

function idleTo<T extends FactoryTerminalPresentationState>(state: T, age: number): T {
  let s = state;
  while (s.age < age) s = advanceFactoryTerminalPresentation(s, {}) as T;
  return s;
}

function pressUntil<T extends FactoryTerminalPresentationState>(state: T, input: TerminalInput, done: (s: T) => boolean): T {
  let s = state;
  for (let i = 0; i < 6000 && !done(s); i += 1) s = advanceFactoryTerminalPresentation(s, i % 2 === 1 ? input : {}) as T;
  if (!done(s)) throw new Error("terminal gate never reached");
  return s;
}

/** The first frame after the trigger at which `probe` changes `read(state)` (the ROM key-poll's "first taken k"). */
function firstTaken<T extends FactoryTerminalPresentationState>(trigger: T, probe: TerminalInput, read: (s: T) => unknown, from: number): number {
  const base = read(trigger);
  for (let k = from; k < from + 120; k += 1) {
    const s = advanceFactoryTerminalPresentation(idleTo(trigger, trigger.age + k - 1), probe) as T;
    if (read(s) !== base) return k;
  }
  throw new Error("probe never taken");
}

describe("fla3: the record question's YES / NO box takes its first key like the ROM", () => {
  it("loss route: A releases the question, UP / B / A are first taken 24 frames later (was 25)", () => {
    const released = pressUntil(createFactoryTerminalLossPresentation(LOSS), { pressedA: true }, (s) => s.recordPromptReleaseAge !== null);
    expect(released.recordPromptReleaseAge).toBe(released.age);
    expect(firstTaken(released, { pressedUp: true }, (s) => s.recordMenuCursor, 1)).toBe(24);
    expect(firstTaken(released, { pressedB: true }, (s) => s.recordChoice, 1)).toBe(24);
    expect(firstTaken(released, { pressedA: true }, (s) => s.recordChoice, 1)).toBe(24);
  });

  it("won route stays at 24", () => {
    const released = pressUntil(createFactoryTerminalRoundWonPresentation(WON), { pressedA: true }, (s) => s.recordPromptReleaseAge !== null);
    expect(firstTaken(released, { pressedUp: true }, (s) => s.recordMenuCursor, 1)).toBe(24);
  });
});

function choose<T extends FactoryTerminalPresentationState>(released: T, cursorUp: boolean): T {
  let s = idleTo(released, released.age + 23);
  if (cursorUp) {
    s = advanceFactoryTerminalPresentation(s, { pressedUp: true }) as T;
    s = idleTo(s, s.age + 4);
  }
  return advanceFactoryTerminalPresentation(s, { pressedA: true }) as T;
}

describe("fla3: the loss route's farewell and recorded message take their first key like the ROM", () => {
  const released = () => pressUntil(createFactoryTerminalLossPresentation(LOSS), { pressedA: true }, (s) => s.recordPromptReleaseAge !== null);

  it("NO: the farewell's A / B is first taken 41 frames after the choice (was 39)", () => {
    const chosen = choose(released(), false);
    expect(chosen.recordChoice).toBe("no");
    expect(firstTaken(chosen, { pressedA: true }, (s) => s.declineDismissAge, 1)).toBe(41);
    expect(firstTaken(chosen, { pressedB: true }, (s) => s.declineDismissAge, 1)).toBe(41);
  });

  it("YES: the recorded message is first taken at 73 (was 70), then the farewell at 41 after its dismiss", () => {
    const chosen = choose(released(), true);
    expect(chosen.recordChoice).toBe("yes");
    expect(firstTaken(chosen, { pressedA: true }, (s) => s.recordSavedDismissAge, 1)).toBe(73);
    const dismissed = advanceFactoryTerminalPresentation(idleTo(chosen, chosen.age + 89), { pressedA: true });
    expect(dismissed.recordSavedDismissAge).not.toBeNull();
    expect(firstTaken(dismissed, { pressedA: true }, (s) => s.declineDismissAge, 1)).toBe(41);
  });
});

describe("fla3: the won route's tail matches the same ROM gates", () => {
  const released = () => pressUntil(createFactoryTerminalRoundWonPresentation(WON), { pressedA: true }, (s) => s.recordPromptReleaseAge !== null);

  it("NO farewell 41; YES recorded message 73 (was 74), then the farewell at 41", () => {
    const no = choose(released(), false);
    expect(firstTaken(no, { pressedA: true }, (s) => s.declineDismissAge, 1)).toBe(41);
    const yes = choose(released(), true);
    expect(firstTaken(yes, { pressedA: true }, (s) => s.recordSavedDismissAge, 1)).toBe(73);
    const dismissed = advanceFactoryTerminalPresentation(idleTo(yes, yes.age + 89), { pressedA: true });
    expect(firstTaken(dismissed, { pressedA: true }, (s) => s.declineDismissAge, 1)).toBe(41);
  });
});

