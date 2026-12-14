// tools/audio/romRoundFixture.py --battle 0 (tlp7): cut a recorded run to its first battle; the emulator-free consumer replays the one-battle fixture.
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

  it("a later battle cannot be cut out and says why; no --battle keeps the whole round", () => {
    const run = unpackRun("never-swap");
    const refused = make(run, "cut3", "--battle", "3");
    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain("only N = 0 can be cut out");
    expect(make(run, "whole").status).toBe(0);
    expect(loadFixtureFile(join(dir, "tests/fixtures/round-replay/whole.json.gz")).expect.battles).toBe(7);
  });
});
