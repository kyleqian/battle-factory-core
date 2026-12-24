// opt1 (Kyle, 2026-12-24: "option to turn off game animations"): the BATTLE SCENE option changed while a challenge is going on, from
// the next battle. The change has to be part of the input trace, because the scene decides how many frames a battle takes and so how
// far the RNG runs: a replay without it would leave the game that was played. So the host says it with buttons no player can press: one
// frame of all four D-pad directions with L, R and SELECT (animations on) or START (off). A real D-pad cannot hold two opposite
// directions, and a keyboard would need all seven keys at once. The trace format, its uploads and `replayChallenge` need nothing new.
//
// The frame is a command and no input: the game reads the buttons of the frame before again (`tick` in core.ts), so a held key stays
// held. The option itself is the ROM's (SaveBlock2 optionsBattleSceneOff); the ROM changes it in the Lobby's START menu, this in any
// screen, taking effect where no battle is running (`withNextBattleScene`).
import type { GbaButton } from "../input.ts";

export type HostBattleScene = "on" | "off";

const CHORD_BASE: readonly GbaButton[] = ["UP", "DOWN", "LEFT", "RIGHT", "L", "R"];

export const BATTLE_SCENE_CHORDS: Readonly<Record<HostBattleScene, ReadonlySet<GbaButton>>> = Object.freeze({
  on: new Set<GbaButton>([...CHORD_BASE, "SELECT"]),
  off: new Set<GbaButton>([...CHORD_BASE, "START"]),
});

/** The battle scene a frame's buttons ask for, or null for ordinary input. Exactly the chord: one more button (A, B) is ordinary input. */
export function hostBattleSceneCommand(buttons: ReadonlySet<GbaButton>): HostBattleScene | null {
  if (buttons.size !== CHORD_BASE.length + 1) return null;
  for (const button of CHORD_BASE) if (!buttons.has(button)) return null;
  return buttons.has("SELECT") ? "on" : buttons.has("START") ? "off" : null;
}
