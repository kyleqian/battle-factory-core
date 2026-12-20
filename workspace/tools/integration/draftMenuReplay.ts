// rpa1 option 2 (docs/parity-mac/round-replay.md, "The rental screen's menu variants"): the pure half of REPLAY_DRAFT_MENU=R:variant (--draft-menu): parsing and the compare of what the engine's
// rental screen does after the variant's last press against what the ROM's did (romRoundDriver.py DraftMenuScript). No emulator and no engine import; the engine's measurement is draftMenuFrames.ts.

export const DRAFT_MENU_VARIANTS = ["close", "others", "deselect"] as const;
export type DraftMenuVariant = (typeof DRAFT_MENU_VARIANTS)[number];
export type DraftMenuOption = { round: number; variant: DraftMenuVariant };

// rpa8: `R:decline[:a|b]` (rent three, then NO via A, or B, at the confirm) and `R:noop[:KEYS[:rents]]` (KEYS = `+` list, rents 0..2 first): the rental screen's no-op keys (D4) and the confirm's NO / B (D12)
export const NOOP_KEYS = ["UP", "DOWN", "L", "R", "SELECT", "START"] as const;
export type NoopKey = (typeof NOOP_KEYS)[number];
export type DraftDeclineOption = { round: number; variant: "decline"; via: "A" | "B" };
export type DraftNoopOption = { round: number; variant: "noop"; keys: NoopKey[]; rents: number };
// rpa10: `R:refuse[:slot][:stage]`: rent the first pick, RENT a second Pokemon of its species (D11: the screen refuses it), dismiss the message; `slot` = the refused one (0..5), `stage` = write a legal pair into the draft when it has none
export type DraftRefuseOption = { round: number; variant: "refuse"; slot: number | null; stage: boolean };
export type DraftActionOption = DraftDeclineOption | DraftNoopOption | DraftRefuseOption;
export type AnyDraftMenuOption = DraftMenuOption | DraftActionOption;

const BAD = (value: string) => new Error(`the draft-menu option wants R:close|others|deselect|decline[:a|b]|noop[:KEYS[:rents]]|refuse[:slot][:stage] with round >= 2 (KEYS from ${NOOP_KEYS.join("+")}, rents 0..2, slot 0..5), got "${value}"`);

export function parseDraftMenu(value: string | undefined): AnyDraftMenuOption | null {
  if (value === undefined || value === "") return null;
  const parts = value.split(":");
  if (!/^\d+$/.test(parts[0]!) || Number(parts[0]) < 2 || parts.length < 2) throw BAD(value);
  const round = Number(parts[0]), variant = parts[1]!.toLowerCase();
  if (parts.length === 2 && (DRAFT_MENU_VARIANTS as readonly string[]).includes(variant)) return { round, variant: variant as DraftMenuVariant };
  if (variant === "decline" && parts.length <= 3 && (parts.length === 2 || /^[abAB]$/.test(parts[2]!))) return { round, variant: "decline", via: parts.length === 3 ? (parts[2]!.toUpperCase() as "A" | "B") : "A" };
  if (variant === "noop" && parts.length <= 4) {
    const keys = parts.length > 2 && parts[2] !== "" ? parts[2]!.toUpperCase().split("+") : [...NOOP_KEYS];
    const rents = parts.length === 4 ? (/^\d+$/.test(parts[3]!) ? Number(parts[3]) : -1) : 0;
    if (keys.length >= 1 && keys.length <= 12 && keys.every((k) => (NOOP_KEYS as readonly string[]).includes(k)) && rents >= 0 && rents <= 2) return { round, variant: "noop", keys: keys as NoopKey[], rents };
  }
  if (variant === "refuse" && parts.length <= 4) {
    const rest = parts.slice(2).map((x) => x.toLowerCase()), slots = rest.filter((x) => /^[0-5]$/.test(x)), stages = rest.filter((x) => x === "stage");
    if (slots.length <= 1 && stages.length <= 1 && slots.length + stages.length === rest.length) return { round, variant: "refuse", slot: slots.length ? Number(slots[0]) : null, stage: stages.length === 1 };
  }
  throw BAD(value);
}

/** rpa8: what the engine does on the ROM's press schedule: [key, advance the engine's input state first held after the previous press, advance sent] per press, then the rows the ROM records. */
export type EngineDraftAction = {
  ready: [string, number][];
  sent: [string, number][];
  ballTrace?: [number, [number, number][]][];
  nextInput?: number;
  draws?: number | null;
  /** rpa10 (refuse): the first advance the engine's refusal takes input (mode "invalid" and A accepted; the ROM's STATE_CHOOSE_MONS_INVALID read), and the advances from the RENT press to it */
  refusedIdx?: number | null;
  refusalDelay?: number | null;
  /** rpa10b (refuse): per press, the name + category width (px) of the slot the engine's cursor sat on when the press was sent if it is in the rpa1 phase band (66..84 px), else null */
  bandBefore?: (number | null)[];
  keyRows?: { key: string; idx: number; nextInput: number; draws: number | null; cursor: number; selected: number[]; reacted: boolean }[];
  selected: number[];
  cursor: number;
  balls: [number, number][];
};

/** The engine's own menu variant: advances from the last press (itself the first) to the first advance that takes a cursor key, the LCG steps over them, the six pick numbers and the cursor. */
export type EngineDraftMenu = { nextInput: number; draws: number | null; selected: number[]; cursor: number };

/** rpa10b: the refuse view's class (docs/parity-mac/round-replay.md, "The rental screen's same-species refusal"): the ROM's CPU pass around the RENT press and after a band landing is priced by the sound mixer's VBlank cost, which the engine cannot see. */
export const REFUSE_LAG_CLASS = "rom-cpu-lag-frame-refuse";

const row = (engine: unknown, rom: unknown) => ({ engine, rom, match: JSON.stringify(engine) === JSON.stringify(rom) });

/** The ROM's balls as [slot, tile] (the sprite's tile above its sheet start, 0 / 16 / 32: the frame the screen shows). */
export const romBallTiles = (balls: unknown): [number, number][] | null => Array.isArray(balls) ? (balls as number[][]).map((b) => [b[0]!, b[1]!]) : null;

/**
 * Class `rom-cpu-lag-frame-refuse` (rpa10b), the exact shapes the 8 views and the sweep showed, nothing else:
 *  - the refusal message comes the engine's advance or one earlier (the ROM's refusal pass fits its frame or overruns it, by the mixer's phase), the refused advance moves with it;
 *  - the dismiss A, the last press, is ready that same one advance earlier, and no other advance moves;
 *  - a press taken in cursor mode (a RIGHT, or the A that rents: both wait for the screen to take RIGHT) is ready one advance after the engine's when the cursor sat on a phase-band slot (66..84 px) the engine does not price as a lag (< 79 px), and one before it when it does (>= 79 px);
 *  - the balls may trail the ROM's struct tile by up to 2 advances (the engine's ball logic runs 1-2 advances behind the ROM's around a ROM CPU slip; 2179428) or lead it by up to 2 (the ROM's lost AnimateSprites frames; one view, 2179453: lead 1 at 11 advances, 2 at one; pixel-checked in bal1: they differ in pixels, so a real difference the class tolerates);
 *  - every other row (sent, the next input, draws, picks, cursor, the final balls) is the engine's exactly.
 */
/** factoryDraftScreen.ts CURSOR_MOVE_LAG_MIN_WIDTH: the width from which the engine prices a landing as a lag frame */
const PHASE_LAG_MIN_WIDTH = 79;
/** bal1: the engine's rented balls show the ROM's struct tile of the same advance or the one before (light / heavy iteration), nothing older. */
const BALL_TRAIL = 1;
const REFUSE_BALL_TRAIL = 2;
const REFUSE_BALL_LEAD = 2;

function refuseSlipOk(rows: Record<string, any>, romPresses: [number, string, number][], engine: EngineDraftAction, lag: { match: boolean } | null): boolean {
  const delayDiff = typeof rows.refusalDelay?.rom === "number" && typeof rows.refusalDelay?.engine === "number" ? rows.refusalDelay.rom - rows.refusalDelay.engine : null;
  const idxDiff = typeof rows.refusedIdx?.rom === "number" && typeof rows.refusedIdx?.engine === "number" ? rows.refusedIdx.rom - rows.refusedIdx.engine : null;
  if (delayDiff === null || idxDiff === null || (delayDiff !== 0 && delayDiff !== -1) || idxDiff !== delayDiff) return false;
  const eng = engine.ready, rom = romPresses.map((p) => [p[1], p[2]] as [string, number]), band = engine.bandBefore ?? [];
  if (eng.length !== rom.length) return false;
  const readyOk = eng.every(([key, at], k) => {
    const d = rom[k]![1] - at;
    return rom[k]![0] === key && (k === eng.length - 1 ? d === delayDiff : d === 0 || (band[k] != null && (d === 1 ? band[k]! < PHASE_LAG_MIN_WIDTH : d === -1 && band[k]! >= PHASE_LAG_MIN_WIDTH)));
  });
  if (!readyOk || lag === null || !lag.match) return false;
  return Object.entries(rows).every(([k, x]) => x.match || ["ready", "refusedIdx", "refusalDelay", "balls", "ballTrace"].includes(k)) && (rows.balls?.match === true);
}

export function draftActionCompare(option: DraftActionOption, rom: any, engine: EngineDraftAction | null): Record<string, any> {
  const rows: Record<string, any> = { done: row(true, rom.done === true), variant: row(option.variant, rom.variant) };
  type Lag = { engine: unknown; rom: unknown; match: boolean };
  let lag = null as Lag | null, lagWide = null as Lag | null;
  const romPresses: [number, string, number][] = rom.presses ?? [];
  if (engine !== null) {
    rows.ready = row(engine.ready, romPresses.map((p) => [p[1], p[2]]));
    rows.sent = row(engine.sent, romPresses.map((p) => [p[1], p[0]]));
    if (option.variant === "refuse") {
      const romDelay = typeof rom.refusedIdx === "number" && typeof rom.refusePressIdx === "number" ? rom.refusedIdx - rom.refusePressIdx : null;
      rows.refused = row(engine.refusedIdx !== null && engine.refusedIdx !== undefined, rom.refusedState === 11);
      rows.refusedIdx = row(engine.refusedIdx ?? null, rom.refusedIdx ?? null);
      rows.refusalDelay = row(engine.refusalDelay ?? null, romDelay);
    }
    if (option.variant === "decline" || option.variant === "refuse") {
      rows.nextInput = row(engine.nextInput, rom.nextInput ?? null);
      rows.draws = row(engine.draws, rom.draws ?? null);
    } else {
      rows.keyRows = row((engine.keyRows ?? []).map((k) => [k.key, k.nextInput, k.draws]), (rom.keyRows ?? []).filter((k: any) => k.skipped === undefined).map((k: any) => [k.key, k.nextInput, k.draws]));
      rows.noReaction = row((engine.keyRows ?? []).map((k) => k.reacted), (rom.keyRows ?? []).filter((k: any) => k.skipped === undefined).map(() => false));
      rows.keyState = row((engine.keyRows ?? []).map((k) => [k.cursor, k.selected]), (rom.keyRows ?? []).filter((k: any) => k.skipped === undefined).map((k: any) => [k.cursor, k.selected]));
    }
    rows.selected = row(engine.selected, rom.selected ?? null);
    rows.cursor = row(engine.cursor, rom.cursor ?? null);
    rows.balls = row(engine.balls, romBallTiles(rom.balls));
    if (Array.isArray(rom.ballTrace) && engine.ballTrace !== undefined) {
      // bal1: the engine shows a ball's tile (ballAnim.ts displayTile) as the ROM's struct tile of the same advance (light iteration) or of the advance before (heavy: the mon pic's affine sprites, 3 rents confirmed): nothing
      // older. Strict: the first advance the tiles differ. Lagged: the first advance at which the engine's tile is none of the ROM's tiles of that advance and BALL_TRAIL before it.
      const romAt = new Map<number, [number, number][]>((rom.ballTrace as [number, number[][]][]).map(([i, bs]) => [i, bs.map((b) => [b[0]!, b[1]!] as [number, number])]));
      const strict = engine.ballTrace.find(([i, bs]) => romAt.has(i) && JSON.stringify(romAt.get(i)) !== JSON.stringify(bs));
      const lagWithin = (window: number, lead: number) => engine.ballTrace!.find(([i, bs]) => {
        const r = romAt.get(i);
        if (r === undefined) return false;
        if (r.length !== bs.length || r.some((x, k) => x[0] !== bs[k]![0])) return true;
        return bs.some(([slot, tile], k) => !Array.from({ length: window + lead + 1 }, (_, d) => i + lead - d).some((j) => (romAt.get(j)?.[k]?.[1] ?? tile) === tile) || romAt.get(i)![k]![0] !== slot);
      });
      const lagged = lagWithin(BALL_TRAIL, 0), wide = option.variant === "refuse" ? lagWithin(REFUSE_BALL_TRAIL, REFUSE_BALL_LEAD) : lagged;
      const shape = (x: typeof lagged) => ({ engine: x ? [x[0], x[1]] : null, rom: x ? [x[0], romAt.get(x[0])] : null, match: x === undefined });
      rows.ballTrace = { engine: strict ? [strict[0], strict[1]] : null, rom: strict ? [strict[0], romAt.get(strict[0])] : null, match: strict === undefined };
      lag = shape(lagged);
      lagWide = shape(wide);
    }
  }
  const match = engine !== null && Object.values(rows).every((x) => x.match);
  // the ball rows alone may differ, and only inside the display lag: a known class, not a match
  const exceptKnown = engine !== null && lag !== null && lag.match && Object.entries(rows).every(([k, x]) => x.match || k === "balls" || k === "ballTrace");
  const refuseClass = !match && !exceptKnown && engine !== null && option.variant === "refuse" && refuseSlipOk(rows, romPresses, engine, lagWide);
  const knownDifference = match ? null : exceptKnown ? "ball-display-lag" : refuseClass ? REFUSE_LAG_CLASS : null;
  return { checked: true, applies: true, timed: engine !== null, ...rows, ...(lag ? { ballLag: lag, ...(lagWide && lagWide.match && !lag.match ? { ballLagWide: lagWide } : {}) } : {}), match, knownDifference, matchExceptKnown: match || knownDifference !== null };
}

export function draftMenuCompare(option: AnyDraftMenuOption, rom: any, engine: EngineDraftMenu | EngineDraftAction | null): Record<string, any> {
  if (option.variant === "decline" || option.variant === "noop" || option.variant === "refuse") {
    if (rom === undefined || rom === null) return { checked: false, applies: false, match: true, matchExceptKnown: true, why: `the run did not reach the draft of round ${option.round}` };
    if (option.variant === "refuse" && typeof rom.notApplied === "string") return { checked: true, applies: false, match: true, matchExceptKnown: true, why: rom.notApplied };
    return draftActionCompare(option, rom, engine as EngineDraftAction | null);
  }
  if (rom === undefined || rom === null) return { checked: false, applies: false, match: true, matchExceptKnown: true, why: `the run did not reach the draft of round ${option.round}` };
  const rows: Record<string, any> = { done: row(true, rom.done === true), variant: row(option.variant, rom.variant) };
  if (engine !== null) {
    const e = engine as EngineDraftMenu;
    rows.nextInput = row(e.nextInput, rom.nextInput ?? null);
    rows.draws = row(e.draws, rom.draws ?? null);
    rows.selected = row(e.selected, rom.selected ?? null);
    rows.cursor = row(e.cursor, rom.cursor ?? null);
  }
  const match = Object.values(rows).every((x) => x.match);
  return { checked: true, applies: true, timed: engine !== null, ...rows, match, knownDifference: null, matchExceptKnown: match };
}
