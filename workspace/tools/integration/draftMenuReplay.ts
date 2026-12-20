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
export type DraftActionOption = DraftDeclineOption | DraftNoopOption;
export type AnyDraftMenuOption = DraftMenuOption | DraftActionOption;

const BAD = (value: string) => new Error(`the draft-menu option wants R:close|others|deselect|decline[:a|b]|noop[:KEYS[:rents]] with round >= 2 (KEYS from ${NOOP_KEYS.join("+")}, rents 0..2), got "${value}"`);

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
  throw BAD(value);
}

/** rpa8: what the engine does on the ROM's press schedule: [key, advance the engine's input state first held after the previous press, advance sent] per press, then the rows the ROM records. */
export type EngineDraftAction = {
  ready: [string, number][];
  sent: [string, number][];
  ballTrace?: [number, [number, number][]][];
  nextInput?: number;
  draws?: number | null;
  keyRows?: { key: string; idx: number; nextInput: number; draws: number | null; cursor: number; selected: number[]; reacted: boolean }[];
  selected: number[];
  cursor: number;
  balls: [number, number][];
};

/** The engine's own menu variant: advances from the last press (itself the first) to the first advance that takes a cursor key, the LCG steps over them, the six pick numbers and the cursor. */
export type EngineDraftMenu = { nextInput: number; draws: number | null; selected: number[]; cursor: number };

const row = (engine: unknown, rom: unknown) => ({ engine, rom, match: JSON.stringify(engine) === JSON.stringify(rom) });

/** The ROM's balls as [slot, tile] (the sprite's tile above its sheet start, 0 / 16 / 32: the frame the screen shows). */
export const romBallTiles = (balls: unknown): [number, number][] | null => Array.isArray(balls) ? (balls as number[][]).map((b) => [b[0]!, b[1]!]) : null;

export function draftActionCompare(option: DraftActionOption, rom: any, engine: EngineDraftAction | null): Record<string, any> {
  const rows: Record<string, any> = { done: row(true, rom.done === true), variant: row(option.variant, rom.variant) };
  let lag: { engine: unknown; rom: unknown; match: boolean } | null = null;
  const romPresses: [number, string, number][] = rom.presses ?? [];
  if (engine !== null) {
    rows.ready = row(engine.ready, romPresses.map((p) => [p[1], p[2]]));
    rows.sent = row(engine.sent, romPresses.map((p) => [p[1], p[0]]));
    if (option.variant === "decline") {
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
      // the ROM's sprite struct leads the screen: the engine shows a ball's tile (ballAnim.ts displayTile) 1 or 2 advances behind the sprite's own tileNum. Strict: the first advance the tiles differ. Lagged: the first
      // advance at which the engine's tile is none of the ROM's tiles of that advance and the two before it.
      const romAt = new Map<number, [number, number][]>((rom.ballTrace as [number, number[][]][]).map(([i, bs]) => [i, bs.map((b) => [b[0]!, b[1]!] as [number, number])]));
      const strict = engine.ballTrace.find(([i, bs]) => romAt.has(i) && JSON.stringify(romAt.get(i)) !== JSON.stringify(bs));
      const lagged = engine.ballTrace.find(([i, bs]) => {
        const r = romAt.get(i);
        if (r === undefined) return false;
        if (r.length !== bs.length || r.some((x, k) => x[0] !== bs[k]![0])) return true;
        return bs.some(([slot, tile], k) => ![i, i - 1, i - 2].some((j) => (romAt.get(j)?.[k]?.[1] ?? tile) === tile) || romAt.get(i)![k]![0] !== slot);
      });
      rows.ballTrace = { engine: strict ? [strict[0], strict[1]] : null, rom: strict ? [strict[0], romAt.get(strict[0])] : null, match: strict === undefined };
      lag = { engine: lagged ? [lagged[0], lagged[1]] : null, rom: lagged ? [lagged[0], romAt.get(lagged[0])] : null, match: lagged === undefined };
    }
  }
  const match = engine !== null && Object.values(rows).every((x) => x.match);
  // the ball rows alone may differ, and only inside the display lag: a known class, not a match
  const exceptKnown = engine !== null && lag !== null && lag.match && Object.entries(rows).every(([k, x]) => x.match || k === "balls" || k === "ballTrace");
  return { checked: true, applies: true, timed: engine !== null, ...rows, ...(lag ? { ballLag: lag } : {}), match, knownDifference: !match && exceptKnown ? "ball-display-lag" : null, matchExceptKnown: match || exceptKnown };
}

export function draftMenuCompare(option: AnyDraftMenuOption, rom: any, engine: EngineDraftMenu | EngineDraftAction | null): Record<string, any> {
  if (option.variant === "decline" || option.variant === "noop") {
    if (rom === undefined || rom === null) return { checked: false, applies: false, match: true, matchExceptKnown: true, why: `the run did not reach the draft of round ${option.round}` };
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
