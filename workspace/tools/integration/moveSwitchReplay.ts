// rpa5: SELECT move switching in the round replay (docs/parity-mac/round-replay.md "Move switching"). Pure: the option, the key presses, the facts both sides
// record, and the compare. ROM: battle_controller_player.c HandleInputChooseMove (SELECT, :599-612) and HandleMoveSwitching (:668-840).
import { initialMoveSwitchTarget, moveSwitchTargetAfter, swapPackedPpBonuses } from "../../src/engine/battleMoveSwitching.ts";

export type MoveSwitchEntry = Readonly<{ battle: number; source: 0 | 1 | 2 | 3; target: 0 | 1 | 2 | 3 }>;
type Slot = 0 | 1 | 2 | 3;
type Direction = "LEFT" | "RIGHT" | "UP" | "DOWN";

/** `N:a:b[,N:a:b...]`: in battle N (0-based over the run) swap move slots a and b at the first fight menu. Empty / absent: no entries. */
export function parseMoveSwitch(text: string | undefined | null): MoveSwitchEntry[] {
  if (text === undefined || text === null || text.trim() === "") return [];
  const seen = new Set<number>();
  return text.split(",").map((part) => {
    const m = /^(\d+):([0-3]):([0-3])$/.exec(part.trim());
    if (m === null) throw new Error(`move switch "${part}": expected N:a:b with N a battle number and a, b move slots 0..3`);
    const [battle, source, target] = [Number(m[1]), Number(m[2]), Number(m[3])] as [number, Slot, Slot];
    if (source === target) throw new Error(`move switch "${part}": a and b must differ`);
    if (seen.has(battle)) throw new Error(`move switch "${part}": battle ${battle} is named twice`);
    seen.add(battle);
    return { battle, source, target };
  });
}

export function moveSwitchFor(entries: readonly MoveSwitchEntry[], battle: number): MoveSwitchEntry | null {
  return entries.find((e) => e.battle === battle) ?? null;
}

/** The D-pad presses that bring `gMultiUsePlayerCursor` from its entry value to `target` (LEFT/RIGHT flip bit 0, UP/DOWN bit 1; :745-835), each checked against the rule. */
export function targetPresses(source: Slot, target: Slot, numMoves = 4): Direction[] {
  let cursor = initialMoveSwitchTarget(source);
  const presses: Direction[] = [];
  const press = (d: Direction) => {
    const next = moveSwitchTargetAfter(cursor, d);
    // RIGHT / DOWN refuse a slot past the move count (:773, :820)
    if (next !== cursor && next >= numMoves) throw new Error(`move switch: slot ${target} is past the ${numMoves} moves`);
    cursor = next; presses.push(d);
  };
  if ((cursor & 1) !== (target & 1)) press((target & 1) !== 0 ? "RIGHT" : "LEFT");
  if ((cursor & 2) !== (target & 2)) press((target & 2) !== 0 ? "DOWN" : "UP");
  if (cursor !== target) throw new Error(`move switch: cannot reach slot ${target}`);
  return presses;
}

/** The slot a move that sat in `slot` has after slots `a` and `b` were swapped. */
export function slotAfterSwap(slot: number, a: number, b: number): number {
  return slot === a ? b : slot === b ? a : slot;
}

export type MoveSwitchBattlerFacts = { partyIndex: number; species: number; moves: number[]; pp: number[]; ppBonuses: number };
export type MoveSwitchMemberFacts = { moves: number[]; pp: number[]; ppBonuses: number } | null;
export type MoveSwitchFacts = { battler: MoveSwitchBattlerFacts; party: MoveSwitchMemberFacts[]; rng: number };

/** The engine's facts from its rules context (the player's battler 0 and the three party members, in party-id order) and the battle RNG. */
export function engineMoveSwitchFacts(rc: any, rng: number): MoveSwitchFacts {
  const b = rc.battlers[0];
  return {
    battler: { partyIndex: b.partyIndex, species: b.species, moves: [...b.moves], pp: [...b.pp], ppBonuses: b.ppBonuses },
    party: (rc.party.player as any[]).slice(0, 3).map((m) => ({ moves: [...m.moves], pp: [...m.pp], ppBonuses: m.ppBonuses })),
    rng: rng >>> 0,
  };
}

function swapped<T>(values: readonly T[], a: number, b: number): T[] {
  const next = [...values];
  next[a] = values[b]!; next[b] = values[a]!;
  return next;
}

/** What `before` must become after the swap (the battler and its party mon swap; every other member is untouched; nothing else moves). */
export function expectedAfterSwap(before: MoveSwitchFacts, a: number, b: number): MoveSwitchFacts {
  const swapMember = <T extends { moves: number[]; pp: number[]; ppBonuses: number }>(m: T): T =>
    ({ ...m, moves: swapped(m.moves, a, b), pp: swapped(m.pp, a, b), ppBonuses: swapPackedPpBonuses(m.ppBonuses, a, b) });
  return {
    battler: swapMember(before.battler),
    party: before.party.map((m, i) => (m !== null && i === before.battler.partyIndex ? swapMember(m) : m)),
    rng: before.rng,
  };
}

const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
/** A member the ROM reader could not decode on that frame (null) is skipped, as the wide compare skips an unread box. */
function partyDiff(e: MoveSwitchMemberFacts[], r: MoveSwitchMemberFacts[]) {
  return e.map((m, i) => ({ i, engine: m, rom: r[i] ?? null })).filter((p) => p.rom !== null && !same(p.engine, p.rom));
}

export type EngineMoveSwitch = {
  applied: boolean; why?: string; source: number; target: number; presses?: string[];
  moveId?: number; slotBefore?: number; slotAfter?: number; before?: MoveSwitchFacts; after?: MoveSwitchFacts; end?: MoveSwitchFacts;
};
export type RomMoveSwitch = {
  applied: boolean; source?: number; target?: number; entryTarget?: number | null; cursorAfter?: number | null;
  before?: MoveSwitchFacts; after?: MoveSwitchFacts; end?: MoveSwitchFacts; frames?: { select: number; confirm: number } | null;
};

/** The compare of one battle's move switch. Rows are `{engine, rom, match}`; `applies` false (engine could not, ROM did not) is a match that says why. */
export type MoveSwitchCompare = {
  checked: boolean; applies?: boolean; match: boolean; option: MoveSwitchEntry; why?: string; error?: string; engine?: unknown; rom?: unknown;
  moveId?: number; slotBefore?: number; slotAfter?: number; presses?: string[]; rows?: Record<string, { engine: unknown; rom: unknown; match: boolean }>; differing?: string[];
};
export function moveSwitchCompare(option: MoveSwitchEntry, engine: EngineMoveSwitch | null, rom: RomMoveSwitch | null): MoveSwitchCompare {
  if (engine === null) return { checked: false, match: false, option, why: "the engine recorded no move switch" };
  if (!engine.applied) {
    const romAlso = rom !== null && rom.applied;
    return { checked: false, applies: false, match: !romAlso, option, why: engine.why ?? "not applied", ...(romAlso ? { error: "the ROM switched moves where the engine did not" } : {}) };
  }
  if (rom === null || !rom.applied) return { checked: false, match: false, option, why: "the ROM drive recorded no move switch", engine, rom };
  const rows: Record<string, { engine: unknown; rom: unknown; match: boolean }> = {};
  const row = (name: string, e: unknown, r: unknown, match = same(e, r)) => { rows[name] = { engine: e, rom: r, match }; };
  row("slots", [engine.source, engine.target], [rom.source ?? null, rom.target ?? null]);
  const entry = initialMoveSwitchTarget(engine.source as Slot);
  row("entryTarget", entry, rom.entryTarget ?? null);
  row("cursorAfter", engine.target, rom.cursorAfter ?? null);
  for (const stage of ["before", "after", "end"] as const) {
    const e = engine[stage]; const r = rom[stage];
    if (e === undefined || r === undefined) { row(stage, e ?? null, r ?? null, false); continue; }
    row(`${stage}Battler`, e.battler, r.battler);
    const diff = partyDiff(e.party, r.party);
    rows[`${stage}Party`] = { engine: diff.length ? diff.map((d) => d.engine) : e.party, rom: diff.length ? diff.map((d) => d.rom) : r.party, match: diff.length === 0 };
  }
  // Each side's own before -> after is exactly the permutation, and neither side's battle RNG moves across it. (The two sides' absolute RNG values are not compared: the engine's is the
  // aligned on-demand value at the action menu, the ROM's gRngValue has advanced by the frames' draws; the turn timeline already compares them where they are comparable.)
  for (const [side, record] of [["engine", engine], ["rom", rom]] as const) {
    const { before, after } = record as { before?: MoveSwitchFacts; after?: MoveSwitchFacts };
    if (before === undefined || after === undefined) { row(`${side}Permutation`, null, null, false); continue; }
    const expected = expectedAfterSwap(before, engine.source, engine.target);
    const ok = same(after.battler, expected.battler) && after.party.every((m, i) => m === null || expected.party[i] === null || same(m, expected.party[i]));
    row(`${side}Permutation`, ok, true, ok);
  }
  for (const [side, record] of [["engine", engine], ["rom", rom]] as const) {
    const { before, after } = record as { before?: MoveSwitchFacts; after?: MoveSwitchFacts };
    row(`${side}RngUntouched`, before === undefined || after === undefined ? null : after.rng === before.rng, true, before !== undefined && after !== undefined && after.rng === before.rng);
  }
  const names = Object.keys(rows);
  return { checked: true, applies: true, match: names.every((n) => rows[n]!.match), option, ...(engine.moveId === undefined ? {} : { moveId: engine.moveId, slotBefore: engine.slotBefore, slotAfter: engine.slotAfter }), presses: engine.presses, rows,
    differing: names.filter((n) => !rows[n]!.match) };
}

/** Persistence into the next battle, from the ROM alone: the swapped party mon (matched by personality in the two setups) shows its end-of-battle move order at the next battle's start. */
export function moveSwitchPersistence(setupBefore: any, setupNext: any, battlerPartyIndex: number, romEnd: MoveSwitchFacts | undefined) {
  if (setupNext === null || setupNext === undefined) return { checked: false, why: "no later battle" };
  if (romEnd === undefined) return { checked: false, why: "the ROM recorded no end-of-battle party" };
  const member = setupBefore?.snapshot?.parties?.player?.[battlerPartyIndex];
  if (member === undefined) return { checked: false, why: "no party record before" };
  const next = (setupNext.snapshot.parties.player as any[]).find((m) => m.personality === member.personality && m.species === member.species);
  if (next === undefined) return { checked: true, kept: false, match: true, why: "the swapped Pokemon left the team in the swap screen" };
  const end = romEnd.party[battlerPartyIndex];
  if (end === null || end === undefined) return { checked: false, why: "the ROM could not read the party mon at the end" };
  return { checked: true, kept: true, match: same(next.moves, end.moves), romEndMoves: end.moves, romNextStartMoves: next.moves, ppUpsNext: next.ppUps };
}
