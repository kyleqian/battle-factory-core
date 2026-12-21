// Reproduces reference/pokeemerald's src/main.c ReadKeys() key-repeat model
// exactly (JOY_NEW / JOY_REPEAT semantics), since the draft screen's cursor
// and menu navigation are driven by JOY_NEW(A_BUTTON)/JOY_REPEAT(DPAD_*).
//
// main.c: gKeyRepeatStartDelay = 40, gKeyRepeatContinueDelay = 5.
// Each frame: newKeysRaw = keyInput & ~heldKeysRaw (per-bit, edge-triggered).
// If the *entire* held combination is unchanged from the previous frame,
// keyRepeatCounter decrements; when it hits 0, newAndRepeatedKeys is set to
// the full current keyInput and the counter resets to the continue delay.
// Any change (including releasing to nothing) resets the counter to the
// start delay. This one counter is shared across all buttons (not per-key).
//
// btn1 (ISSUES #246): the canonical oracle save has optionsButtonMode =
// OPTIONS_BUTTON_MODE_L_EQUALS_A (SaveBlock2 + 0x13 = 2, read on both oracle
// profiles), so in that mode ReadKeys remaps L to A AFTER the repeat logic: JOY_NEW(L) adds A
// to newKeys, JOY_HELD(L) adds A to heldKeys. The ROM's own BUG comment applies
// as is: the repeat test compares the raw input with the previous frame's
// REMAPPED heldKeys (held L alone resets the counter every frame; L + A does
// not), and newAndRepeatedKeys is never remapped.
//
// btn2: the mode is chosen when a session / engine state is created and lives in
// KeyRepeatState (every tick carries it forward). The default is "normal" (the
// website: L is no A); the oracle comparisons ask for "lEqualsA" explicitly.

import type { GbaButton } from "../input.ts";

const REPEAT_START_DELAY = 40;
const REPEAT_CONTINUE_DELAY = 5;

/** SaveBlock2 optionsButtonMode: "normal" = 0 (the website), "lEqualsA" = 2 (OPTIONS_BUTTON_MODE_L_EQUALS_A, the oracle's canonical save). */
export type ButtonMode = "normal" | "lEqualsA";

export interface KeyRepeatState {
  heldKeysRaw: ReadonlySet<GbaButton>;
  keyRepeatCounter: number;
  buttonMode: ButtonMode;
}

export interface KeyFrame {
  /** JOY_NEW: buttons newly pressed this frame (edge-triggered, per-bit). */
  newKeys: ReadonlySet<GbaButton>;
  /** JOY_REPEAT: newKeys, plus the full held set on the frame the repeat counter fires. */
  newAndRepeatedKeys: ReadonlySet<GbaButton>;
  /** JOY_HELD: the buttons held this frame after the L = A remap (gMain.heldKeys). */
  heldKeys: ReadonlySet<GbaButton>;
  next: KeyRepeatState;
}

export const INITIAL_KEY_REPEAT_STATE: KeyRepeatState = {
  heldKeysRaw: new Set(),
  keyRepeatCounter: REPEAT_START_DELAY,
  buttonMode: "normal",
};

export function createKeyRepeatState(buttonMode: ButtonMode = "normal"): KeyRepeatState {
  return buttonMode === "normal" ? INITIAL_KEY_REPEAT_STATE : { ...INITIAL_KEY_REPEAT_STATE, buttonMode };
}

/** Whether an untrusted value (a trace field, a URL parameter) names a button mode; absent means "normal". */
export function parseButtonMode(value: unknown, what = "buttonMode"): ButtonMode {
  if (value === undefined || value === null || value === "normal") return "normal";
  if (value === "lEqualsA") return "lEqualsA";
  throw new Error(`${what} must be "normal" or "lEqualsA", got ${String(value)}`);
}

function setsEqual(a: ReadonlySet<GbaButton>, b: ReadonlySet<GbaButton>): boolean {
  if (a.size !== b.size) return false;
  for (const v of a) {
    if (!b.has(v)) return false;
  }
  return true;
}

/** gMain.heldKeys: the raw held set, plus A while L is held in the L = A mode. */
export function remapHeld(raw: ReadonlySet<GbaButton>, buttonMode: ButtonMode): ReadonlySet<GbaButton> {
  if (buttonMode !== "lEqualsA" || !raw.has("L") || raw.has("A")) return raw;
  return new Set<GbaButton>([...raw, "A"]);
}

export function readKeys(buttons: ReadonlySet<GbaButton>, prev: KeyRepeatState): KeyFrame {
  const newKeysRaw = new Set<GbaButton>();
  for (const b of buttons) {
    if (!prev.heldKeysRaw.has(b)) newKeysRaw.add(b);
  }

  let newAndRepeatedKeys: ReadonlySet<GbaButton> = newKeysRaw;
  let keyRepeatCounter = prev.keyRepeatCounter;

  if (buttons.size > 0 && setsEqual(buttons, remapHeld(prev.heldKeysRaw, prev.buttonMode))) {
    keyRepeatCounter -= 1;
    if (keyRepeatCounter === 0) {
      newAndRepeatedKeys = new Set(buttons);
      keyRepeatCounter = REPEAT_CONTINUE_DELAY;
    }
  } else {
    keyRepeatCounter = REPEAT_START_DELAY;
  }

  const newKeys = new Set<GbaButton>(newKeysRaw);
  if (prev.buttonMode === "lEqualsA" && newKeysRaw.has("L")) newKeys.add("A");

  return {
    newKeys,
    newAndRepeatedKeys,
    heldKeys: remapHeld(buttons, prev.buttonMode),
    next: { heldKeysRaw: new Set(buttons), keyRepeatCounter, buttonMode: prev.buttonMode },
  };
}

export function hasButton(keys: ReadonlySet<GbaButton>, button: GbaButton): boolean {
  return keys.has(button);
}
