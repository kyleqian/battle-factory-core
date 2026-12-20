// rpa9: the engine side of REPLAY_BATTLE_ACTION (actionReplay.ts, tools/audio/romDecisionDriver.py `battle_action`). At the action menu the engine plays the same presses as the ROM driver,
// one per tick and never inside a message: the cursor to BAG (1) / RUN (3), A; BAG prints its message and the menu comes back by itself; RUN opens the forfeit question (input from its box on):
// NO is A on the default cursor, B is B, YES is UP then A. Each press is logged as the ROM driver's rows: the frame (from the first action-menu tick), the frames to the next press's
// input-ready tick (or the menu's return) and the LCG steps over them.
import { BAG_MESSAGE_RETURN_AT, FORFEIT_BOX_AT, FORFEIT_CLOSING_RETURN_AT } from "../../src/engine/battleCommandPresentation.ts";
import { lcgDistance } from "./gapReplay.ts";
import type { ActionPress, ActionRecord, BattleAction } from "./actionReplay.ts";

export const ACTION_CURSOR: Record<BattleAction, number> = { bag: 1, "run-no": 3, "run-b": 3, "run-yes": 3 };
const ACTION_CAP = 1500;

export interface ActionIO {
  /** one tick with these buttons held */
  step(buttons: readonly string[]): void;
  command(): any;
  frame(): number;
  ended(): boolean;
  rng(): number;
}

/** What the ROM's controller shows on the next tick: the action menu (HandleInputChooseAction), the forfeit question taking input (PlayerHandleYesNoInput), or neither. */
export function observeAction(p: any): { s: "action" | "yesno" | "other"; cursor: number } {
  if (!p) return { s: "other", cursor: 0 };
  const phase = p.lifecycle.phase;
  if (phase === "action-menu") return { s: "action", cursor: p.actionCursor };
  // bfx1: the tick that restores the menu already takes its key, as the forfeit question's tick that opens its box does
  if ((phase === "bag-message" && p.lifecycle.phaseElapsed + 1 >= BAG_MESSAGE_RETURN_AT) || (phase === "forfeit-closing" && p.lifecycle.phaseElapsed + 1 >= FORFEIT_CLOSING_RETURN_AT)) return { s: "action", cursor: p.actionCursor };
  if (phase === "forfeit-question" && p.lifecycle.phaseElapsed + 1 >= FORFEIT_BOX_AT) return { s: "yesno", cursor: p.forfeitCursor };
  return { s: "other", cursor: 0 };
}

export function playBattleAction(action: BattleAction, turn: number, io: ActionIO, probe?: number, firstDelay = 0): ActionRecord {
  const presses: ActionPress[] = [];
  const first = io.frame();
  const target = ACTION_CURSOR[action];
  let stage: "nav" | "sent" | "answered" = "nav";
  let left = false;
  let hold = false;
  let lastPress = 0;
  let probed: number | null = null;
  let pending: { stage: "menu" | "question"; key: string; frame: number; cursorBefore: number; rng: number } | null = null;
  const closePress = (final: boolean) => {
    if (pending === null) return;
    presses.push({ stage: pending.stage, key: pending.key, frame: pending.frame, cursorBefore: pending.cursorBefore,
      toNextInput: final ? null : io.frame() - first - pending.frame, draws: final ? null : lcgDistance(pending.rng, io.rng() >>> 0, 4000) });
    pending = null;
  };
  const press = (key: string, stg: "menu" | "question", cursor: number) => {
    closePress(false);
    pending = { stage: stg, key, frame: io.frame() - first, cursorBefore: cursor, rng: io.rng() >>> 0 };
    lastPress = io.frame();
    io.step([key]);
    hold = true;
  };
  let acceptedAtEnd: boolean | null = null;
  const rec = (end: ActionRecord["end"]): ActionRecord => ({ turn, action, presses, end, ...(probed === null ? {} : { probe: { n: probe!, frame: probed - first, accepted: acceptedAtEnd === true } }) });
  for (;;) {
    if (io.ended()) {
      closePress(true);
      return rec("forfeit");
    }
    if (hold) {
      hold = false;
      io.step([]);
      continue;
    }
    if (io.frame() - first > ACTION_CAP) return rec("stuck");
    const o = observeAction(io.command());
    // press-phase sweep (the ROM driver's `probe`): one LEFT `probe` ticks after the visit's last press, whatever the screen shows
    if (probe !== undefined && probed === null && (stage === "answered" || (stage === "sent" && action === "bag")) && io.frame() - lastPress === probe) {
      probed = io.frame();
      io.step(["LEFT"]);
      hold = true;
      continue;
    }
    if (o.s === "action") {
      if (stage === "nav") {
        if (presses.length === 0 && pending === null && io.frame() - first < firstDelay) {
          io.step([]);
          continue;
        }
        if (o.cursor === target) {
          stage = "sent";
          press("A", "menu", o.cursor);
        } else if ((o.cursor & 1) !== (target & 1)) press(target & 1 ? "RIGHT" : "LEFT", "menu", o.cursor);
        else press(target & 2 ? "DOWN" : "UP", "menu", o.cursor);
        continue;
      }
      if (left && (probe === undefined || (probed !== null && io.frame() - probed >= 3))) {
        closePress(false);
        acceptedAtEnd = (o.cursor & 1) === 0;
        return rec("return");
      }
      io.step([]);
      continue;
    }
    if (stage === "sent" && o.s === "yesno") {
      if (action === "run-b") {
        stage = "answered";
        left = false;
        press("B", "question", o.cursor);
        continue;
      }
      const wanted = action === "run-yes" ? 0 : 1;
      if (o.cursor !== wanted) {
        press(wanted === 0 ? "UP" : "DOWN", "question", o.cursor);
        continue;
      }
      stage = "answered";
      left = false;
      press("A", "question", o.cursor);
      if (action === "run-yes") {
        closePress(true);
        return rec("forfeit");
      }
      continue;
    }
    if (stage === "sent" || stage === "answered") left = true;
    io.step([]);
  }
}
