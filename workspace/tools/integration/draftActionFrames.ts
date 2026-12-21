// rpa8: the engine's rental screen on the ROM's press schedule (romRoundDriver.py DraftActionScript): the three rentals and NO / B at the confirm (D12), or the no-op keys (D4). Same frame convention as
// draftMenuFrames.ts: the press is advance 1 of its own measure. The engine starts where its screen first takes a cursor key, from the ROM's rental slots and its gRngValue there, and plays each logged
// press at the ROM's advance (or the first one after it that the engine takes, which is a difference the compare reports).
import "../../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick, type EngineState } from "../../src/engine/core.ts";
import { advanceRngValue } from "../../src/engine/rng.ts";
import { ballAnimTile } from "../../src/engine/ballAnim.ts";
import type { GbaButton } from "../../src/input.ts";
import { type DraftActionOption, type EngineDraftAction } from "./draftMenuReplay.ts";
import { slotsOfSetIds } from "./draftHoldFrames.ts";
import { CURSOR_MOVE_PHASE_MAX_WIDTH, CURSOR_MOVE_PHASE_MIN_WIDTH, cursorMoveWidth } from "../../src/engine/factoryDraftScreen.ts";
import frontierMons from "../../src/data/gen/battle-frontier-mons.json" with { type: "json" };

const NONE: ReadonlySet<GbaButton> = new Set();
const press = (st: EngineState, b?: GbaButton) => tick(st, b ? new Set([b]) : NONE);
const sig = (s: EngineState) => JSON.stringify([s.draftScreen.mode, s.draftScreen.menuCursorPos, s.draftScreen.cursorPos, s.summaryScreen.isOpen, s.draftScreen.selectedIds, s.draftScreen.yesNoCursorPos, s.draftScreen.confirmReveal?.phase ?? null]);
const accepts = (st: EngineState, b: GbaButton) => sig(press(st, b)) !== sig(press(st));
/** The ROM's driver tests every press on the choose screen (and the no-op keys) with RIGHT (_takes_right), so the engine's ready advance is the one that takes RIGHT; the menu's and the confirm's keys are probed as themselves. */
const probe = (k: string, noop: boolean, st: EngineState): GbaButton => (noop || (st.draftScreen.mode === "cursor" && !st.draftScreen.confirmReveal) ? "RIGHT" : (k as GbaButton));
/** Whether pressing `b` changes anything the screen keeps (the whole engine state, the key's own effect on `tick`) against pressing nothing. */
const reacts = (st: EngineState, b: GbaButton) => JSON.stringify(press(st, b)) !== JSON.stringify(press(st));
function lcgDraws(a: number, b: number, limit = 20000): number | null {
  let v = a >>> 0;
  for (let i = 0; i <= limit; i += 1) {
    if (v === b >>> 0) return i;
    v = advanceRngValue(v);
  }
  return null;
}
const balls = (s: EngineState): [number, number][] => s.draftScreen.ballAnims.flatMap((b, i) => (b !== null && b !== undefined ? [[i, ballAnimTile(b)] as [number, number]] : []));

/** `rom`: the ROM record's `rentalMons`, `rngStart` and `presses` ([advance, key, ready advance], advances counted from the ROM's start). */
export function measureEngineDraftAction(option: DraftActionOption, rom: { rentalMons?: readonly number[]; rngStart?: number; presses: readonly (readonly [number, string, number])[]; keyRows?: readonly { skipped?: string }[] }, onFrame?: (t: number, st: EngineState) => void): EngineDraftAction {
  let cur = createInitialState({ buttonMode: "lEqualsA" });
  // bal1: the ROM views are round >= 2 drafts
  cur = { ...cur, draftScreen: { ...cur.draftScreen, chainedDraft: true } };
  if (rom.rentalMons !== undefined && rom.rentalMons.length >= 6) {
    // the same-species check (isSelectSpeciesValid) reads `rentals`, which the screen's own text does not (`slots`)
    const entries = (frontierMons as unknown as { entries: { species: string }[] }).entries;
    cur = { ...cur, draftScreen: { ...cur.draftScreen, slots: slotsOfSetIds(rom.rentalMons), rentals: cur.draftScreen.rentals.map((r, i) => ({ ...r, species: entries[rom.rentalMons![i]!]!.species })) as typeof cur.draftScreen.rentals } };
  }
  for (let n = 0; n < 600 && !accepts(cur, "RIGHT"); n += 1) cur = press(cur);
  if (rom.rngStart !== undefined) cur = { ...cur, rngValue: rom.rngStart >>> 0 };
  const bandBefore: (number | null)[] = [];
  const onBand = (st: EngineState) => { const sl = st.draftScreen.slots[st.draftScreen.cursorPos]; const w = sl === undefined ? 0 : cursorMoveWidth(sl.species, sl.category); return st.draftScreen.mode === "cursor" && w >= CURSOR_MOVE_PHASE_MIN_WIDTH && w <= CURSOR_MOVE_PHASE_MAX_WIDTH ? w : null; };
  const ready: [string, number][] = [], sent: [string, number][] = [], ballTrace: [number, [number, number][]][] = [];
  const keyRows: NonNullable<EngineDraftAction["keyRows"]> = [];
  let t = 0, tail: EngineDraftAction | null = null, refusedIdx: number | null = null, refusalDelay: number | null = null, lastSent = 0;
  const lastIdx = rom.presses.length - 1;
  // the no-op keys are the script's last presses (menu DOWN / UP of the rentals are the same buttons, but not no-ops)
  const noopFrom = option.variant === "noop" ? rom.presses.length - (option.keys.length - (rom.keyRows ?? []).filter((r) => r.skipped !== undefined).length) : Infinity;
  for (const [k, [idx, key]] of rom.presses.entries()) {
    const b = key as GbaButton, noop = k >= noopFrom;
    let readyAt: number | null = null;
    for (; t < idx + 600; t += 1) {
      if (refusedIdx === null && cur.draftScreen.mode === "invalid" && accepts(cur, "A")) [refusedIdx, refusalDelay] = [t, t - lastSent];
      if (readyAt === null && accepts(cur, probe(key, noop, cur))) readyAt = t;
      if (t >= idx && readyAt !== null) break;
      ballTrace.push([t, balls(cur)]);
      onFrame?.(t, cur);
      cur = press(cur);
    }
    if (readyAt === null) throw new Error(`the engine's draft screen never took ${key} (ROM advance ${idx})`);
    ready.push([key, readyAt]);
    sent.push([key, t]);
    bandBefore.push(onBand(cur));
    lastSent = t;
    const rng0 = cur.rngValue, reacted = noop && reacts(cur, b);
    ballTrace.push([t, balls(cur)]);
    onFrame?.(t, cur);
    cur = press(cur, b);
    t += 1;
    const finalDecline = (option.variant === "decline" || option.variant === "refuse") && k === lastIdx;
    if (noop || finalDecline) {
      // advances from this press (itself the first) to the first that takes a cursor key
      let c = cur, n = 1;
      for (; n < 600 && !accepts(c, "RIGHT"); n += 1) { if (k === lastIdx) onFrame?.(t + n - 1, c); c = press(c); }
      if (k === lastIdx && onFrame) for (let m = 0, d = c; m < 12; m += 1, d = press(d)) onFrame(t + n - 1 + m, d);
      if (finalDecline) tail = { ready, sent, bandBefore, ballTrace, ...(option.variant === "refuse" ? { refusedIdx, refusalDelay } : {}), nextInput: n, draws: lcgDraws(rng0, c.rngValue), selected: [...c.draftScreen.selectedIds], cursor: c.draftScreen.cursorPos, balls: balls(c) };
      else keyRows.push({ key, idx: t - 1, nextInput: n, draws: lcgDraws(rng0, c.rngValue), cursor: c.draftScreen.cursorPos, selected: [...c.draftScreen.selectedIds], reacted });
      if (k === lastIdx && !finalDecline) tail = { ready, sent, bandBefore, ballTrace, keyRows, selected: [...c.draftScreen.selectedIds], cursor: c.draftScreen.cursorPos, balls: balls(c) };
    }
  }
  if (tail === null) tail = { ready, sent, bandBefore, ballTrace, ...(option.variant === "noop" ? { keyRows } : {}), selected: [...cur.draftScreen.selectedIds], cursor: cur.draftScreen.cursorPos, balls: balls(cur) };
  return tail;
}

if (process.argv[1]?.endsWith("draftActionFrames.ts")) {
  // by hand: draftActionFrames.ts DRIVE.json BATTLE  (a ROM drive json: the engine on that battle's recorded press schedule)
  const drive = JSON.parse((await import("node:fs")).readFileSync(process.argv[2]!, "utf8"));
  const rec = drive.battles[Number(process.argv[3] ?? 0)].between.draftMenu;
  const option = (rec.variant === "decline" ? { round: rec.round, variant: "decline", via: rec.via } : rec.variant === "refuse" ? { round: rec.round, variant: "refuse", slot: rec.slot ?? null, stage: rec.stage === true } : { round: rec.round, variant: "noop", keys: rec.keys, rents: rec.rents }) as DraftActionOption;
  rec.keyRows ??= [];
  console.log(JSON.stringify(measureEngineDraftAction(option, { rentalMons: rec.rentalMons, rngStart: rec.rngStart, presses: rec.presses, keyRows: rec.keyRows })));
}
