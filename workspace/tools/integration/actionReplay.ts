// rpa9: player actions no round replay drove yet, pure side (no oracle, no engine): the option parsers, the GO ON variant plans (mirrored in tools/audio/romGoonVariant.py, pinned by
// tests/rpa9ActionReplay.test.ts) and the rows that compare a ROM log with the engine's. REPLAY_GOON_VARIANT=N:wander|b|rest-no|retire-no|record-yes and
// REPLAY_BATTLE_ACTION=N:T:bag|run-no|run-b|run-yes (docs/parity-mac/round-replay.md, "Player actions: the GO ON menu variants, BAG and RUN").

export const GOON_VARIANTS = ["wander", "b", "rest-no", "retire-no", "record-yes"] as const;
export type GoonVariant = (typeof GOON_VARIANTS)[number];
export interface GoonVariantEntry {
  battle: number;
  variant: GoonVariant;
}

/** `N:variant[,N:variant...]` (0-based battle over the run, each battle once). */
export function parseGoonVariants(value: string | undefined | null): GoonVariantEntry[] {
  if (value === undefined || value === null || value === "") return [];
  const out: GoonVariantEntry[] = [];
  for (const part of value.split(",")) {
    const m = /^(\d+):([a-z-]+)$/.exec(part);
    if (!m || !(GOON_VARIANTS as readonly string[]).includes(m[2]!) || out.some((e) => e.battle === Number(m[1]))) {
      throw new Error(`goon variant must be N:${GOON_VARIANTS.join("|")}[,N:variant], got "${value}"`);
    }
    out.push({ battle: Number(m[1]), variant: m[2] as GoonVariant });
  }
  return out;
}
export const goonVariantFor = (entries: readonly GoonVariantEntry[], battle: number): GoonVariant | null => entries.find((e) => e.battle === battle)?.variant ?? null;

export type GoonStage = "menu" | "question" | "yesno" | "message";
export type PlanStep = { op: "key"; stage: GoonStage; key: string } | { op: "goto"; item: "record" | "rest" | "retire" } | { op: "continue" };
const key = (stage: GoonStage, k: string): PlanStep => ({ op: "key", stage, key: k });
export const GOON_PLANS: Record<GoonVariant, PlanStep[]> = {
  wander: [key("menu", "DOWN"), key("menu", "DOWN"), key("menu", "UP"), key("menu", "UP"), key("menu", "UP"), key("menu", "DOWN"), { op: "continue" }],
  b: [key("menu", "B"), { op: "goto", item: "retire" }, key("menu", "A"), key("question", "B"), { op: "continue" }],
  "rest-no": [{ op: "goto", item: "rest" }, key("menu", "A"), key("yesno", "DOWN"), key("yesno", "A"), { op: "continue" }],
  "retire-no": [{ op: "goto", item: "retire" }, key("menu", "A"), key("question", "A"), { op: "continue" }],
  "record-yes": [{ op: "goto", item: "record" }, key("menu", "A"), key("question", "UP"), key("question", "A"), key("message", "A"), { op: "continue" }],
};
/** MULTI_GO_ON_RECORD_REST_RETIRE; one less when the record is disabled. */
export const GOON_ITEM_INDEX = { record: 1, rest: 2, retire: 3 } as const;
export const gotoKeys = (cursor: number, target: number): string[] => (target > cursor ? Array(target - cursor).fill("DOWN") : Array(cursor - target).fill("UP"));
export const planApplies = (variant: GoonVariant, recordDisabled: boolean): boolean => !(variant === "record-yes" && recordDisabled);

export interface PressRecord {
  stage: GoonStage;
  key: string;
  /** frames from the first input-ready menu frame */
  frame: number;
  cursorBefore: number;
  taken: boolean;
  /** frames from this press to the next press's input-ready frame (null: not taken, or the last press) */
  toNextInput: number | null;
  draws: number | null;
}
export interface GoonVariantRecord {
  variant: GoonVariant;
  applies: boolean;
  done: boolean;
  recordDisabled: boolean | null;
  presses: PressRecord[];
  /** engine side only: why the plan stopped (a stage the engine does not draw) */
  stopped?: string;
}

const pressSig = (p: PressRecord | undefined) => (p === undefined ? null : [p.stage, p.key, p.cursorBefore, p.taken, p.frame, p.toNextInput, p.draws]);
/** Row per press: the ROM's against the engine's (stage, key, cursor, taken, frame, frames to the next input, LCG draws over them). */
export function goonVariantCompare(rom: GoonVariantRecord | null, engine: GoonVariantRecord | null): Record<string, unknown> {
  if (rom === null) return { applies: false, match: true, why: "no ROM record (the battle was not won before a GO ON menu)" };
  if (!rom.applies) return { variant: rom.variant, applies: false, match: true, why: `the variant needs the record enabled (the save disables it: ${rom.recordDisabled})` };
  const rows: Record<string, unknown>[] = [];
  const count = Math.max(rom.presses.length, engine?.presses.length ?? 0);
  for (let i = 0; i < count; i += 1) {
    const r = rom.presses[i];
    const e = engine?.presses[i];
    rows.push({ i, rom: r ?? null, engine: e ?? null, match: JSON.stringify(pressSig(r)) === JSON.stringify(pressSig(e)) });
  }
  const sameStop = engine !== null && engine.done === rom.done && engine.stopped === undefined;
  const match = engine !== null && sameStop && rows.every((row) => row.match === true);
  return { variant: rom.variant, applies: true, match, romDone: rom.done, engineDone: engine?.done ?? null, ...(engine?.stopped === undefined ? {} : { engineStopped: engine.stopped }),
    firstDiff: rows.find((row) => row.match !== true)?.i ?? null, rows };
}

export const BATTLE_ACTIONS = ["bag", "run-no", "run-b", "run-yes", "party-b", "party-cancel", "party-wander", "party-sub-b", "party-summary", "summary-pages", "summary-move", "summary-mon", "menu-wander", "menu-b-start", "move-b", "text-hold-a", "text-stray", "forced-summary", "forced-b"] as const;
export type BattleAction = (typeof BATTLE_ACTIONS)[number];
/** rpa11: the party-menu visits (tools/audio/romDecisionDriver.py PARTY_ACTIONS / PARTY_PLANS, pinned by tests/rpa11PartyActions.test.ts): POKEMON, then each step's press when its screen takes input.
 * screen: party | sub (the row's SUMMARY / CANCEL window) | summary; key "@N" is the party cursor to slot N (UP / DOWN, no press when there), "@cancel" to CANCEL (7). */
export type PartyScreen = "party" | "sub" | "summary" | "msel";
export type PartyStep = readonly [PartyScreen, string];
export const PARTY_ACTIONS = ["party-b", "party-cancel", "party-wander", "party-sub-b", "party-summary", "summary-pages", "summary-move", "summary-mon"] as const;
export type PartyAction = (typeof PARTY_ACTIONS)[number];
/** rpa14: the summary visits open slot 1's SUMMARY as party-summary does (A on the row, DOWN to SUMMARY, A) and leave by B out of the summary, B out of the window, B on the list. */
const SUMMARY_OPEN: readonly PartyStep[] = [["party", "@1"], ["party", "A"], ["sub", "DOWN"], ["sub", "A"]];
const SUMMARY_CLOSE: readonly PartyStep[] = [["summary", "B"], ["sub", "B"], ["party", "B"]];
export const PARTY_PLANS: Record<PartyAction, readonly PartyStep[]> = {
  "party-b": [["party", "B"]],
  "party-cancel": [["party", "@cancel"], ["party", "A"]],
  "party-wander": [["party", "DOWN"], ["party", "DOWN"], ["party", "DOWN"], ["party", "UP"], ["party", "UP"], ["party", "B"]],
  "party-sub-b": [["party", "@1"], ["party", "A"], ["sub", "B"], ["party", "B"]],
  "party-summary": [["party", "@1"], ["party", "A"], ["sub", "DOWN"], ["sub", "A"], ["summary", "RIGHT"], ["summary", "RIGHT"], ["summary", "DOWN"], ["summary", "B"], ["sub", "B"], ["party", "B"]],
  "summary-pages": [...SUMMARY_OPEN, ...["RIGHT", "RIGHT", "RIGHT", "RIGHT", "LEFT", "LEFT", "LEFT", "LEFT"].map((k): PartyStep => ["summary", k]), ...SUMMARY_CLOSE],
  "summary-move": [...SUMMARY_OPEN, ["summary", "RIGHT"], ["summary", "RIGHT"], ["summary", "A"], ["msel", "DOWN"], ["msel", "DOWN"], ["msel", "UP"], ["msel", "DOWN"], ["msel", "DOWN"], ["msel", "DOWN"], ["msel", "DOWN"], ["msel", "B"],
    ["summary", "A"], ["msel", "A"], ["summary", "RIGHT"], ["summary", "A"], ["msel", "B"], ...SUMMARY_CLOSE],
  "summary-mon": [...SUMMARY_OPEN, ...["DOWN", "DOWN", "UP", "UP", "UP", "RIGHT", "DOWN", "DOWN", "DOWN", "UP", "UP", "UP", "RIGHT", "DOWN", "UP", "DOWN", "UP", "RIGHT", "DOWN", "UP"].map((k): PartyStep => ["summary", k]), ...SUMMARY_CLOSE],
};
export const PARTY_CANCEL_SLOT = 7;
/** rpa14: the forced-replacement menu (the player's Pokemon fainted; party_menu.c HandleChooseMonCancel, PARTY_ACTION_SEND_OUT: B and A on CANCEL only play SE_FAILURE, the menu stays). The plan runs at the first forced menu
 * of the entry's turn, whenever it takes input, then the planned switch is made as before; tools/audio/romDecisionDriver.py FORCED_PLANS pins the same lists (tests/rpa14ForcedMenu.test.ts).
 * forced-summary: SUMMARY of slot 1 (one page RIGHT), B back to the window, B to the list, B on the list (refused). forced-b: B, the cursor to CANCEL, A on CANCEL (refused), back to slot 1, B. */
export const FORCED_ACTIONS = ["forced-summary", "forced-b"] as const;
export type ForcedAction = (typeof FORCED_ACTIONS)[number];
export const FORCED_PLANS: Record<ForcedAction, readonly PartyStep[]> = {
  "forced-summary": [["party", "@1"], ["party", "A"], ["sub", "DOWN"], ["sub", "A"], ["summary", "RIGHT"], ["summary", "B"], ["sub", "B"], ["party", "B"]],
  "forced-b": [["party", "B"], ["party", "@cancel"], ["party", "A"], ["party", "@1"], ["party", "B"]],
};
export const isForcedAction = (a: BattleAction): a is ForcedAction => (FORCED_ACTIONS as readonly string[]).includes(a);
export const isPartyAction = (a: BattleAction): a is PartyAction => (PARTY_ACTIONS as readonly string[]).includes(a);
/** rpa12: the menu visits no replay drove (tools/audio/romDecisionDriver.py MENU_PLANS, pinned by tests/rpa12MenuTextActions.test.ts): the keys go to the action menu one at a time, each when the menu
 * takes input. menu-wander: the cursor over every edge; menu-b-start: B and START (no-ops in singles). move-b: FIGHT, B in the move menu (the turn then presses FIGHT and the move again).
 * text-hold-a / text-stray modify the turn's own move decision: its A is held down until the next action menu takes input / SELECT, LEFT, B go in during the turn's first message. */
export const MENU_ACTIONS = ["menu-wander", "menu-b-start"] as const;
export type MenuAction = (typeof MENU_ACTIONS)[number];
export const MENU_PLANS: Record<MenuAction, readonly string[]> = {
  "menu-wander": ["RIGHT", "DOWN", "LEFT", "UP", "UP", "LEFT", "DOWN", "DOWN", "RIGHT", "UP"],
  "menu-b-start": ["B", "START", "B", "START"],
};
export const MOVE_B_ACTION = "move-b";
export const TEXT_ACTIONS = ["text-hold-a", "text-stray"] as const;
export type TextAction = (typeof TEXT_ACTIONS)[number];
export const TEXT_STRAY_KEYS = ["SELECT", "LEFT", "B"] as const;
export const TEXT_STRAY_SPACING = 2;
export const TEXT_HOLD_STALL_FRAMES = 120;
export const PROBE_READ_FRAMES = 3;
export const isMenuAction = (a: BattleAction): a is MenuAction => (MENU_ACTIONS as readonly string[]).includes(a);
export const isTextAction = (a: BattleAction): a is TextAction => (TEXT_ACTIONS as readonly string[]).includes(a);

export interface BattleActionEntry {
  battle: number;
  turn: number;
  action: BattleAction;
}
/** `N:T:action[,N:T:action...]` (battle N 0-based over the run, turn T 0-based; each battle and turn once). */
export function parseBattleActions(value: string | undefined | null): BattleActionEntry[] {
  if (value === undefined || value === null || value === "") return [];
  const out: BattleActionEntry[] = [];
  for (const part of value.split(",")) {
    const m = /^(\d+):(\d+):([a-z-]+)$/.exec(part);
    if (!m || !(BATTLE_ACTIONS as readonly string[]).includes(m[3]!) || out.some((e) => e.battle === Number(m[1]) && e.turn === Number(m[2]))) {
      throw new Error(`battle action must be N:T:${BATTLE_ACTIONS.join("|")}[,N:T:action], got "${value}"`);
    }
    out.push({ battle: Number(m[1]), turn: Number(m[2]), action: m[3] as BattleAction });
  }
  return out;
}
export const battleActionFor = (entries: readonly BattleActionEntry[], battle: number, turn: number): BattleAction | null =>
  entries.find((e) => e.battle === battle && e.turn === turn)?.action ?? null;
export const battleActionsOf = (entries: readonly BattleActionEntry[], battle: number): BattleActionEntry[] => entries.filter((e) => e.battle === battle);

export interface ActionPress {
  stage: "menu" | "question" | "move" | "text" | PartyScreen;
  key: string;
  /** frames from the first action-menu frame of the visit */
  frame: number;
  cursorBefore: number;
  /** frames from this press to the next press's input-ready frame (or the action menu's return); null for the forfeit's YES */
  toNextInput: number | null;
  draws: number | null;
  /** rpa11 (party visits only): the screen and cursor the next input-ready frame shows, "screen:cursor" (action:A cursor, party:slot with CANCEL 7, sub:row, summary:page * 8 + mon) */
  after?: string;
}
export interface ActionRecord {
  turn: number | null;
  action: BattleAction;
  presses: ActionPress[];
  end: "return" | "forfeit" | "stuck" | "outcome" | "party";
  /** rpa12 (text-hold-a / text-stray): the frames (from the move's A) a message starts printing; the frame (from that A) the next action menu takes input (null: the battle ended first); the frames a held A was released for one frame */
  pages?: number[];
  menuReady?: number | null;
  stalls?: number[];
  /** press-phase sweep (ROM_REPLAY_ACTION_PROBE=n): one LEFT (a party visit: RIGHT) n frames after the visit's last press and whether the action menu took it */
  probe?: { n: number; frame: number; accepted: boolean };
  /** rpa11 (ROM_REPLAY_PARTY_OPEN_PROBE=n[@step], party visits): one DOWN n frames after the press that ended plan step `step` (default -1: the A on POKEMON), whatever the screen shows; accepted: the next input-ready party / sub screen's cursor is not 0 */
  openProbe?: { n: number; step: number; frame: number; accepted: boolean };
}

/** rpa12b: the move menu's first accepted input after the A on FIGHT is 5 or 6 frames on the ROM (the A's pass renders the move names, a CPU-time lag of 2+ VBlanks; the DMA3 queue it fills then drains a
 * frame sooner or later; HandleChooseMoveAfterDma3 installs HandleInputChooseMove on the pass after the drain); the engine takes the 6. The 5 run is the class `rom-cpu-lag-frame-move-open`: the A row
 * 5 against 6 and the B row one frame earlier, every other field equal (the press-phase sweep: a key 5 frames after the A is taken on a 5 run, refused on a 6 run). */
export const MOVE_OPEN_LAG_CLASS = "rom-cpu-lag-frame-move-open";
export function moveOpenLagRows(rom: ActionRecord | undefined, engine: ActionRecord | undefined): boolean {
  if (rom === undefined || engine === undefined || rom.action !== MOVE_B_ACTION || rom.presses.length !== 2 || engine.presses.length !== 2) return false;
  const [ra, rb] = rom.presses as [ActionPress, ActionPress];
  const [ea, eb] = engine.presses as [ActionPress, ActionPress];
  const shifted = (r: ActionPress, e: ActionPress, dFrame: number, dNext: number) => r.frame === e.frame - dFrame && r.toNextInput === (e.toNextInput as number) - dNext;
  return shifted(ra, ea, 0, 1) && shifted(rb, eb, 1, 0) && JSON.stringify(actionSig({ ...ra, toNextInput: ea.toNextInput })) === JSON.stringify(actionSig(ea)) && JSON.stringify(actionSig({ ...rb, frame: eb.frame })) === JSON.stringify(actionSig(eb));
}

/** pty1d: after the A on a party Pokemon (its SWITCH / SUMMARY window opens) and after the B out of that window, the ROM's next input is 3 frames, the engine's 2: the ROM's pass skips ReadKeys on
 * one frame (a lag frame), so a press / release / press inside three frames is no new edge (docs/parity-mac/round-replay.md rpa11 (d), lag/ trace). Class `rom-cpu-lag-frame-party-window` accepts
 * exactly: rows of a party-sub-b / party-summary visit, the window-open row (party A, after sub:*) and the window-close row (sub B, after party:*) with `toNextInput` ROM 3 against engine 2 (or equal),
 * every later row's frame shifted by the lags before it and nothing else; stage, key, cursor, draws, `after` and every other row's toNextInput equal. At least one lag row (else it is a plain match). */
export const PARTY_WINDOW_LAG_CLASS = "rom-cpu-lag-frame-party-window";
const PARTY_WINDOW_LAG_ACTIONS: readonly string[] = ["party-sub-b", "party-summary", "summary-pages", "summary-move", "summary-mon", "forced-summary"];
const isPartyWindowRow = (p: ActionPress) => (p.stage === "party" && p.key === "A" && p.after?.startsWith("sub:") === true) || (p.stage === "sub" && p.key === "B" && p.after?.startsWith("party:") === true);
export function partyWindowLagRows(rom: ActionRecord | undefined, engine: ActionRecord | undefined): boolean {
  if (rom === undefined || engine === undefined || rom.action !== engine.action || !PARTY_WINDOW_LAG_ACTIONS.includes(rom.action) || rom.presses.length !== engine.presses.length) return false;
  let shift = 0;
  for (let i = 0; i < rom.presses.length; i += 1) {
    const r = rom.presses[i] as ActionPress;
    const e = engine.presses[i] as ActionPress;
    const lag = isPartyWindowRow(e) && r.toNextInput === 3 && e.toNextInput === 2;
    if (r.frame !== e.frame + shift || JSON.stringify(actionSig({ ...r, frame: e.frame, toNextInput: lag ? 2 : r.toNextInput })) !== JSON.stringify(actionSig(e))) return false;
    if (lag) shift += 1;
  }
  return shift > 0;
}

/** pty1e (+ rpa14's fifth gate, the A on SUMMARY to the summary's first input, ROM 62 against 63: a DOWN 61 frames after the A is refused, 62 taken, 2180103 forced-summary turn 0): a second ROM CPU-phase family in the party visits, one-frame input gates that open on the ROM one frame off the engine's constant on some seeds (press-phase sweeps, docs/parity-mac/round-replay.md
 * "pty1e"): the list's open after the A on POKEMON (ROM 66 against 67: a key at 65 is ignored and 66 taken on the ROM, the engine takes 67), the second RIGHT on the summary (ROM 11 against 10) and the B out of
 * the summary (ROM 68 against 69) and the B on the list back to the action menu (ROM 77 against 78; ROM_REPLAY_ACTION_PROBE: a key at 76 is ignored, 77 taken). Class `rom-cpu-phase-party-gate` accepts exactly those four row shapes (each at most once), with pty1d's lag rows allowed beside them, every later row's frame shifted by the
 * lags and the gate deltas before it and nothing else; at least one gate row (else pty1d's class or a plain match). */
export const PARTY_GATE_PHASE_CLASS = "rom-cpu-phase-party-gate";
const PARTY_GATE_PHASE_ROWS: readonly { name: string; applies: (p: ActionPress) => boolean; rom: number; engine: number }[] = [
  { name: "open", applies: (p) => p.stage === "menu" && p.key === "A" && p.after?.startsWith("party:") === true, rom: 66, engine: 67 },
  { name: "summary-page", applies: (p) => p.stage === "summary" && p.key === "RIGHT" && p.cursorBefore === 9 && p.after === "summary:17", rom: 11, engine: 10 },
  { name: "summary-exit", applies: (p) => p.stage === "summary" && p.key === "B" && p.after?.startsWith("sub:") === true, rom: 68, engine: 69 },
  { name: "summary-open", applies: (p) => p.stage === "sub" && p.key === "A" && p.after?.startsWith("summary:") === true, rom: 62, engine: 63 },
  { name: "party-return", applies: (p) => p.stage === "party" && p.key === "B" && p.after?.startsWith("action:") === true, rom: 77, engine: 78 },
];
export function partyGatePhaseRows(rom: ActionRecord | undefined, engine: ActionRecord | undefined): boolean {
  if (rom === undefined || engine === undefined || rom.action !== engine.action || (!(PARTY_ACTIONS as readonly string[]).includes(rom.action) && !(FORCED_ACTIONS as readonly string[]).includes(rom.action)) || rom.presses.length !== engine.presses.length) return false;
  const lagAllowed = PARTY_WINDOW_LAG_ACTIONS.includes(rom.action);
  const seen = new Set<string>();
  let shift = 0;
  for (let i = 0; i < rom.presses.length; i += 1) {
    const r = rom.presses[i] as ActionPress;
    const e = engine.presses[i] as ActionPress;
    const gate = PARTY_GATE_PHASE_ROWS.find((g) => g.applies(e) && r.toNextInput === g.rom && e.toNextInput === g.engine);
    const lag = lagAllowed && isPartyWindowRow(e) && r.toNextInput === 3 && e.toNextInput === 2;
    if (gate !== undefined) {
      if (seen.has(gate.name)) return false;
      seen.add(gate.name);
    }
    if (r.frame !== e.frame + shift || JSON.stringify(actionSig({ ...r, frame: e.frame, toNextInput: gate !== undefined || lag ? e.toNextInput : r.toNextInput })) !== JSON.stringify(actionSig(e))) return false;
    if (gate !== undefined) shift += gate.rom - gate.engine;
    if (lag) shift += 1;
  }
  return seen.size > 0;
}

/** rpa16 (summary-mon, Scene OFF/ON, swept in docs/parity-mac/round-replay.md "rpa16"): a mon change on the summary (UP/DOWN, `Task_ChangeSummaryMon`, one load state per main-loop pass, each ending in WaitForVBlank) takes the ROM
 * a CPU-time-dependent 22..24 frames to the next input; the engine's constant is 23 on Info / Skills and 24 on the Moves pages. Measured on the battle party summary (key-at-ready and key-phase sweeps, ROM_REPLAY_SUMMARY_KEY_DELAY; n=216 Skills
 * changes: 24 in 192, 23 in 23, 22 in 1; Info 23 in 160, 22 in 3; Moves 24 in 208, 23 in 16): a state that spills past the VBlank costs one extra frame, and the Skills page (experience bar, PrintSkillsPageText) spills most often.
 * Class `rom-cpu-lag-frame-summary-mon` accepts rows of a summary-mon action where the ROM's `toNextInput` of a mon-change row (summary UP/DOWN, same page, new mon) is in the measured set of its page, the engine's its constant,
 * every later row's frame shifted by the lags before it and nothing else (stage, key, cursor, draws, `after` equal; pty1d's window lag and pty1e's gate rows allowed beside). At least one mon-change lag row. */
export const SUMMARY_MON_LAG_CLASS = "rom-cpu-lag-frame-summary-mon";
const SUMMARY_MON_ROM_FRAMES: Readonly<Record<number, readonly number[]>> = { 0: [22, 23], 1: [22, 23, 24], 2: [23, 24], 3: [23, 24] };
const isSummaryMonChange = (p: ActionPress) => {
  if (p.stage !== "summary" || (p.key !== "UP" && p.key !== "DOWN") || p.after === undefined || !p.after.startsWith("summary:")) return false;
  const to = Number(p.after.slice("summary:".length));
  return Number.isInteger(to) && to >> 3 === p.cursorBefore >> 3 && to !== p.cursorBefore;
};
export function summaryMonLagRows(rom: ActionRecord | undefined, engine: ActionRecord | undefined): boolean {
  if (rom === undefined || engine === undefined || rom.action !== "summary-mon" || engine.action !== "summary-mon" || rom.presses.length !== engine.presses.length) return false;
  const seen = new Set<string>();
  let shift = 0;
  let monLags = 0;
  for (let i = 0; i < rom.presses.length; i += 1) {
    const r = rom.presses[i] as ActionPress;
    const e = engine.presses[i] as ActionPress;
    const mon = isSummaryMonChange(e) && r.toNextInput !== null && e.toNextInput !== null && r.toNextInput !== e.toNextInput && (SUMMARY_MON_ROM_FRAMES[e.cursorBefore >> 3] ?? []).includes(r.toNextInput);
    const gate = PARTY_GATE_PHASE_ROWS.find((g) => g.applies(e) && r.toNextInput === g.rom && e.toNextInput === g.engine);
    const lag = isPartyWindowRow(e) && r.toNextInput === 3 && e.toNextInput === 2;
    if (gate !== undefined) {
      if (seen.has(gate.name)) return false;
      seen.add(gate.name);
    }
    const adjusted = mon || gate !== undefined || lag;
    if (r.frame !== e.frame + shift || JSON.stringify(actionSig({ ...r, frame: e.frame, toNextInput: adjusted ? e.toNextInput : r.toNextInput })) !== JSON.stringify(actionSig(e))) return false;
    if (mon) {
      shift += (r.toNextInput as number) - (e.toNextInput as number);
      monLags += 1;
    }
    if (gate !== undefined) shift += gate.rom - gate.engine;
    if (lag) shift += 1;
  }
  return monLags > 0;
}

const actionSig = (p: ActionPress | undefined) => (p === undefined ? null : [p.stage, p.key, p.cursorBefore, p.frame, p.toNextInput, p.draws, ...(p.after === undefined ? [] : [p.after])]);
/** Rows per planned action of one battle: the ROM driver's presses (romDecisionDriver.py `battle_action`) against the engine's (battleActionEngine.ts): stage, key, cursor, frame from the first
 * action-menu frame, frames to the next input-ready frame (or the menu's return), LCG draws over them; the visit's end (return / forfeit); a forfeit also needs the ROM's outcome 9. The round's
 * end after a forfeit (lost, the Lobby lines, Battle Points / streak) is the round compare's own `lobby` row (REPLAY_LOBBY=1). */
export const AI_PASS_BLOCK_CLASS = "rom-ai-pass-input-block";
const menuCursorAfter = (cursor: number, key: string): number => {
  const col = key === "RIGHT" ? 1 : key === "LEFT" ? 0 : cursor & 1;
  const row = key === "DOWN" ? 1 : key === "UP" ? 0 : cursor >> 1;
  return row * 2 + col;
};
/** aic1 (docs/aic1-ai-pass-input-block.md): the action menu of a turn after the first takes no key while the opponent's AI scoring pass runs (one main-loop pass, `ReadKeys` once at its top). A menu visit
 * at turn >= 1 whose FIRST press is that lost key is this class when: the ROM row 0 drew `Random()` (the AI's, inside the press's window) where the engine's drew none; the ROM's cursor did not move on it;
 * every later press has the same key, frame, frames to the next input and draws on both sides; and each side's cursors are exactly the 2x2 menu applied to its own keys (the ROM's with the first key dropped). */
export function aiPassBlockedFirstKey(turn: number | null, rom: readonly ActionPress[], engine: readonly ActionPress[]): boolean {
  if (turn === null || turn < 1 || rom.length === 0 || rom.length !== engine.length) return false;
  const [r0, e0] = [rom[0]!, engine[0]!];
  if (r0.stage !== "menu" || e0.stage !== "menu" || r0.key !== e0.key || r0.frame !== e0.frame || (r0.draws ?? 0) < 1 || (e0.draws ?? 0) !== 0 || r0.cursorBefore !== e0.cursorBefore) return false;
  if (r0.after !== `action:${r0.cursorBefore}`) return false;
  let rc = r0.cursorBefore;
  let ec = menuCursorAfter(e0.cursorBefore, e0.key);
  if (e0.after !== `action:${ec}`) return false;
  for (let i = 1; i < rom.length; i += 1) {
    const [r, e] = [rom[i]!, engine[i]!];
    if (r.stage !== "menu" || e.stage !== "menu" || r.key !== e.key || r.frame !== e.frame || r.toNextInput !== e.toNextInput || r.draws !== e.draws) return false;
    if (r.cursorBefore !== rc || e.cursorBefore !== ec) return false;
    rc = menuCursorAfter(rc, r.key);
    ec = menuCursorAfter(ec, e.key);
    if (r.after !== `action:${rc}` || e.after !== `action:${ec}`) return false;
  }
  return true;
}
/** aic3 (docs/aic1-ai-pass-input-block.md "aic3"): once the engine blocks the post-turn menu too, a visit whose keys both sides lose to the block differs only in `draws`: the ROM's AI pass
 * draws `Random()` inside a row's window, the engine's AI draws at the commit. This class: turn >= 1, challengeNum >= 2 (the AI script runs), every row equal on both sides but `draws`, and every
 * row whose draws differ is the ROM drawing (>= 1) where the engine drew none, at a frame inside the block's bound (<= AI_PASS_BLOCK_MAX). A different cursor, frame or `after` is not this class. */
export const AI_PASS_DRAWS_CLASS = "rom-ai-pass-draws-window";
export function aiPassDrawsOnlyRows(turn: number | null, challengeNum: number | null, rom: readonly ActionPress[], engine: readonly ActionPress[]): boolean {
  if (turn === null || turn < 1 || challengeNum === null || challengeNum < AI_PASS_MIN_CHALLENGE || rom.length === 0 || rom.length !== engine.length) return false;
  let differing = 0;
  for (let i = 0; i < rom.length; i += 1) {
    const [r, e] = [rom[i]!, engine[i]!];
    if (r.stage !== "menu" || e.stage !== "menu") return false;
    if (JSON.stringify(actionSig({ ...r, draws: null })) !== JSON.stringify(actionSig({ ...e, draws: null }))) return false;
    if (r.draws === e.draws) continue;
    if ((r.draws ?? 0) < 1 || (e.draws ?? 0) !== 0 || r.frame > AI_PASS_BLOCK_MAX) return false;
    differing += 1;
  }
  return differing > 0;
}
/** rpa12c: the text actions' (text-hold-a / text-stray) two named leftovers after rpa12b, as one class that only feeds matchExceptKnown (`match` stays exact).
 * (1) `menuReady` (and so the last row's `toNextInput`): the ROM's next action menu comes up B frames after the engine's, B = the AI scoring pass's input block (aic1, `rom-ai-pass-input-block`;
 * the drive does not record the measured B, so B is bounded: 0..AI_PASS_BLOCK_MAX, and above 0 only when the battle's challengeNum runs the AI script, aic1: B = 0 on every challengeNum < 2 turn;
 * an unknown challengeNum (null) allows 0 only).
 * (2) `draws` of every row: the ROM spreads a turn's draws over its frames, the engine takes them at commit and the two row windows start and end at different points (rpa12b), and the drive
 * records only the counts, not the rng state at the window's end, so the state compare is not possible: the text rows' `draws` are left out of this class's compare (and nothing else is).
 * Everything else must be equal: action, end, pages, stalls, press count, and each row's stage, key, cursor, frame, `after`; `toNextInput` equal on every row but the last, whose ROM value is the engine's + B.
 * Returns the block B, or null when the rows are not this class. Does not by itself say whether the rows are a plain match: that is `match`. */
export const AI_PASS_BLOCK_MAX = 16;
export const AI_PASS_MIN_CHALLENGE = 2;
export const TEXT_DRAWS_WINDOW_NOTE = "text-row-draws-window";
export function textActionKnownRows(challengeNum: number | null, rom: ActionRecord | undefined, engine: ActionRecord | undefined): { block: number } | null {
  if (rom === undefined || engine === undefined || rom.action !== engine.action || !isTextAction(rom.action) || rom.end !== "return" || engine.end !== "return") return null;
  if (rom.presses.length === 0 || rom.presses.length !== engine.presses.length) return null;
  if (JSON.stringify([rom.pages ?? null, rom.stalls ?? null]) !== JSON.stringify([engine.pages ?? null, engine.stalls ?? null])) return null;
  if (typeof rom.menuReady !== "number" || typeof engine.menuReady !== "number") return null;
  const block = rom.menuReady - engine.menuReady;
  if (!Number.isInteger(block) || block < 0 || block > AI_PASS_BLOCK_MAX) return null;
  if (block > 0 && (challengeNum === null || challengeNum < AI_PASS_MIN_CHALLENGE)) return null;
  const last = rom.presses.length - 1;
  for (let i = 0; i <= last; i += 1) {
    const r = rom.presses[i] as ActionPress;
    const e = engine.presses[i] as ActionPress;
    const lag = i === last ? block : 0;
    if (r.toNextInput === null || e.toNextInput === null || r.toNextInput !== e.toNextInput + lag) return null;
    if (JSON.stringify(actionSig({ ...r, draws: null, toNextInput: e.toNextInput })) !== JSON.stringify(actionSig({ ...e, draws: null }))) return null;
  }
  return { block };
}
export function battleActionCompare(entries: readonly BattleActionEntry[], rom: readonly ActionRecord[], engine: readonly ActionRecord[], romOutcome: number | null, challengeNum: number | null = null): Record<string, unknown> {
  const actions = entries.map((entry) => {
    const r = rom.find((a) => a.turn === entry.turn);
    const e = engine.find((a) => a.turn === entry.turn);
    if (r === undefined && e === undefined) return { turn: entry.turn, action: entry.action, applied: false, match: true, matchExceptKnown: true, why: `the battle ended before its turn ${entry.turn} action menu` };
    if (isForcedAction(entry.action) && (r?.presses.length ?? 0) === 0 && (e?.presses.length ?? 0) === 0) return { turn: entry.turn, action: entry.action, applied: false, match: true, matchExceptKnown: true, why: `no forced-replacement menu opened in turn ${entry.turn} (either side)` };
    const rows: Record<string, unknown>[] = [];
    const count = Math.max(r?.presses.length ?? 0, e?.presses.length ?? 0);
    for (let i = 0; i < count; i += 1) {
      rows.push({ i, rom: r?.presses[i] ?? null, engine: e?.presses[i] ?? null, match: JSON.stringify(actionSig(r?.presses[i])) === JSON.stringify(actionSig(e?.presses[i])) });
    }
    const sideSig = (a: ActionRecord | undefined) => (a === undefined ? null : [a.pages ?? null, a.menuReady ?? null, a.stalls ?? null]);
    const sideMatch = JSON.stringify(sideSig(r)) === JSON.stringify(sideSig(e));
    const endOk = r !== undefined && e !== undefined && r.end === e.end && (r.end === "forfeit") === (romOutcome === 9);
    const diffRows = rows.filter((row) => row.match !== true);
    const knownLag = diffRows.length === 2 && moveOpenLagRows(r, e);
    const knownPartyWindow = diffRows.length > 0 && partyWindowLagRows(r, e);
    const knownPartyGate = diffRows.length > 0 && !knownPartyWindow && partyGatePhaseRows(r, e);
    const knownSummaryMon = diffRows.length > 0 && !knownPartyWindow && !knownPartyGate && summaryMonLagRows(r, e);
    const aiPassBlock = isMenuAction(entry.action) && r !== undefined && e !== undefined && endOk && sideMatch && diffRows.length > 0 && aiPassBlockedFirstKey(entry.turn, r.presses, e.presses);
    const aiPassDraws = !aiPassBlock && isMenuAction(entry.action) && r !== undefined && e !== undefined && endOk && sideMatch && diffRows.length > 0 && aiPassDrawsOnlyRows(entry.turn, challengeNum, r.presses, e.presses);
    const plain = endOk && sideMatch && (diffRows.length === 0 || knownLag);
    const textKnown = isTextAction(entry.action) && !plain ? textActionKnownRows(challengeNum, r, e) : null;
    return { turn: entry.turn, action: entry.action, applied: true, match: plain, ...(knownLag ? { known: MOVE_OPEN_LAG_CLASS } : knownPartyWindow ? { known: PARTY_WINDOW_LAG_CLASS } : knownPartyGate ? { known: PARTY_GATE_PHASE_CLASS } : knownSummaryMon ? { known: SUMMARY_MON_LAG_CLASS } : {}), ...(aiPassBlock ? { knownDifference: AI_PASS_BLOCK_CLASS } : aiPassDraws ? { knownDifference: AI_PASS_DRAWS_CLASS } : textKnown !== null ? { knownDifference: textKnown.block > 0 ? AI_PASS_BLOCK_CLASS : TEXT_DRAWS_WINDOW_NOTE, knownText: { aiPassBlock: textKnown.block, draws: "window" } } : {}), matchExceptKnown: plain || aiPassBlock || aiPassDraws || textKnown !== null || (endOk && sideMatch && (knownPartyWindow || knownPartyGate || knownSummaryMon)), ...(r?.pages === undefined && e?.pages === undefined ? {} : { pages: { rom: r?.pages ?? null, engine: e?.pages ?? null, menuReady: { rom: r?.menuReady ?? null, engine: e?.menuReady ?? null }, stalls: { rom: r?.stalls ?? null, engine: e?.stalls ?? null }, match: sideMatch } }), romEnd: r?.end ?? null, engineEnd: e?.end ?? null, ...(r?.end === "forfeit" ? { romOutcome } : {}),
      firstDiff: diffRows[0]?.i ?? null, rows };
  });
  return { match: actions.every((a) => a.match === true), matchExceptKnown: actions.every((a) => a.matchExceptKnown === true), applied: actions.filter((a) => a.applied).length, actions };
}
