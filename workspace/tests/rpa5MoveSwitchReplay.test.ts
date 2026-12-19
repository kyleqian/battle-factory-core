// Round replay, SELECT move switching (rpa5, docs/parity-mac/round-replay.md "Move switching"). Tier 1, no ROM: the option parsing, the D-pad presses the ROM's
// HandleMoveSwitching needs, the facts and their compare, the persistence check, and that the shell / driver plumbing adds nothing when the option is off.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  engineMoveSwitchFacts, expectedAfterSwap, moveSwitchCompare, moveSwitchFor, moveSwitchPersistence, parseMoveSwitch, slotAfterSwap, targetPresses,
  type EngineMoveSwitch, type MoveSwitchFacts, type RomMoveSwitch,
} from "../tools/integration/moveSwitchReplay.ts";

describe("rpa5 option parsing", () => {
  it("is empty when absent or blank", () => {
    for (const none of [undefined, null, "", "  "]) expect(parseMoveSwitch(none)).toEqual([]);
  });
  it("reads N:a:b and a comma list", () => {
    expect(parseMoveSwitch("0:0:1")).toEqual([{ battle: 0, source: 0, target: 1 }]);
    expect(parseMoveSwitch("2:3:0, 5:1:2")).toEqual([{ battle: 2, source: 3, target: 0 }, { battle: 5, source: 1, target: 2 }]);
    expect(moveSwitchFor(parseMoveSwitch("2:3:0,5:1:2"), 5)).toEqual({ battle: 5, source: 1, target: 2 });
    expect(moveSwitchFor(parseMoveSwitch("2:3:0"), 1)).toBeNull();
  });
  it("refuses a slot off the menu, a swap with itself, a battle named twice and junk", () => {
    for (const bad of ["0:0:4", "0:4:0", "0:1:1", "0:0:1,0:2:3", "x", "1:2", "1:2:3:0", "-1:0:1", "0:a:1", "0:0:1,"]) expect(() => parseMoveSwitch(bad), bad).toThrow(/move switch/);
  });
});

describe("rpa5 the cursor presses (battle_controller_player.c HandleMoveSwitching)", () => {
  it("enters on slot 0 (or 1 when the source is 0) and flips bit 0 by LEFT/RIGHT, bit 1 by UP/DOWN", () => {
    expect(targetPresses(0, 1)).toEqual([]); // the entry cursor is already 1
    expect(targetPresses(0, 2)).toEqual(["LEFT", "DOWN"]); // entry 1 -> bit 0 off, bit 1 on
    expect(targetPresses(1, 0)).toEqual([]); // entry 0
    expect(targetPresses(2, 1)).toEqual(["RIGHT"]);
    expect(targetPresses(3, 2)).toEqual(["DOWN"]);
    expect(targetPresses(3, 1)).toEqual(["RIGHT"]);
  });
  it("reaches every ordered pair of distinct slots with four moves, ending exactly on the target", () => {
    for (let a = 0; a < 4; a += 1) for (let b = 0; b < 4; b += 1) {
      if (a === b) continue;
      let cursor = a === 0 ? 1 : 0;
      for (const d of targetPresses(a as 0, b as 0)) cursor = d === "LEFT" || d === "RIGHT" ? cursor ^ 1 : cursor ^ 2;
      expect(cursor, `${a}->${b}`).toBe(b);
    }
  });
  it("refuses a target past the moves the Pokemon has (RIGHT / DOWN stop at the move count)", () => {
    expect(() => targetPresses(0, 2, 2)).toThrow(/past the 2 moves/);
    expect(() => targetPresses(1, 3, 3)).toThrow(/past the 3 moves/);
    expect(targetPresses(2, 1, 2)).toEqual(["RIGHT"]);
  });
  it("maps the move the policy wanted to the slot it lands on", () => {
    expect([0, 1, 2, 3].map((s) => slotAfterSwap(s, 1, 3))).toEqual([0, 3, 2, 1]);
    expect([0, 1, 2, 3].map((s) => slotAfterSwap(s, 0, 1))).toEqual([1, 0, 2, 3]);
  });
});

const facts = (over: Partial<MoveSwitchFacts> = {}): MoveSwitchFacts => ({
  battler: { partyIndex: 1, species: 25, moves: [85, 98, 0, 0].map((m, i) => (i < 2 ? m : 10 + i)), pp: [15, 30, 12, 13], ppBonuses: 0b00_10_00_01 },
  party: [
    { moves: [1, 2, 3, 4], pp: [5, 6, 7, 8], ppBonuses: 0 },
    { moves: [85, 98, 12, 13], pp: [15, 30, 12, 13], ppBonuses: 0b00_10_00_01 },
    { moves: [9, 9, 9, 9], pp: [1, 1, 1, 1], ppBonuses: 3 },
  ],
  rng: 12345, ...over,
});

describe("rpa5 what a swap does to the facts", () => {
  it("swaps the battler and its party Pokemon (moves, PP, packed PP bonuses) and nothing else", () => {
    const e = expectedAfterSwap(facts(), 0, 3);
    expect(e.battler.moves).toEqual([13, 98, 12, 85]);
    expect(e.battler.pp).toEqual([13, 30, 12, 15]);
    expect(e.battler.ppBonuses).toBe(0b01_10_00_00); // slot 0's 1 and slot 3's 0 trade places
    expect(e.party[1]).toEqual({ moves: [13, 98, 12, 85], pp: [13, 30, 12, 15], ppBonuses: 0b01_10_00_00 });
    expect(e.party[0]).toEqual(facts().party[0]);
    expect(e.party[2]).toEqual(facts().party[2]);
    expect(e.rng).toBe(12345);
  });
  it("reads an engine rules context the way the ROM reader does", () => {
    const rc = { battlers: [{ partyIndex: 0, species: 7, moves: [1, 2, 3, 4], pp: [5, 6, 7, 8], ppBonuses: 9, hp: 50 }],
      party: { player: [0, 1, 2, 3].map((i) => ({ moves: [i, 2, 3, 4], pp: [5, 6, 7, 8], ppBonuses: i, species: 7 })) } };
    const f = engineMoveSwitchFacts(rc, -1);
    expect(f.battler).toEqual({ partyIndex: 0, species: 7, moves: [1, 2, 3, 4], pp: [5, 6, 7, 8], ppBonuses: 9 });
    expect(f.party).toHaveLength(3);
    expect(f.party[2]).toEqual({ moves: [2, 2, 3, 4], pp: [5, 6, 7, 8], ppBonuses: 2 });
    expect(f.rng).toBe(0xffffffff);
  });
});

const option = { battle: 0, source: 0 as const, target: 3 as const };
function sides(over: { engine?: Partial<EngineMoveSwitch>; rom?: Partial<RomMoveSwitch>; endEngine?: MoveSwitchFacts; endRom?: MoveSwitchFacts } = {}) {
  const before = facts(); const after = expectedAfterSwap(before, 0, 3);
  const engine: EngineMoveSwitch = { applied: true, source: 0, target: 3, presses: ["RIGHT", "DOWN"], moveId: 85, slotBefore: 0, slotAfter: 3, before, after, end: over.endEngine ?? after, ...over.engine };
  const rom: RomMoveSwitch = { applied: true, source: 0, target: 3, entryTarget: 1, cursorAfter: 3, before, after, end: over.endRom ?? after, frames: { select: 100, confirm: 120 }, ...over.rom };
  return { engine, rom };
}

describe("rpa5 the compare with the ROM drive", () => {
  it("matches when both sides did the same swap and left the battle RNG alone", () => {
    const { engine, rom } = sides();
    const out = moveSwitchCompare(option, engine, rom);
    expect(out).toMatchObject({ checked: true, applies: true, match: true, differing: [], moveId: 85, slotBefore: 0, slotAfter: 3 });
  });
  it("does not compare the two sides' absolute RNG values (the engine's is aligned, the ROM's has run on) but each side's own before -> after", () => {
    const { engine, rom } = sides({ rom: {} });
    rom.before = { ...rom.before!, rng: 999 }; rom.after = { ...rom.after!, rng: 999 }; rom.end = { ...rom.end!, rng: 5 };
    expect(moveSwitchCompare(option, engine, rom).match).toBe(true);
    rom.after = { ...rom.after!, rng: 1000 };
    expect(moveSwitchCompare(option, engine, rom)).toMatchObject({ match: false, differing: ["romRngUntouched"] });
  });
  it("names the row that differs: the ROM's cursor, the battler after, the party mon at the end", () => {
    const { engine, rom } = sides();
    expect(moveSwitchCompare(option, engine, { ...rom, cursorAfter: 2 })).toMatchObject({ match: false, differing: ["cursorAfter"] });
    expect(moveSwitchCompare(option, engine, { ...rom, entryTarget: 0 })).toMatchObject({ match: false, differing: ["entryTarget"] });
    const badAfter = { ...rom.after!, battler: { ...rom.after!.battler, pp: [0, 0, 0, 0] } };
    expect(moveSwitchCompare(option, engine, { ...rom, after: badAfter }).differing).toEqual(expect.arrayContaining(["afterBattler", "romPermutation"]));
    const badEnd = { ...rom.end!, party: rom.end!.party.map((m, i) => (i === 1 ? { ...m!, moves: [85, 98, 12, 13] } : m)) };
    expect(moveSwitchCompare(option, engine, { ...rom, end: badEnd }).differing).toEqual(["endParty"]);
  });
  it("skips a party member the ROM could not decode on that frame, but not a wrong one", () => {
    const { engine, rom } = sides();
    const unread = { ...rom.end!, party: [rom.end!.party[0]!, null, rom.end!.party[2]!] };
    expect(moveSwitchCompare(option, engine, { ...rom, end: unread }).match).toBe(true);
  });
  it("fails when the ROM never swapped though the engine did, and when a ROM stage is missing", () => {
    const { engine, rom } = sides();
    expect(moveSwitchCompare(option, engine, { applied: false })).toMatchObject({ checked: false, match: false });
    expect(moveSwitchCompare(option, engine, null)).toMatchObject({ checked: false, match: false });
    expect(moveSwitchCompare(option, engine, { ...rom, end: undefined }).match).toBe(false);
    expect(moveSwitchCompare(option, null, rom)).toMatchObject({ checked: false, match: false });
  });
  it("a swap the engine could not make (no such move, forced, battle over) matches only when the ROM made none either", () => {
    const skipped: EngineMoveSwitch = { applied: false, why: "slot 3 holds no move (the battler has 2)", source: 0, target: 3 };
    expect(moveSwitchCompare(option, skipped, { applied: false })).toMatchObject({ checked: false, applies: false, match: true, why: /holds no move/ });
    expect(moveSwitchCompare(option, skipped, sides().rom)).toMatchObject({ match: false, error: expect.stringMatching(/ROM switched/) });
  });
});

const setup = (parties: any[]) => ({ snapshot: { parties: { player: parties } } });
describe("rpa5 persistence into the next battle", () => {
  const mon = (personality: number, moves: number[]) => ({ personality, species: 25, moves, ppUps: [0, 0, 0, 0] });
  const end = (moves: number[]): MoveSwitchFacts => ({ ...facts(), party: [null, { moves, pp: [1, 1, 1, 1], ppBonuses: 0 }, null] });
  it("finds the swapped Pokemon by personality in the next setup and compares its move order with the ROM's end of battle", () => {
    const before = setup([mon(1, [1, 2, 3, 4]), mon(2, [85, 98, 12, 13]), mon(3, [5, 6, 7, 8])]);
    const next = setup([mon(3, [5, 6, 7, 8]), mon(2, [13, 98, 12, 85]), mon(1, [1, 2, 3, 4])]);
    expect(moveSwitchPersistence(before, next, 1, end([13, 98, 12, 85]))).toMatchObject({ checked: true, kept: true, match: true });
    expect(moveSwitchPersistence(before, next, 1, end([85, 98, 12, 13]))).toMatchObject({ checked: true, kept: true, match: false });
  });
  it("says so when there is no later battle, no ROM end, or the Pokemon was swapped away", () => {
    const before = setup([mon(1, [1, 2, 3, 4]), mon(2, [85, 98, 12, 13])]);
    expect(moveSwitchPersistence(before, null, 1, end([1, 2, 3, 4]))).toMatchObject({ checked: false, why: /no later battle/ });
    expect(moveSwitchPersistence(before, setup([mon(1, [1, 2, 3, 4])]), 1, undefined)).toMatchObject({ checked: false });
    expect(moveSwitchPersistence(before, setup([mon(1, [1, 2, 3, 4])]), 1, end([1, 2, 3, 4]))).toMatchObject({ checked: true, kept: false, match: true });
  });
});

describe("rpa5 plumbing when the option is off", () => {
  const sh = readFileSync("tools/audio/romRoundReplay.sh", "utf8");
  it("the shell adds the id suffix and both flags only under REPLAY_MOVESWITCH", () => {
    expect(sh).toContain('[ -n "${REPLAY_MOVESWITCH:-}" ] && ID="$ID-msw${REPLAY_MOVESWITCH//[:,]/-}"');
    expect(sh).toContain('${REPLAY_MOVESWITCH:+--move-switch "$REPLAY_MOVESWITCH"}');
    expect(sh).toContain('${REPLAY_MOVESWITCH:+--move-switch="$REPLAY_MOVESWITCH"}');
  });
  it("the round driver passes the option to the engine only when it is set", () => {
    const py = readFileSync("tools/audio/romRoundDriver.py", "utf8");
    expect(py).toContain('if args["moveSwitch"]:\n        cmd.append(f"--move-switch={args[\'moveSwitch\']}")');
    expect(py).toContain('"moveSwitch": opt("--move-switch", "")');
  });
  it("the engine records a switch only for the battle the option names, and the decision carries it", () => {
    const ts = readFileSync("tools/integration/soundCensusRomReplay.ts", "utf8");
    expect(ts).toContain("currentMoveSwitch = moveSwitchFor(moveSwitchEntries, n);");
    expect(ts).toContain("...(moveSwitched === undefined ? {} : { moveSwitch: moveSwitched })");
    expect(ts).toContain("...(r.moveSwitch === null ? {} : { moveSwitch: r.moveSwitch })");
  });
});
