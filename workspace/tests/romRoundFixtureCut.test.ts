// tools/audio/romRoundFixture.py --battle N (tlp7 N = 0, tlp9 N > 0): cut a recorded run to one battle; the emulator-free consumer replays the one-battle fixture.
// A run is unpacked from an existing 7-battle fixture (never-swap), so the test needs no ROM.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { loadFixture, loadFixtureFile, replay } from "./helpers/roundReplayFixture.ts";

const tool = new URL("../tools/audio/romRoundFixture.py", import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), "round-fixture-cut-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function unpackRun(name: string): string {
  const f = loadFixture(name);
  const run = join(dir, "run");
  mkdirSync(`${run}.d`, { recursive: true });
  const o = f.options;
  writeFileSync(`${run}.drive.json`, JSON.stringify({ seed: o.seed, scene: o.scene, policy: o.policy, swap: o.swap, challenge: o.challenge, battles: f.rom }));
  writeFileSync(`${run}.d/engine.json`, JSON.stringify({ battles: f.rom.map((_: unknown, n: number) => ({ engineDrawsBeforeActionMenu: f.knownK[n], playerVariant: f.playerVariants[n], timeline: [[], ...f.rom[n].drive.timeline] })) }));
  writeFileSync(`${run}.cmp.json`, JSON.stringify({ matchExceptKnown: true, battles: f.rom.map(() => ({ knownDifference: null })) }));
  f.setups.forEach((s, n) => writeFileSync(`${run}.d/setup-${n}.json`, JSON.stringify(s)));
  return run;
}
const make = (run: string, name: string, ...extra: string[]) => spawnSync("python3", [tool, run, name, "--note", "cut test", ...extra], { cwd: dir, encoding: "utf8" });

describe("romRoundFixture.py --battle", () => {
  it("--battle 0 keeps battle 0 alone (with its descriptor) and the consumer replays it to a match", { timeout: 120_000 }, () => {
    const run = unpackRun("never-swap");
    const made = make(run, "cut0", "--battle", "0");
    expect(made.status, made.stderr).toBe(0);
    const cut = loadFixtureFile(join(dir, "tests/fixtures/round-replay/cut0.json.gz"));
    expect(cut.expect.battles).toBe(1);
    expect([cut.setups.length, cut.rom.length, cut.knownK.length, cut.playerVariants.length]).toEqual([1, 1, 1, 1]);
    expect(cut.setups[0].descriptor).toBeTruthy();
    expect((cut as any).recordedFrom.battle).toBe(0);
    const { cmp } = replay(cut);
    expect(cmp.roundError).toBeNull();
    expect(cmp.battles).toHaveLength(1);
    expect(cmp.battles[0].match).toBe(true);
  });

  it("tlp9: --battle 3 keeps setups 0..3 and the ROM rows of battle 3 alone; the consumer plays 0..2 on the engine and matches battle 3 on the ROM's states", { timeout: 120_000 }, () => {
    const whole = loadFixture("never-swap");
    const run = unpackRun("never-swap");
    const made = make(run, "cut3", "--battle", "3");
    expect(made.status, made.stderr).toBe(0);
    const cut = loadFixtureFile(join(dir, "tests/fixtures/round-replay/cut3.json.gz"));
    expect(cut.expect.battles).toBe(4);
    expect([cut.setups.length, cut.rom.length, cut.knownK.length, cut.playerVariants.length]).toEqual([4, 4, 4, 4]);
    expect((cut as any).recordedFrom.battle).toBe(3);
    expect(cut.rom.slice(0, 3).map((r: any) => r.drive)).toEqual([null, null, null]);
    expect(cut.rom[0].between).toBeNull();
    expect(cut.rom[2].between).toEqual(whole.rom[2].between);
    expect(cut.rom[3]).toEqual(whole.rom[3]);
    expect(cut.knownK).toEqual(whole.knownK.slice(0, 4));
    const { cmp } = replay(cut);
    expect(cmp.roundError).toBeNull();
    expect(cmp.battles.map((b: any) => [b.engineOnly === true, b.match])).toEqual([[true, true], [true, true], [true, true], [false, true]]);
    expect(cmp.battles[3].turns.divergence).toBeNull();
    expect(cmp.battles[3].turns.engineStates).toBeGreaterThan(0);
    expect(cmp.match).toBe(true);
  });

  it("a battle that is not in the run is refused with the range; no --battle keeps the whole round", () => {
    const run = unpackRun("never-swap");
    const refused = make(run, "cut9", "--battle", "9");
    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain("must be a battle index of the run (0..6)");
    expect(make(run, "whole").status).toBe(0);
    expect(loadFixtureFile(join(dir, "tests/fixtures/round-replay/whole.json.gz")).expect.battles).toBe(7);
  });
});
