// rwr2 (docs/parity-mac/round-replay.md, "The swap screen's SUMMARY and refusal"): the pure half of the opt-in round-replay options
// REPLAY_SUMMARY=N (--summary=N) and REPLAY_REFUSE=N (--refuse=N): which pick the swap screen refuses, what the engine says the screen did after battle N, and the
// compare of that with what the ROM's swap screen did (romRoundDriver.py ScreenScript). No emulator and no engine import: tests/rwr2SwapScreenReplay.test.ts.
import { acceptedSwapTargets, type SwapChoice, type SwapMon } from "./romReplayPlayers.ts";
import { MON_CHANGE_SLIP_CLASS, summaryKeyRows, type EngineSummaryKey } from "./draftSummaryReplay.ts";

/** `--summary=N` / `--refuse=N[:stage]`: the battle (0-based over the run) whose swap screen gets the extra step; -1 when the option is absent. */
export function screenOptionBattle(value: string | undefined): number {
  if (value === undefined || value === "") return -1;
  const m = /^(\d+)(:stage)?$/.exec(value);
  if (m === null) throw new Error(`the swap-screen option wants a battle number (0-based over the run), got "${value}"`);
  return Number(m[1]);
}

/** `--refuse=N:stage`: when the beaten trainer has no species a kept Pokemon holds (always, in a real run: the trainer's Pokemon are drawn to differ from the rentals), the ROM
 * drive copies the trainer's first Pokemon over a kept slot for the refused pick and puts the slot back after the refusal. */
export function screenOptionStage(value: string | undefined): boolean {
  return value !== undefined && /:stage$/.test(value);
}

/** The beaten trainer's Pokemon the swap screen refuses once own Pokemon `playerPartyIndex` is chosen to go: a species one of the two kept ones holds
 * (Swap_AlreadyHasSameSpecies, battle_factory_screen.c:4162-4173: `i != playerMonId && species equal`). The complement of the accepted targets. */
export function refusedSwapTargets(player: readonly SwapMon[], opponent: readonly SwapMon[], playerPartyIndex: number): number[] {
  const accepted = new Set(acceptedSwapTargets(player, opponent, playerPartyIndex));
  return opponent.map((_, i) => i).filter((i) => !accepted.has(i));
}

export type EngineScreens = {
  summary?: { applies: boolean; slot?: number; why?: string; rentalRecords?: unknown };
  refuse?: { applies: boolean; staged?: boolean; playerPartyIndex?: number; opponentPartyIndex?: number; species?: number; refused?: number[]; why?: string };
};

/** What the engine says the swap screen after battle `n` did: the SUMMARY of the own Pokemon the policy swaps out, the first refused pick tried before the policy's own.
 * Both need a swap that is accepted (a kept team or a cancelled swap opens no list to pick from). */
export function engineScreens(n: number, summaryAt: number, refuseAt: number, choice: SwapChoice | null, player: readonly SwapMon[], opponent: readonly SwapMon[], stage = false): EngineScreens | undefined {
  if (n !== summaryAt && n !== refuseAt) return undefined;
  const out: EngineScreens = {};
  const accepts = choice !== null && choice.type === "accept";
  const notAccepted = choice === null ? "the engine has no swap offer after this battle" : choice.type === "decline" ? "the policy keeps the team: no swap screen opens" : "the swap is cancelled: no own Pokemon is chosen";
  if (n === summaryAt) out.summary = accepts ? { applies: true, slot: choice.playerPartyIndex } : { applies: false, why: notAccepted };
  if (n === refuseAt) {
    if (!accepts) out.refuse = { applies: false, why: notAccepted };
    else {
      const refused = refusedSwapTargets(player, opponent, choice.playerPartyIndex);
      out.refuse = refused.length === 0 && stage
        ? { applies: true, staged: true, playerPartyIndex: choice.playerPartyIndex, opponentPartyIndex: 0, species: opponent[0]!.species, refused: [0] }
        : refused.length === 0
        ? { applies: false, playerPartyIndex: choice.playerPartyIndex, refused, why: "no pick to refuse: none of the beaten trainer's species is held by a kept Pokemon" }
        : { applies: true, playerPartyIndex: choice.playerPartyIndex, opponentPartyIndex: refused[0]!, species: opponent[refused[0]!]!.species, refused };
    }
  }
  return out;
}

/** The engine's own swap-screen timings (tools/integration/swapScreenFrames.ts), in frames from the press (advance 0) to the first advance that takes a press. */
export type EngineScreenFrames = { summaryAToInput: number; summaryBToMenuInput: number; refuseAToInput: number; refuseDismissToPicker: number; keys?: EngineSummaryKey[]; slotBack?: number; heldLate?: number; menuCursorBack?: number };

/** What the ROM drive recorded (romRoundDriver.py ScreenScript.record), frames as the drive's advance counter. */
export type RomScreens = { summary?: any; refuse?: any };

const row = (engine: unknown, rom: unknown, match = JSON.stringify(engine) === JSON.stringify(rom)) => ({ engine, rom, match });
const diff = (a: number | undefined, b: number | undefined) => (a === undefined || b === undefined ? null : a - b);

/** The ROM's summary: frames from the A on SUMMARY (advance 0) to the first advance the summary screen takes a press (its palette fade-in is over), as srt1 measured it. */
export function romSummaryInputFrame(summary: any): number | null {
  const a = summary?.aFrame as number | undefined; const changes = (summary?.fadeChanges ?? []) as number[][];
  if (a === undefined || changes.length === 0) return null;
  // the summary's fade-in: `active` rises with the fade and falls at its end (the first fall); the fade-out after B is later
  const rose = changes.findIndex(([, active]) => active === 1);
  const fell = rose < 0 ? undefined : changes.slice(rose + 1).find(([, active]) => active === 0);
  return fell === undefined ? null : fell[0]! - a;
}

/** hnt20b: the one known class of the swap screen's SUMMARY, a ROM CPU-time lag frame the engine does not model (the draft SUMMARY's rsd2 class, `rom-cpu-lag-frame-in`, in the other direction): the fade-in
 * ends 62 advances after the A on SUMMARY against the engine's 63, so the summary's first input comes a frame early (`CB2_InitSummaryScreen`'s one-pass init finishing a frame sooner; it depends on the press phase,
 * not on the view: round 2171089 gave 62 at one A phase and 63 at two others). Only exactly ROM 62 against engine 63 with every other row matching; any other size, or 64, stays a difference. */
export const SWAP_SUMMARY_LAG_EARLY_CLASS = "rom-cpu-lag-frame-in-early";
function swapSummaryLagClass(rows: Record<string, any>, slips: readonly { i: number; delta: number }[] = []): string | null {
  const a = rows.aToInput;
  const early = a !== undefined && !a.match && a.engine === 63 && a.rom === 62;
  if (!early && slips.length === 0) return null;
  // rpa20: a mon change on the open swap summary is the rental summary's rpa6b slip (summaryKeyRows decided it), excused on its advances row only
  const excused = new Set(slips.map((x) => `key${x.i}Advances`));
  const ok = Object.entries(rows).every(([k, r]) => (k === "aToInput" && early) || excused.has(k) || r.match);
  return ok ? [early ? SWAP_SUMMARY_LAG_EARLY_CLASS : null, slips.length > 0 ? MON_CHANGE_SLIP_CLASS : null].filter((x) => x !== null).join("+") : null;
}

/** The compare of one battle's swap-screen extras. Not applied on the engine (no swap, nothing to refuse): the ROM must not have recorded one either; that is a match
 * that says so. `frames` null (no engine measurement, a recorded fixture): the timing rows are left out and `timed` is false. */
export function screensCompare(engine: EngineScreens | null | undefined, rom: RomScreens | null | undefined, frames: EngineScreenFrames | null): Record<string, any> {
  const out: Record<string, any> = {};
  let match = true;
  let matchExceptKnown = true;
  let knownDifference: string | null = null;
  if (engine?.summary !== undefined || rom?.summary !== undefined) {
    const e = engine?.summary; const r = rom?.summary;
    if (e === undefined) out.summary = { checked: false, match: false, why: "the engine recorded no summary view for this battle", rom: r };
    else if (!e.applies) out.summary = { checked: false, applies: false, match: r === undefined, why: e.why, rom: r ?? null };
    else if (r === undefined) out.summary = { checked: false, applies: true, match: false, why: "the ROM drive recorded no summary view", engine: e };
    else {
      const opened = r.openFrame !== undefined && r.done === true;
      const rows: Record<string, any> = {
        opened: row(true, opened),
        slot: row(e.slot, r.slot),
        slotAtMenu: row(e.slot, r.slotBack),
        menuCursorBack: row(0, r.menuCursorBack),
      };
      if (frames !== null) {
        rows.aToInput = row(frames.summaryAToInput, romSummaryInputFrame(r));
        rows.bToMenuInput = row(frames.summaryBToMenuInput, diff(r.menuInputFrame, r.bFrame));
      }
      // rpa20 (REPLAY_SUMMARY_KEYS): the presses on the open summary, the rental summary's rows (no draws: the swap view does not compare them)
      const slips: { i: number; delta: number }[] = [];
      if (Array.isArray(r.keys)) {
        const romKeys: any[] = Array.isArray(r.keyLog) ? r.keyLog : [];
        rows.slotAtMenu = row(frames?.slotBack ?? e.slot, r.slotBack);
        rows.keys = row(r.keys, romKeys.filter((k) => k.unfinished !== true).map((k) => k.key));
        if (frames?.heldLate) rows.heldLate = row(frames.heldLate, 0);
        rows.keysStart = row([0, e.slot], [r.pageAtOpen ?? null, r.monAtOpen ?? null]);
        slips.push(...summaryKeyRows(romKeys, frames?.keys ?? [], false, rows));
      }
      const lag = swapSummaryLagClass(rows, slips);
      out.summary = { checked: true, applies: true, timed: frames !== null, ...rows, match: Object.values(rows).every((x) => x.match), ...(lag === null ? {} : { knownDifference: lag, matchExceptKnown: true }) };
      knownDifference = lag;
    }
    match &&= out.summary.match;
    matchExceptKnown &&= out.summary.match || out.summary.matchExceptKnown === true;
  }
  if (engine?.refuse !== undefined || rom?.refuse !== undefined) {
    const e = engine?.refuse; const r = rom?.refuse;
    if (e === undefined) out.refuse = { checked: false, match: false, why: "the engine recorded no refused pick for this battle", rom: r };
    else if (!e.applies) out.refuse = { checked: false, applies: false, match: r === undefined, why: e.why, rom: r ?? null };
    else if (r === undefined) out.refuse = { checked: false, applies: true, match: false, why: "the ROM drive recorded no refused pick", engine: e };
    else {
      const rows: Record<string, any> = {
        refused: row(true, r.refusedFrame !== undefined && r.notRefused !== true),
        pick: row(e.opponentPartyIndex, r.opponentPartyIndex),
        staged: row(e.staged === true, r.stagedSlot !== undefined),
        playerMon: row(e.playerPartyIndex, r.playerMonId),
        dismissed: row(true, r.done === true && r.chooseInputFrame !== undefined),
        cursorBack: row(e.opponentPartyIndex, r.cursorBack),
      };
      if (frames !== null) {
        rows.aToInput = row(frames.refuseAToInput, diff(r.inputFrame, r.aFrame));
        rows.dismissToPicker = row(frames.refuseDismissToPicker, diff(r.chooseInputFrame, r.dismissFrame));
      }
      out.refuse = { checked: true, applies: true, timed: frames !== null, ...rows, match: Object.values(rows).every((x) => x.match) };
    }
    match &&= out.refuse.match;
    matchExceptKnown &&= out.refuse.match;
  }
  return { ...out, match, ...(knownDifference === null ? {} : { knownDifference, matchExceptKnown }) };
}
