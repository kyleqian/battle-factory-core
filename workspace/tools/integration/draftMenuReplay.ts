// rpa1 option 2 (docs/parity-mac/round-replay.md, "The rental screen's menu variants"): the pure half of REPLAY_DRAFT_MENU=R:variant (--draft-menu): parsing and the compare of what the engine's
// rental screen does after the variant's last press against what the ROM's did (romRoundDriver.py DraftMenuScript). No emulator and no engine import; the engine's measurement is draftMenuFrames.ts.

export const DRAFT_MENU_VARIANTS = ["close", "others", "deselect"] as const;
export type DraftMenuVariant = (typeof DRAFT_MENU_VARIANTS)[number];
export type DraftMenuOption = { round: number; variant: DraftMenuVariant };

export function parseDraftMenu(value: string | undefined): DraftMenuOption | null {
  if (value === undefined || value === "") return null;
  const m = /^(\d+):([A-Za-z]+)$/.exec(value);
  const variant = m?.[2]?.toLowerCase();
  if (m === null || !(DRAFT_MENU_VARIANTS as readonly string[]).includes(variant!) || Number(m[1]) < 2) {
    throw new Error(`the draft-menu option wants R:close|others|deselect with round >= 2, got "${value}"`);
  }
  return { round: Number(m[1]), variant: variant as DraftMenuVariant };
}

/** The engine's own menu variant: advances from the last press (itself the first) to the first advance that takes a cursor key, the LCG steps over them, the six pick numbers and the cursor. */
export type EngineDraftMenu = { nextInput: number; draws: number | null; selected: number[]; cursor: number };

const row = (engine: unknown, rom: unknown) => ({ engine, rom, match: JSON.stringify(engine) === JSON.stringify(rom) });

export function draftMenuCompare(option: DraftMenuOption, rom: any, engine: EngineDraftMenu | null): Record<string, any> {
  if (rom === undefined || rom === null) return { checked: false, applies: false, match: true, matchExceptKnown: true, why: `the run did not reach the draft of round ${option.round}` };
  const rows: Record<string, any> = { done: row(true, rom.done === true), variant: row(option.variant, rom.variant) };
  if (engine !== null) {
    rows.nextInput = row(engine.nextInput, rom.nextInput ?? null);
    rows.draws = row(engine.draws, rom.draws ?? null);
    rows.selected = row(engine.selected, rom.selected ?? null);
    rows.cursor = row(engine.cursor, rom.cursor ?? null);
  }
  const match = Object.values(rows).every((x) => x.match);
  return { checked: true, applies: true, timed: engine !== null, ...rows, match, knownDifference: null, matchExceptKnown: match };
}
