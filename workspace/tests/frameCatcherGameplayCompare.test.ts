// fcl2 (docs/live-games-20261209.md): the frame catcher's per-action-menu gameplay compare (tools/frame-catcher/gameplayCompare.py) on small
// synthetic states, no emulator: identical, a bench HP difference, a PP difference, an item difference, the RNG at the turn's start, a party
// order difference, an unreadable ROM record (the EncryptBoxMon reader artifact), and the verdict block put at the top of report.md.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url);

interface Mon { personality: number; species: number | null; hp: number; maxHP: number; status1: number; item: number | null; moves: number[] | null; pp: number[] | null; level: number; readable: boolean }
interface Battler { species: number; hp: number; speed: number; stages: number[]; status1: number; moves: number[]; pp: number[]; item: number }
interface State { frame: number; battle: number; rng: number; turnNumber: number; battlers: Battler[]; party: { player: Mon[]; opponent: Mon[] }; turnStart?: { frame: number; rng: number; turnNumber: number; forced: boolean } }
interface Diff { path: string; ours: unknown; rom: unknown }
interface Result { verdict: string; compared: number; differingMenus: number; unreadableRecords: number; rngCompared: number; rngForced: number; battles: { menu: number; battle: number; differences: Diff[] }[] }

const mon = (personality: number, species: number, hp: number, item: number): Mon =>
  ({ personality, species, hp, maxHP: 100, status1: 0, item, moves: [33, 45, 0, 0], pp: [35, 40, 0, 0], level: 50, readable: true });
const battler = (m: Mon): Battler => ({ species: m.species!, hp: m.hp, speed: 70, stages: [6, 6, 6, 6, 6, 6, 6, 6], status1: 0, moves: [...m.moves!], pp: [...m.pp!], item: m.item! });
function state(frame: number, rng: number): State {
  const player = [mon(1001, 25, 90, 133), mon(1002, 74, 100, 0), mon(1003, 95, 60, 150)];
  const opponent = [mon(2001, 120, 100, 0), mon(2002, 121, 80, 133), mon(2003, 122, 55, 150)];
  return { frame, battle: 0, rng, turnNumber: 7, battlers: [battler(player[0]), battler(opponent[0])], party: { player, opponent } };
}
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
/** A ROM side: the same states plus where the turn's selection started (the first turn forced by the driver). */
function rom(states: State[]): State[] {
  return states.map((s, i) => ({ ...clone(s), frame: s.frame + 20, rng: s.rng ^ 0x55, turnStart: { frame: s.frame + 14, rng: s.rng, turnNumber: 7, forced: i === 0 } }));
}

function run(eng: State[], romStates: State[], extra: string[] = []): { code: number; out: string; res: Result; dir: string } {
  const dir = mkdtempSync(join(tmpdir(), "fcl2-"));
  mkdirSync(join(dir, "rom"));
  writeFileSync(join(dir, "engine.json"), JSON.stringify(eng));
  writeFileSync(join(dir, "rom", "timeline.json"), JSON.stringify({ actionMenuStates: romStates }));
  const p = spawnSync("python3", ["tools/frame-catcher/gameplayCompare.py", join(dir, "engine.json"), dir, "--json", join(dir, "res.json"), ...extra], { cwd: root, encoding: "utf8" });
  return { code: p.status ?? -1, out: p.stdout, res: JSON.parse(readFileSync(join(dir, "res.json"), "utf8")) as Result, dir };
}
const two = () => [state(100, 1111), state(900, 2222)];

describe("frame catcher gameplay compare (fcl2)", () => {
  it("identical states: verdict identical, exit 0, the RNG compared on the second turn only", () => {
    const r = run(two(), rom(two()));
    expect(r.code).toBe(0);
    expect(r.res).toMatchObject({ verdict: "identical", compared: 2, differingMenus: 0, rngCompared: 1, rngForced: 1 });
    expect(r.out).toContain("gameplay: identical at all 2 action menus");
  });

  it("a bench Pokemon's HP difference is found at the first menu that shows it, with its path", () => {
    const r2 = rom(two());
    r2[1].party.player[2].hp = 59;
    const r = run(two(), r2);
    expect(r.code).toBe(1);
    expect(r.res.battles).toHaveLength(1);
    expect(r.res.battles[0]).toMatchObject({ menu: 1, battle: 0 });
    expect(r.res.battles[0].differences).toEqual([{ path: "player party[2] hp", ours: 60, rom: 59 }]);
    expect(r.out).toContain("DIFFERENT: first at menu #1");
  });

  it("a PP difference on the active mon (gBattleMons) and on a bench mon (party record) are two differences", () => {
    const r2 = rom(two());
    r2[0].battlers[0].pp = [34, 40, 0, 0];
    r2[0].party.opponent[1].pp = [35, 39, 0, 0];
    const r = run(two(), r2);
    expect(r.res.battles[0].differences.map((d) => d.path)).toEqual(["player active pp", "opponent party[1] pp"]);
    expect(r.res.battles[0].differences[1]).toMatchObject({ ours: [35, 40, 0, 0], rom: [35, 39, 0, 0] });
  });

  it("a held item difference (a consumed berry) is found on the bench and on an active battler", () => {
    const r2 = rom(two());
    r2[1].party.player[1].item = 133;
    r2[1].battlers[1].item = 133;
    const r = run(two(), r2);
    expect(r.res.battles[0].differences.map((d) => d.path)).toEqual(["foe active item", "player party[1] item"]);
  });

  it("the RNG is the ROM's value at the turn's start against the engine's at its menu; the ROM's own menu value and a forced first turn do not count", () => {
    const r2 = rom(two());
    r2[0].turnStart!.rng = 5; // forced first turn: ignored
    expect(run(two(), r2).res.verdict).toBe("identical");
    r2[1].turnStart!.rng = 2223;
    const r = run(two(), r2);
    expect(r.res.battles[0].differences).toEqual([{ path: "rng at the turn's action selection", ours: 2222, rom: 2223 }]);
  });

  it("a party order difference is its own difference and does not hide a bench HP difference (mons are paired by personality)", () => {
    const r2 = rom(two());
    r2[1].party.player.reverse();
    r2[1].party.player[0].hp = 61; // personality 1003 (ours party[2], hp 60)
    const r = run(two(), r2);
    expect(r.res.battles[0].differences.map((d) => d.path)).toEqual(["player party order (personalities)", "player party[2] hp"]);
  });

  it("an unreadable ROM record (EncryptBoxMon artifact) skips its encrypted fields, still compares HP, and is counted", () => {
    const r2 = rom(two());
    const m = r2[1].party.opponent[0];
    Object.assign(m, { readable: false, species: null, item: null, moves: null, pp: null });
    let r = run(two(), r2);
    expect(r.res).toMatchObject({ verdict: "identical", unreadableRecords: 1 });
    expect(r.out).toContain("1 ROM party records unreadable");
    m.hp = 99;
    r = run(two(), r2);
    expect(r.res.battles[0].differences).toEqual([{ path: "opponent party[0] hp", ours: 100, rom: 99 }]);
  });

  it("a ROM run with fewer menus than the engine is partial (the menus it reached are compared), one with more is a difference", () => {
    let r = run(two(), rom(two()).slice(0, 1));
    expect(r.code).toBe(0);
    expect(r.res.verdict).toBe("partial");
    expect(r.out).toContain("identical at the 1 menus the ROM run reached, but it stopped before the engine's 2");
    r = run(two().slice(0, 1), rom(two()));
    expect(r.code).toBe(1);
    expect(r.out).toContain("DIFFERENT: the ROM shows a menu the engine does not (ours 1 / ROM 2 menus)");
  });

  it("no menus on either side is 'nothing compared', not identical", () => {
    const r = run([], []);
    expect(r.res.verdict).toBe("nothing compared");
    expect(r.out).toContain("gameplay: nothing compared");
  });

  it("--report-md puts the verdict under the report's title, once, replacing an earlier block", () => {
    const r2 = rom(two());
    r2[1].party.player[2].hp = 59;
    const dir = mkdtempSync(join(tmpdir(), "fcl2-md-"));
    const md = join(dir, "report.md");
    writeFileSync(md, "# some run\n\nSound timing ...\n");
    run(two(), r2, ["--report-md", md]);
    run(two(), rom(two()), ["--report-md", md]);
    const text = readFileSync(md, "utf8");
    expect(text.startsWith("# some run\n\n<!-- gameplay:begin -->\n## Gameplay\n\n**Gameplay: identical at all 2 action menus.**")).toBe(true);
    expect(text.match(/gameplay:begin/g)).toHaveLength(1);
    expect(text).toContain("Sound timing ...");
  });

  it("mons.read_mon: the unencrypted part is read from a record whose checksum fails, the encrypted part only from a good one", () => {
    const code = `
import sys, json, struct
sys.path.insert(0, "tools/frame-catcher")
import mons
raw = bytearray(100)
struct.pack_into("<II", raw, 0, 0xDEADBEEF, 0x01020304)
struct.pack_into("<I", raw, 80, 0x40); raw[84] = 50; struct.pack_into("<HH", raw, 86, 77, 120)
growth = struct.pack("<HHIBB", 25, 133, 0, 0, 0) + b"\\0\\0"
attacks = struct.pack("<4H4B", 33, 45, 0, 0, 30, 20, 0, 0)
good = mons.encrypt_mon(bytes(raw), [growth, attacks, bytes(12), bytes(12)], 0xDEADBEEF, 0x01020304)
bad = bytearray(good); bad[40] ^= 0xFF
print(json.dumps([mons.read_mon(good), mons.read_mon(bytes(bad))]))`;
    const [good, bad] = JSON.parse(execFileSync("python3", ["-c", code], { cwd: root, encoding: "utf8" })) as Mon[];
    expect(good).toMatchObject({ readable: true, species: 25, item: 133, moves: [33, 45, 0, 0], pp: [30, 20, 0, 0], hp: 77, maxHP: 120, status1: 0x40, level: 50 });
    expect(bad).toMatchObject({ readable: false, species: null, item: null, moves: null, pp: null, hp: 77, status1: 0x40 });
  });
});
