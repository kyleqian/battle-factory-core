import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

// tools/integration/score9/segdiff.py on small synthetic score9 run dirs (no ROM): per (corpus, scene) totals delta and the top windows.
const SEGDIFF = join(process.cwd(), "tools/integration/score9/segdiff.py");
const root = mkdtempSync(join(tmpdir(), "score9-segdiff-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

// one decision per seed: menu [10, 100), resolution [100, ..); ROM rows at +10 / +20 / +30 of the resolution; engine offsets per row
function writeSeed(dir: string, seed: number, scene: string, offsets: number[]) {
  mkdirSync(dir, { recursive: true });
  const ids = [175, 176, 177];
  const stem = join(dir, `${seed}-${scene}`);
  writeFileSync(`${stem}.engine.json`, JSON.stringify({ decisions: [{ menuOpenFrame: 10, commitFrame: 100 }], sound: ids.map((id, i) => [110 + 10 * i + offsets[i], "se", id, 0]) }));
  writeFileSync(`${stem}.drive.json`, JSON.stringify({ drive: { anchors: [{ menuOpenFrame: 10, commitFrame: 100 }] } }));
  writeFileSync(`${stem}.snd.json`, JSON.stringify({ events: ids.map((id, i) => ({ frame: 110 + 10 * i, kind: "se", id, pan: 0 })) }));
}

type Cell = { corpus: string; scene: string; seeds: Record<number, number[]>; status?: string };
function makeRun(name: string, cells: Cell[]): string {
  const run = join(root, name);
  mkdirSync(join(run, "cells"), { recursive: true });
  for (const c of cells) {
    writeFileSync(join(run, "cells", `${c.corpus}-${c.scene}.status`), (c.status ?? "done aligned=2/2 TOTAL 0 0 0 0 0") + "\n");
    for (const [seed, offs] of Object.entries(c.seeds)) writeSeed(join(run, c.scene, `${c.corpus}-${c.scene}`), Number(seed), c.scene, offs);
  }
  return run;
}
const segdiff = (...args: string[]) => spawnSync("python3", [SEGDIFF, ...args], { encoding: "utf8", cwd: root });

describe("score9 segdiff.py", () => {
  it("identical runs: every cell is `same`, no windows", () => {
    const cells = [{ corpus: "t2", scene: "on", seeds: { 11: [0, 0, 0], 22: [1, 0, 0] } }];
    const a = makeRun("same-a", cells);
    const b = makeRun("same-b", cells);
    const r = segdiff(a, b, "--json");
    expect(r.status, r.stderr).toBe(0);
    const j = JSON.parse(r.stdout);
    expect(j.cells).toHaveLength(1);
    expect(j.cells[0]).toMatchObject({ corpus: "t2", scene: "on", a: 1, b: 1, delta: 0, windows: [], seeds: 2 });
    expect(j.totals.delta).toBe(0);
    expect(segdiff(a, b).stdout).toContain("delta +0 same");
  });

  it("one window worse is listed first with its delta, then the improved one; --top / --min-delta trim", () => {
    const a = makeRun("w-a", [{ corpus: "t2d", scene: "on", seeds: { 7048: [0, 0, 0], 48: [5, 5, 0] } }]);
    const b = makeRun("w-b", [{ corpus: "t2d", scene: "on", seeds: { 7048: [0, 0, 9], 48: [5, 3, 0] } }]);
    const j = JSON.parse(segdiff(a, b, "--json").stdout);
    const c = j.cells[0];
    expect(c).toMatchObject({ a: 10, b: 17, delta: 7, seeds: 2, changed: 2 });
    expect(c.windows.map((w: { seed: number; segment: string; delta: number }) => [w.seed, w.segment, w.delta])).toEqual([[7048, "res0", 9], [48, "res0", -2]]);
    expect(c.windows[0]).toMatchObject({ decision: 0, a: 0, b: 9, firstDiff: { romFrame: 130, kind: "se", id: 177, a: 0, b: 9 } });
    const text = segdiff(a, b).stdout;
    expect(text).toMatch(/T2D ON: A 10 -> B 17 {2}delta \+7 WORSE/);
    expect(text.indexOf("seed 7048 res0")).toBeGreaterThan(0);
    expect(text.indexOf("seed 7048 res0")).toBeLessThan(text.indexOf("seed 48 res0"));
    expect(JSON.parse(segdiff(a, b, "--json", "--top", "1").stdout).cells[0].windows).toHaveLength(1);
    expect(JSON.parse(segdiff(a, b, "--json", "--min-delta", "5").stdout).cells[0].windows).toHaveLength(1);
  });

  it("a cell in only one run, a not-done cell and a corpus in neither are messages, not crashes", () => {
    const a = makeRun("m-a", [{ corpus: "t2", scene: "on", seeds: { 1: [0, 0, 0] } }, { corpus: "t2c", scene: "on", seeds: { 1: [0, 0, 0] } }]);
    const b = makeRun("m-b", [{ corpus: "t2", scene: "on", seeds: { 1: [0, 0, 0] }, status: "FAILED seeds aligned 1" }]);
    const r = segdiff(a, b, "--corpora", "t2,t2c,t2d", "--scene", "on");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain("T2 ON: cell not done (B: FAILED seeds aligned 1)");
    expect(r.stdout).toContain("T2C ON: cell missing in run B (only in A)");
    expect(r.stdout).toContain("T2D ON: missing in both runs");
    expect(r.stdout).toContain("TOTAL over 0 cells");
  });

  it("a done cell with no per-seed files and an unknown run give a clear message", () => {
    const a = makeRun("e-a", [{ corpus: "t2", scene: "on", seeds: {} }]);
    const b = makeRun("e-b", [{ corpus: "t2", scene: "on", seeds: { 1: [0, 0, 0] } }]);
    const r = segdiff(a, b);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("T2 ON: no per-seed files in A");
    const bad = segdiff(a, "no-such-run-sdf1");
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain("no score9 run named no-such-run-sdf1");
  });
});
