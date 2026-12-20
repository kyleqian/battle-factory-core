// fcs14 (docs/fcs1-synthetic-catcher.md): makeTrace's --l-for-a / --dpad-hold-move-menu (PressMutator) and the ROM driver's replay of a held
// move-menu D-pad direction. No emulator.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const { PressMutator, HOLD_MIN, HOLD_MAX, HOLD_BACK_TICKS, RELEASE_FRAMES } = await import(`${root}tools/frame-catcher/traceFilters.mjs`);

const stateAt = (phase: string | null) => ({ factoryRoundBattleOrchestrator: phase ? { battleCommandPresentation: { lifecycle: { phase } } } : undefined });
const set = (...b: string[]) => new Set(b);
const sorted = (s: Set<string>) => [...s].sort();

describe("PressMutator: L for A", () => {
  it("replaces every A press at probability 1, keeps other buttons, keeps a held A run on L", () => {
    const m = new PressMutator({ lForA: 1, seed: 1 });
    const idle = stateAt(null);
    expect(sorted(m.apply(idle, set("A")))).toEqual(["L"]);
    expect(sorted(m.apply(idle, set("A")))).toEqual(["L"]);
    expect(sorted(m.apply(idle, set()))).toEqual([]);
    expect(sorted(m.apply(idle, set("A", "UP")))).toEqual(["L", "UP"]);
    expect(sorted(m.apply(idle, set("B")))).toEqual(["B"]);
    expect(m.finish()).toMatchObject({ aPresses: 2, lPresses: 2 });
  });
  it("is a fraction at 0 < P < 1 and deterministic per seed, and never at 0", () => {
    const run = (p: number, seed: number) => {
      const m = new PressMutator({ lForA: p, seed });
      const out: string[] = [];
      for (let i = 0; i < 400; i += 1) { out.push(sorted(m.apply(stateAt(null), set("A"))).join("+")); m.apply(stateAt(null), set()); }
      return { out, stats: m.finish() };
    };
    const a = run(0.3, 7), b = run(0.3, 7), c = run(0.3, 8);
    expect(a.out).toEqual(b.out);
    expect(a.out).not.toEqual(c.out);
    expect(a.stats.lPresses).toBeGreaterThan(60);
    expect(a.stats.lPresses).toBeLessThan(180);
    expect(a.stats.lPresses).toBe(a.out.filter((x) => x === "L").length);
    expect(run(0, 7).stats.lPresses).toBe(0);
  });
});

describe("PressMutator: move-menu D-pad holds", () => {
  const fight = stateAt("fight-menu");
  it("holds a fresh D-pad press in the move menu for 30..90 frames, ignoring the player meanwhile", () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const m = new PressMutator({ dpadHold: 1, seed });
      let n = 0;
      let out = m.apply(fight, set("DOWN"));
      while (sorted(out).join() === "DOWN") { n += 1; out = m.apply(fight, set("A")); }
      expect(n).toBeGreaterThanOrEqual(HOLD_MIN);
      expect(n).toBeLessThanOrEqual(HOLD_MAX);
      expect(sorted(out)).toEqual([]);
      for (let i = 1; i < RELEASE_FRAMES; i += 1) expect(sorted(m.apply(fight, set("A")))).toEqual([]);
      expect(sorted(m.apply(fight, set("A")))).toEqual(["A"]);
      expect(m.finish().holds).toEqual([{ frames: n, wanted: n, closed: false, crossed: n > HOLD_BACK_TICKS }]);
    }
  });
  it("covers both sides of 59 over many seeds, and releases when the menu closes", () => {
    let crossed = 0, short = 0;
    for (let seed = 1; seed <= 60; seed += 1) {
      const m = new PressMutator({ dpadHold: 1, seed });
      m.apply(fight, set("RIGHT"));
      let n = 1;
      while (n < 200) {
        // the engine closes the menu at the 60th tick (btn1)
        const phase = n >= 60 ? "action-menu" : "fight-menu";
        const out = m.apply(stateAt(phase), set());
        if (sorted(out).join() !== "RIGHT") break;
        n += 1;
      }
      const h = m.finish().holds[0];
      if (h.crossed) { crossed += 1; expect(h).toMatchObject({ frames: 60, closed: true }); } else short += 1;
    }
    expect(crossed).toBeGreaterThan(10);
    expect(short).toBeGreaterThan(10);
  });
  it("does nothing outside the move menu, at P = 0, or for a D-pad direction that is already held", () => {
    const out = new PressMutator({ dpadHold: 1, seed: 3 }).apply(stateAt("action-menu"), set("DOWN"));
    expect(sorted(out)).toEqual(["DOWN"]);
    const m0 = new PressMutator({ dpadHold: 0, lForA: 0.5, seed: 3 });
    expect(m0.apply(fight, set("DOWN"))).toEqual(set("DOWN"));
    expect(m0.finish().holds).toEqual([]);
    const m = new PressMutator({ dpadHold: 0.0001, seed: 3 });
    m.apply(fight, set("DOWN"));
    for (let i = 0; i < 20; i += 1) expect(m.apply(fight, set("DOWN"))).toEqual(set("DOWN")); // no re-roll while held
  });
});

describe("makeTrace options", () => {
  const make = (...extra: string[]) => {
    const dir = mkdtempSync(join(tmpdir(), "fcs14-"));
    const out = join(dir, "t.json");
    const p = spawnSync("node", ["--experimental-strip-types", "--no-warnings", "tools/frame-catcher/makeTrace.mjs", out, "--seed", "5", "--scene", "off", "--policy", "winning-swap", "--battles", "1", "--max-frames", "2500", ...extra], { cwd: root, encoding: "utf8" });
    expect(p.status, p.stderr).toBe(0);
    return { json: readFileSync(out, "utf8"), lines: readFileSync(out.replace(/\.json$/, ".lines.txt"), "utf8"), stdout: p.stdout };
  };
  it("the options off (absent or 0) leave the trace byte-identical", () => {
    const base = make();
    const zero = make("--l-for-a", "0", "--dpad-hold-move-menu", "0");
    expect(zero.json).toBe(base.json);
    expect(zero.lines).toBe(base.lines);
    expect(base.json).not.toContain('"L"');
    expect(base.json).not.toContain("mutations");
  });
  it("--l-for-a 1 makes the same game's A presses L presses and records the counts", () => {
    const base = JSON.parse(make().json);
    const on = make("--l-for-a", "1");
    const j = JSON.parse(on.json);
    expect(j.maker.mutations.lPresses).toBeGreaterThan(0);
    expect(j.maker.mutations.lPresses).toBe(j.maker.mutations.aPresses);
    expect(on.stdout).toContain("L presses");
    const letters = (t: { segments: { frames: number; buttons: string[] }[] }, x: string) => t.segments.filter((s) => s.buttons.includes(x)).length;
    expect(letters(j, "A")).toBe(0);
    expect(letters(j, "L")).toBeGreaterThan(0);
    expect(letters(base, "L")).toBe(0);
  });
});

describe("the ROM driver replays a held move-menu D-pad direction (plan.py)", () => {
  it("python HeldDpadTest", () => {
    const p = spawnSync("python3", ["-m", "unittest", "tools.test_frame_catcher.HeldDpadTest"], { cwd: root, encoding: "utf8" });
    expect(p.status, p.stderr).toBe(0);
  });
});
