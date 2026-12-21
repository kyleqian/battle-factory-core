import { describe, expect, it } from "vitest";
import { INITIAL_KEY_REPEAT_STATE, createKeyRepeatState, parseButtonMode, readKeys, remapHeld, type KeyRepeatState } from "../src/engine/keyRepeat.ts";

function press(button: "RIGHT" | "LEFT", frames: number, state: KeyRepeatState) {
  const fires: number[] = [];
  for (let i = 1; i <= frames; i += 1) {
    const { newAndRepeatedKeys, next } = readKeys(new Set([button]), state);
    if (newAndRepeatedKeys.has(button)) fires.push(i);
    state = next;
  }
  return { fires, state };
}

describe("keyRepeat (reference/pokeemerald src/main.c ReadKeys)", () => {
  it("fires JOY_NEW immediately on the press frame", () => {
    const { newKeys, newAndRepeatedKeys } = readKeys(new Set(["RIGHT"]), INITIAL_KEY_REPEAT_STATE);
    expect(newKeys.has("RIGHT")).toBe(true);
    expect(newAndRepeatedKeys.has("RIGHT")).toBe(true);
  });

  it("does not repeat while released", () => {
    const { newAndRepeatedKeys } = readKeys(new Set(), INITIAL_KEY_REPEAT_STATE);
    expect(newAndRepeatedKeys.size).toBe(0);
  });

  it("repeats a held button for the first time on tick 41, then every 5 ticks (start=40, continue=5)", () => {
    const { fires } = press("RIGHT", 60, INITIAL_KEY_REPEAT_STATE);
    expect(fires).toEqual([1, 41, 46, 51, 56]);
  });

  it("resets the repeat counter when the button is released and re-pressed", () => {
    const first = press("RIGHT", 10, INITIAL_KEY_REPEAT_STATE); // well short of the first repeat
    const released = readKeys(new Set(), first.state);
    const second = press("RIGHT", 41, released.next);
    // Re-press starts a fresh JOY_NEW + a fresh 40-tick countdown to repeat.
    expect(second.fires).toEqual([1, 41]);
  });

  it("does not repeat a fresh, different button combination on the change frame", () => {
    const held = press("RIGHT", 5, INITIAL_KEY_REPEAT_STATE);
    const switched = readKeys(new Set(["LEFT"]), held.state);
    expect(switched.newKeys.has("LEFT")).toBe(true);
    expect(switched.newAndRepeatedKeys.has("LEFT")).toBe(true);
    expect(switched.newAndRepeatedKeys.has("RIGHT")).toBe(false);
  });
});

// btn1 (ISSUES #246): the canonical save's L = A button mode (main.c:281-287, after the repeat logic).
describe("keyRepeat L = A button mode (btn1, ReadKeys main.c:281; btn2: chosen per state)", () => {
  const L_EQUALS_A_STATE = createKeyRepeatState("lEqualsA");
  const step = (buttons: string[], state: KeyRepeatState) => readKeys(new Set(buttons as never[]), state);

  it("a new L press is a new A press (JOY_NEW(A)) and stays a new L press", () => {
    const f = step(["L"], L_EQUALS_A_STATE);
    expect(f.newKeys.has("A")).toBe(true);
    expect(f.newKeys.has("L")).toBe(true);
  });

  it("a held L is a held A (JOY_HELD(A)) but only a new L press is a new A press", () => {
    let f = step(["L"], L_EQUALS_A_STATE);
    expect(f.heldKeys.has("A")).toBe(true);
    f = step(["L"], f.next);
    expect(f.heldKeys.has("A")).toBe(true);
    expect(f.newKeys.has("A")).toBe(false);
    expect(step(["R"], L_EQUALS_A_STATE).heldKeys.has("A")).toBe(false);
    expect(step(["A"], L_EQUALS_A_STATE).heldKeys.has("A")).toBe(true);
  });

  it("a plain A press is unchanged and L adds nothing else", () => {
    const f = step(["A"], L_EQUALS_A_STATE);
    expect([...f.newKeys]).toEqual(["A"]);
    const g = step(["L", "A"], L_EQUALS_A_STATE);
    expect([...g.newKeys].sort()).toEqual(["A", "L"]);
    const h = step(["R"], L_EQUALS_A_STATE);
    expect([...h.newKeys]).toEqual(["R"]);
  });

  it("JOY_REPEAT is never remapped: a new L press is not a repeated A", () => {
    const f = step(["L"], L_EQUALS_A_STATE);
    expect(f.newAndRepeatedKeys.has("A")).toBe(false);
    expect(f.newAndRepeatedKeys.has("L")).toBe(true);
  });

  it("ROM BUG: while L is held alone the repeat counter resets every frame, so a held D-pad never repeats", () => {
    let state = L_EQUALS_A_STATE;
    const fires: number[] = [];
    for (let i = 1; i <= 120; i += 1) {
      const f = step(["L", "RIGHT"], state);
      if (f.newAndRepeatedKeys.has("RIGHT") && i > 1) fires.push(i);
      state = f.next;
    }
    expect(fires).toEqual([]);
    expect(state.keyRepeatCounter).toBe(40);
  });

  it("L + A held together repeats like any held combination (remapped held set equals the raw input)", () => {
    let state = L_EQUALS_A_STATE;
    const fires: number[] = [];
    for (let i = 1; i <= 60; i += 1) {
      const f = step(["L", "A", "RIGHT"], state);
      if (f.newAndRepeatedKeys.has("RIGHT")) fires.push(i);
      state = f.next;
    }
    expect(fires).toEqual([1, 41, 46, 51, 56]);
  });

  it("repeat of the held D-pad resumes at once after L is released", () => {
    let state = step(["L", "RIGHT"], L_EQUALS_A_STATE).next;
    state = step(["RIGHT"], state).next; // the change frame resets the counter to 40
    const fires: number[] = [];
    for (let i = 1; i <= 50; i += 1) {
      const f = step(["RIGHT"], state);
      if (f.newAndRepeatedKeys.has("RIGHT")) fires.push(i);
      state = f.next;
    }
    expect(fires).toEqual([40, 45, 50]);
  });
});

// btn2: the website's NORMAL mode is the default; the mode rides in the state and survives every tick.
describe("keyRepeat NORMAL button mode (btn2, the default)", () => {
  const step = (buttons: string[], state: KeyRepeatState) => readKeys(new Set(buttons as never[]), state);

  it("the initial state and createKeyRepeatState() are NORMAL", () => {
    expect(INITIAL_KEY_REPEAT_STATE.buttonMode).toBe("normal");
    expect(createKeyRepeatState().buttonMode).toBe("normal");
    expect(createKeyRepeatState("lEqualsA").buttonMode).toBe("lEqualsA");
  });

  it("L is a plain L: no A in newKeys or heldKeys, whether new or held", () => {
    let f = step(["L"], INITIAL_KEY_REPEAT_STATE);
    expect([...f.newKeys]).toEqual(["L"]);
    expect([...f.heldKeys]).toEqual(["L"]);
    f = step(["L"], f.next);
    expect(f.newKeys.size).toBe(0);
    expect(f.heldKeys.has("A")).toBe(false);
  });

  it("held L + D-pad repeats like any held combination (no ROM repeat bug in NORMAL)", () => {
    let state = INITIAL_KEY_REPEAT_STATE;
    const fires: number[] = [];
    for (let i = 1; i <= 60; i += 1) {
      const f = step(["L", "RIGHT"], state);
      if (f.newAndRepeatedKeys.has("RIGHT")) fires.push(i);
      state = f.next;
    }
    expect(fires).toEqual([1, 41, 46, 51, 56]);
  });

  it("remapHeld follows the mode argument", () => {
    const raw = new Set(["L"] as const);
    expect(remapHeld(raw, "normal").has("A")).toBe(false);
    expect(remapHeld(raw, "lEqualsA").has("A")).toBe(true);
  });

  it("the mode survives every tick, including ticks with no keys", () => {
    for (const mode of ["normal", "lEqualsA"] as const) {
      let state = createKeyRepeatState(mode);
      for (const buttons of [[], ["L"], ["L", "A"], ["DOWN"], []]) state = step(buttons, state).next;
      expect(state.buttonMode).toBe(mode);
    }
  });

  it("parseButtonMode: absent is NORMAL, unknown names throw", () => {
    expect(parseButtonMode(undefined)).toBe("normal");
    expect(parseButtonMode("normal")).toBe("normal");
    expect(parseButtonMode("lEqualsA")).toBe("lEqualsA");
    expect(() => parseButtonMode("l=a")).toThrow(/buttonMode/);
  });
});
