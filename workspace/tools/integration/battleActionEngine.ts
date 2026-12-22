// rpa9: the engine side of REPLAY_BATTLE_ACTION (actionReplay.ts, tools/audio/romDecisionDriver.py `battle_action`). At the action menu the engine plays the same presses as the ROM driver,
// one per tick and never inside a message: the cursor to BAG (1) / RUN (3), A; BAG prints its message and the menu comes back by itself; RUN opens the forfeit question (input from its box on):
// NO is A on the default cursor, B is B, YES is UP then A. Each press is logged as the ROM driver's rows: the frame (from the first action-menu tick), the frames to the next press's
// input-ready tick (or the menu's return) and the LCG steps over them.
import { BAG_MESSAGE_RETURN_AT, FORFEIT_BOX_AT, FORFEIT_CLOSING_RETURN_AT } from "../../src/engine/battleCommandPresentation.ts";
import { FIGHT_SUBMENU_CLOSE_DELAY } from "../../src/engine/battleMenu.ts";
import { lcgDistance } from "./gapReplay.ts";
import { MENU_PLANS, PROBE_READ_FRAMES, MOVE_B_ACTION, PARTY_PLANS, FORCED_PLANS, PARTY_CANCEL_SLOT, isForcedAction, TEXT_HOLD_STALL_FRAMES, TEXT_STRAY_KEYS, TEXT_STRAY_SPACING, isMenuAction, isPartyAction, type MenuAction, type TextAction, type ActionPress, type ActionRecord, type BattleAction, type PartyAction, type ForcedAction, type PartyScreen } from "./actionReplay.ts";
import { PARTY_SELECT_CANCEL_CLOSE_TOTAL_FRAMES, PARTY_SELECT_OPEN_INPUT_FRAMES } from "../../src/engine/battlePartySelect.ts";
import { advanceSummaryScreen } from "../../src/engine/summaryScreen.ts";

export const ACTION_CURSOR: Record<BattleAction, number> = { bag: 1, "run-no": 3, "run-b": 3, "run-yes": 3, "party-b": 2, "party-cancel": 2, "party-wander": 2, "party-sub-b": 2, "party-summary": 2, "summary-pages": 2, "summary-move": 2, "summary-mon": 2, "menu-wander": 0, "menu-b-start": 0, "move-b": 0, "text-hold-a": 0, "text-stray": 0, "forced-summary": 2, "forced-b": 2 };
const ACTION_CAP = 1500;

export interface ActionIO {
  /** one tick with these buttons held */
  step(buttons: readonly string[]): void;
  command(): any;
  frame(): number;
  ended(): boolean;
  rng(): number;
  /** rpa11: the engine's party selector (state.battlePartySelect), for the party visits */
  party?(): any;
  /** rpa12: one tick of a text turn with exactly these keys held (null: the harness's own message-dismiss keys); a key held since the previous such tick is no new key */
  turnStep?(keys: readonly string[] | null): void;
  /** rpa12: "segment.command" of the message the resolution presentation is on (presenting / awaiting its dismissal), else "" */
  messageKey?(): string;
  /** rpa13: the player's forced-replacement party list takes input (the player's Pokemon fainted in the turn) */
  forcedParty?(): boolean;
  /** rpa18: the engine's last ReadKeys saw a key held (a lost read leaves the press's read standing), as the ROM driver's any_key_held guard on the move select */
  readHeld?(): boolean;
}

/**
 * txp5b (ISSUES #254): the page key of the resolution presentation (`ActionIO.messageKey`): "segment.command" of the message it is on (presenting / awaiting its dismissal),
 * from the message's first glyph on. A message's `leadFrames` are rows before that glyph (`battleResolutionPresentation.ts` message command: the box stays as it was), and the
 * ROM page is the first glyph's screen frame, so a lead stamped at the command's entry put the engine page `leadFrames` early (the player's charge print after a modelled
 * action, `CHARGE_TURN_PLAYER_AFTER_ACTION_LEAD_ROWS`: Bounce 2180242 8, Fly 2180233 5). An empty box has no glyph and keeps its entry.
 */
export function resolutionMessagePageKey(res: any): string {
  if (!res || (res.lifecycle.phase !== "presenting" && res.lifecycle.phase !== "awaiting-message-dismiss")) return "";
  const command = res.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
  if (command?.type !== "message") return "";
  if (res.lifecycle.phase === "presenting" && (command.lines?.length ?? 0) > 0 && res.lifecycle.phaseElapsed < (command.leadFrames ?? 0)) return "";
  return `${res.segmentIndex}.${res.commandIndex}`;
}

function observeSummary(summary: any): { s: PartyScreen | "other"; cursor: number } {
  const st = advanceSummaryScreen(summary);
  if (st.moveSelect) return st.moveSelect.phase === "open" && st.moveSelect.elapsed >= 1 && !st.transition && st.isOpen ? { s: "msel", cursor: st.moveSelect.selectedMoveIndex } : { s: "other", cursor: 0 };
  if (st.transition || st.pageTransition || st.monTransition || !st.isOpen || st.inputLockTicks > 0) return { s: "other", cursor: 0 };
  return { s: "summary", cursor: SUMMARY_PAGE_INDEX[st.page]! * 8 + st.selectedSlot };
}

/** rpa14: the forced-replacement selector (state.battleForcedPartySelect, PartySelectState) as the ROM's party screens: list / SEND OUT window / summary; a message, the SEND OUT confirm or the summary's returns are "other". */
export function observeForced(s: any): { s: PartyScreen | "other"; cursor: number } {
  if (!s || s.sendOutElapsed !== null) return { s: "other", cursor: 0 };
  if (s.summary !== null) return observeSummary(s.summary);
  if (s.message !== null || s.summaryReturnLock !== undefined) return { s: "other", cursor: 0 };
  if (s.submenuOpen) return { s: "sub", cursor: s.actionCursor };
  return { s: "party", cursor: s.cursor === "cancel" ? PARTY_CANCEL_SLOT : s.cursor };
}

/** What the ROM's controller shows on the next tick: the action menu (HandleInputChooseAction), the forfeit question taking input (PlayerHandleYesNoInput), or neither. */
export function observeAction(p: any): { s: "action" | "yesno" | "other"; cursor: number } {
  if (!p) return { s: "other", cursor: 0 };
  const phase = p.lifecycle.phase;
  if (phase === "action-menu") return { s: "action", cursor: p.actionCursor };
  // bfx1: the tick that restores the menu already takes its key, as the forfeit question's tick that opens its box does
  if ((phase === "bag-message" && p.lifecycle.phaseElapsed + 1 >= BAG_MESSAGE_RETURN_AT) || (phase === "forfeit-closing" && p.lifecycle.phaseElapsed + 1 >= FORFEIT_CLOSING_RETURN_AT)) return { s: "action", cursor: p.actionCursor };
  // rpa12: B out of the fight menu: the tick that ends the closing span already takes the action menu's key, as above (move-b)
  if (phase === "fight-closing" && p.lifecycle.phaseElapsed + 1 >= FIGHT_SUBMENU_CLOSE_DELAY) return { s: "action", cursor: p.actionCursor };
  if (phase === "forfeit-question" && p.lifecycle.phaseElapsed + 1 >= FORFEIT_BOX_AT) return { s: "yesno", cursor: p.forfeitCursor };
  return { s: "other", cursor: 0 };
}

/** rpa12: the fight menu taking input (HandleInputChooseMove), not its SELECT swap prompt. */
export function observeMove(p: any): { s: "move" | "other"; cursor: number } {
  if (p && p.lifecycle.phase === "fight-menu" && !p.moveSwitch) return { s: "move", cursor: p.fightCursor };
  return { s: "other", cursor: 0 };
}

const SUMMARY_PAGE_INDEX: Record<string, number> = { info: 0, skills: 1, battleMoves: 2, contestMoves: 3 };
const PARTY_NAV_CAP = 8;

/** rpa11: what the engine's party flow takes on the next tick, as the ROM driver's party_screen reads it: the action menu (no selector), the row menu, the row's window, the summary screen
 * (the settled state the keys are applied to), or none. cursor: action cursor / slot (CANCEL 7) / window row / page * 8 + mon / move-select index (rpa14: msel, CANCEL 4). */
export function observeParty(p: any, party: any): { s: "action" | PartyScreen | "other"; cursor: number } {
  if (!party) {
    const o = observeAction(p);
    return o.s === "action" ? { s: "action", cursor: o.cursor } : { s: "other", cursor: 0 };
  }
  // pty1 (b): the tick that restores the action menu after the party menu's B / CANCEL already takes its key.
  if (party.outcome?.kind === "cancel" && party.closeElapsed !== null && party.closeElapsed + 1 >= PARTY_SELECT_CANCEL_CLOSE_TOTAL_FRAMES) return { s: "action", cursor: p?.actionCursor ?? 0 };
  if (party.outcome !== null) return { s: "other", cursor: 0 };
  if (party.summary !== null) return observeSummary(party.summary);
  if (party.openElapsed < PARTY_SELECT_OPEN_INPUT_FRAMES || party.message !== null || party.summaryReturnLock !== undefined) return { s: "other", cursor: 0 };
  if (party.submenuOpen) return { s: "sub", cursor: party.actionCursor };
  return { s: "party", cursor: party.cursor === "cancel" ? PARTY_CANCEL_SLOT : party.cursor };
}

/** rpa11: a party-menu visit (actionReplay.ts PARTY_PLANS), the engine's side of romDecisionDriver.py `party_action`. */
export function playPartyAction(action: PartyAction | ForcedAction, turn: number, io: ActionIO, probe?: number, openProbe?: readonly [number, number]): ActionRecord {
  const forced = isForcedAction(action);
  const presses: ActionPress[] = [];
  const first = io.frame();
  const plan = isForcedAction(action) ? FORCED_PLANS[action] : PARTY_PLANS[action];
  const target = ACTION_CURSOR[action];
  let stage: "nav" | "keys" | "done" = forced ? "keys" : "nav";
  let step = 0;
  let navs = 0;
  let wrong = 0;
  let left = forced;
  let hold = false;
  let lastPress = 0;
  let probed: number | null = null;
  let acceptedAtEnd = false;
  let openProbed: number | null = null;
  let openAccepted = false;
  let openSeen = false;
  let tag = "";
  let pending: { stage: ActionPress["stage"]; key: string; frame: number; cursorBefore: number; rng: number } | null = null;
  const closePress = () => {
    if (pending === null) return;
    presses.push({ stage: pending.stage, key: pending.key, frame: pending.frame, cursorBefore: pending.cursorBefore, toNextInput: io.frame() - first - pending.frame,
      draws: lcgDistance(pending.rng, io.rng() >>> 0, 4000), after: tag });
    pending = null;
  };
  const press = (key: string, stg: ActionPress["stage"], cursor: number) => {
    closePress();
    pending = { stage: stg, key, frame: io.frame() - first, cursorBefore: cursor, rng: io.rng() >>> 0 };
    lastPress = io.frame();
    io.step([key]);
    hold = true;
  };
  const rec = (end: ActionRecord["end"]): ActionRecord => ({ turn, action, presses, end, ...(probed === null ? {} : { probe: { n: probe!, frame: probed - first, accepted: acceptedAtEnd } }),
    ...(openProbed === null ? {} : { openProbe: { n: openProbe![0], step: openProbe![1], frame: openProbed - first, accepted: openAccepted } }) });
  for (;;) {
    if (io.ended()) return rec("stuck");
    if (hold) {
      hold = false;
      io.step([]);
      continue;
    }
    if (io.frame() - first > ACTION_CAP) return rec("stuck");
    if (probe !== undefined && probed === null && stage === "done" && io.frame() - lastPress === probe) {
      probed = io.frame();
      io.step(["RIGHT"]);
      hold = true;
      continue;
    }
    const seen = forced ? observeForced(io.party?.() ?? null) : observeParty(io.command(), io.party?.() ?? null);
    const o = seen.s === "msel" && io.readHeld?.() ? { s: "other" as const, cursor: 0 } : seen;
    if (o.s === "action") {
      tag = `action:${o.cursor}`;
      if (stage === "nav") {
        if (o.cursor === target) {
          stage = "keys";
          press("A", "menu", o.cursor);
        } else if (o.cursor & 1) press("LEFT", "menu", o.cursor);
        else press(o.cursor & 2 ? "UP" : "DOWN", "menu", o.cursor);
        continue;
      }
      if (left && stage === "keys") throw new Error(`party action ${action}: the action menu is back before the plan's last press`);
      if (left && stage === "done" && (probe === undefined || (probed !== null && io.frame() - probed >= 3))) {
        closePress();
        acceptedAtEnd = (o.cursor & 1) !== (target & 1);
        return rec("return");
      }
      io.step([]);
      continue;
    }
    if (stage !== "nav") left = true;
    if (o.s !== "other") tag = `${o.s}:${o.cursor}`;
    if (forced && stage === "done" && o.s === "party") {
      closePress();
      return rec("party");
    }
    const probing = openProbe !== undefined && stage === "keys" && step === openProbe[1] + 1 && openProbed === null;
    if (probing && io.frame() - lastPress === openProbe![0]) {
      openProbed = io.frame();
      io.step(["DOWN"]);
      hold = true;
      continue;
    }
    if ((o.s === "party" || o.s === "sub") && openProbed !== null && !openSeen) {
      openSeen = true;
      openAccepted = o.cursor !== 0;
    }
    if (o.s === "other" || stage !== "keys" || probing) {
      io.step([]);
      continue;
    }
    if (step < plan.length && plan[step]![0] !== o.s) {
      wrong += 1;
      if (wrong >= 30) throw new Error(`party action ${action}: the ${o.s} screen takes input but step ${step} of the plan is on the ${plan[step]![0]} screen`);
      io.step([]);
      continue;
    }
    wrong = 0;
    let sent = false;
    while (!sent && step < plan.length && plan[step]![0] === o.s) {
      const key = plan[step]![1];
      if (key.startsWith("@")) {
        const to = key === "@cancel" ? PARTY_CANCEL_SLOT : Number(key.slice(1));
        if (o.cursor === to) {
          step += 1;
          continue;
        }
        if (navs >= PARTY_NAV_CAP) throw new Error(`party action ${action}: the party cursor did not reach ${key}`);
        navs += 1;
        press(to > o.cursor || to === PARTY_CANCEL_SLOT ? "DOWN" : "UP", o.s, o.cursor);
      } else {
        step += 1;
        if (step === plan.length) stage = "done";
        press(key, o.s, o.cursor);
      }
      sent = true;
    }
    if (!sent) io.step([]);
  }
}

/** rpa12 menu-wander / menu-b-start: the plan's keys at the action menu, one per input-ready tick, the engine's side of romDecisionDriver.py `menu_action`. */
function playMenuVisit(action: MenuAction, turn: number, io: ActionIO): ActionRecord {
  const presses: ActionPress[] = [];
  const first = io.frame();
  const plan = MENU_PLANS[action];
  let step = 0;
  let hold = false;
  let tag = "";
  let pending: { key: string; frame: number; cursorBefore: number; rng: number } | null = null;
  const closePress = () => {
    if (pending === null) return;
    presses.push({ stage: "menu", key: pending.key, frame: pending.frame, cursorBefore: pending.cursorBefore, toNextInput: io.frame() - first - pending.frame, draws: lcgDistance(pending.rng, io.rng() >>> 0, 4000), after: tag });
    pending = null;
  };
  for (;;) {
    if (io.ended()) return { turn, action, presses, end: "stuck" };
    if (hold) {
      hold = false;
      io.step([]);
      continue;
    }
    if (io.frame() - first > ACTION_CAP) return { turn, action, presses, end: "stuck" };
    const o = observeAction(io.command());
    if (o.s !== "action") {
      io.step([]);
      continue;
    }
    tag = `action:${o.cursor}`;
    if (step >= plan.length) {
      closePress();
      return { turn, action, presses, end: "return" };
    }
    const key = plan[step]!;
    step += 1;
    closePress();
    pending = { key, frame: io.frame() - first, cursorBefore: o.cursor, rng: io.rng() >>> 0 };
    io.step([key]);
    hold = true;
  }
}

/** rpa12 move-b: FIGHT, B at the first input-ready tick of the fight menu; over when the action menu takes input again (romDecisionDriver.py `move_b_action`). */
function playMoveB(turn: number, io: ActionIO, probe?: number): ActionRecord {
  const action: BattleAction = MOVE_B_ACTION;
  let lastPress = 0;
  let probed: number | null = null;
  let accepted: boolean | null = null;
  const presses: ActionPress[] = [];
  const first = io.frame();
  let stage: "nav" | "sent" | "back" = "nav";
  let left = false;
  let hold = false;
  let tag = "";
  let pending: { stage: ActionPress["stage"]; key: string; frame: number; cursorBefore: number; rng: number } | null = null;
  const closePress = () => {
    if (pending === null) return;
    presses.push({ stage: pending.stage, key: pending.key, frame: pending.frame, cursorBefore: pending.cursorBefore, toNextInput: io.frame() - first - pending.frame, draws: lcgDistance(pending.rng, io.rng() >>> 0, 4000), after: tag });
    pending = null;
  };
  const press = (key: string, stg: ActionPress["stage"], cursor: number) => {
    closePress();
    pending = { stage: stg, key, frame: io.frame() - first, cursorBefore: cursor, rng: io.rng() >>> 0 };
    lastPress = io.frame();
    io.step([key]);
    hold = true;
  };
  const rec = (end: ActionRecord["end"]): ActionRecord => ({ turn, action, presses, end, ...(accepted === null ? {} : { probe: { n: probe!, frame: probed! - first, accepted } }) });
  for (;;) {
    if (io.ended()) return rec("stuck");
    if (hold) {
      hold = false;
      io.step([]);
      continue;
    }
    if (io.frame() - first > ACTION_CAP) return rec("stuck");
    if (probe !== undefined && stage === "sent" && probed === null && io.frame() - lastPress === probe) {
      probed = io.frame();
      io.step(["RIGHT"]);
      hold = true;
      continue;
    }
    const o = observeAction(io.command());
    if (o.s === "action") {
      tag = `action:${o.cursor}`;
      if (stage === "nav") {
        if (o.cursor === 0) {
          stage = "sent";
          press("A", "menu", o.cursor);
        } else if (o.cursor & 1) press("LEFT", "menu", o.cursor);
        else press("UP", "menu", o.cursor);
        continue;
      }
      if (stage === "back" && left) {
        closePress();
        return rec("return");
      }
      io.step([]);
      continue;
    }
    if (stage === "sent" || stage === "back") left = true;
    const m = observeMove(io.command());
    if (m.s === "move" && stage === "sent") {
      tag = `move:${m.cursor}`;
      if (probe !== undefined && (probed === null || io.frame() - probed < PROBE_READ_FRAMES)) {
        io.step([]);
        continue;
      }
      if (probe !== undefined) accepted = m.cursor !== 0;
      stage = "back";
      left = false;
      press("B", "move", m.cursor);
      continue;
    }
    io.step([]);
  }
}

/** rpa12 text-hold-a / text-stray: the turn after the move's A, up to the tick the next action menu takes input (romDecisionDriver.py `text_step`). The caller pressed the A on the tick before `first`
 * (`first` = io.frame() as it was before that tick); this fills `rec` with the rows, the pages (ticks a message starts), the stalls and menuReady. */
export function playTextTurn(mode: TextAction, io: ActionIO, rec: ActionRecord, first: number, aRng: number, probe?: number): void {
  const step = io.turnStep!;
  const pages: number[] = [];
  const stalls: number[] = [];
  let pending: { stage: ActionPress["stage"]; key: string; frame: number; rng: number } | null = mode === "text-hold-a" ? { stage: "text", key: "A", frame: 0, rng: aRng } : null;
  let prevKey = "";
  let idle = 0;
  let stray = 0;
  let left = false;
  let ready: { rel: number; after: string; rng: number } | null = null;
  const closeRow = (final: boolean, after?: string) => {
    if (pending === null) return;
    rec.presses.push({ stage: pending.stage, key: pending.key, frame: pending.frame, cursorBefore: 0, toNextInput: io.frame() - first - pending.frame, draws: lcgDistance(pending.rng, io.rng() >>> 0, 4000),
      after: after ?? (final ? `action:${observeAction(io.command()).cursor}` : "text") });
    pending = null;
  };
  rec.pages = pages;
  rec.stalls = stalls;
  for (;;) {
    const rel = io.frame() - first;
    if (rec.probe !== undefined && rec.probe.accepted === (null as unknown as boolean) && rel === rec.probe.frame + PROBE_READ_FRAMES) rec.probe.accepted = (observeAction(io.command()).cursor & 1) === 1;
    if (io.ended()) {
      pending = null;
      rec.menuReady = null;
      rec.end = "outcome";
      return;
    }
    if (rel > ACTION_CAP) {
      rec.end = "stuck";
      return;
    }
    const o = observeAction(io.command());
    if (o.s === "other" && observeMove(io.command()).s !== "move") left = true;
    if (left && ready === null && io.forcedParty?.() === true) {
      // rpa13: the turn knocked out the player's Pokemon: its forced switch menu is the turn's end (the round's own switch decision plays it), as romDecisionDriver.py `text_end(party=True)`
      closeRow(true, "party");
      rec.menuReady = null;
      rec.end = "party";
      return;
    }
    if (o.s === "action" && left) {
      if (ready === null) ready = { rel, after: `action:${o.cursor}`, rng: io.rng() >>> 0 };
      if (probe === undefined || rel > probe + PROBE_READ_FRAMES || (rec.probe !== undefined && rec.probe.accepted !== (null as unknown as boolean))) {
        if (pending !== null) {
          rec.presses.push({ stage: pending.stage, key: pending.key, frame: pending.frame, cursorBefore: 0, toNextInput: ready.rel - pending.frame, draws: lcgDistance(pending.rng, ready.rng, 4000), after: ready.after });
          pending = null;
        }
        rec.menuReady = ready.rel;
        return;
      }
      if (rel === probe && rec.probe === undefined) {
        rec.probe = { n: probe, frame: rel, accepted: null as unknown as boolean };
        step(["RIGHT"]);
      } else step([]);
      continue;
    }
    if (process.env.ROM_REPLAY_TEXT_TRACE === "1") {
      const cp: any = io.command();
      (rec as any).trace = [...((rec as any).trace ?? []), [rel, cp?.lifecycle.phase ?? null, cp?.lifecycle.phaseElapsed ?? null, io.messageKey!(), (io as any).resPhase?.() ?? null, io.rng() >>> 0]];
    }
    const key = io.messageKey!();
    if (key !== "" && key !== prevKey) {
      pages.push(rel);
      idle = 0;
    } else idle += 1;
    prevKey = key;
    const sweep = probe !== undefined && rec.probe === undefined && rel === probe;
    if (sweep) rec.probe = { n: probe!, frame: rel, accepted: null as unknown as boolean };
    if (mode === "text-hold-a") {
      if (idle > TEXT_HOLD_STALL_FRAMES) {
        idle = 0;
        stalls.push(rel);
        step(sweep ? ["RIGHT"] : []);
      } else step(sweep ? ["A", "RIGHT"] : ["A"]);
      continue;
    }
    if (pages.length > 0 && stray < TEXT_STRAY_KEYS.length && rel - pages[0]! >= TEXT_STRAY_SPACING * stray) {
      const k = TEXT_STRAY_KEYS[stray]!;
      stray += 1;
      closeRow(false);
      pending = { stage: "text", key: k, frame: rel, rng: io.rng() >>> 0 };
      step(sweep ? [k, "RIGHT"] : [k]);
      continue;
    }
    step(sweep ? ["RIGHT"] : null);
  }
}

export function playBattleAction(action: BattleAction, turn: number, io: ActionIO, probe?: number, firstDelay = 0, openProbe?: readonly [number, number]): ActionRecord {
  if (isPartyAction(action)) return playPartyAction(action, turn, io, probe, openProbe);
  if (isMenuAction(action)) return playMenuVisit(action, turn, io);
  if (action === MOVE_B_ACTION) return playMoveB(turn, io, probe);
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
