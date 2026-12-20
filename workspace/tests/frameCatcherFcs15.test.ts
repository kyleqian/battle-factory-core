// fcs15 (docs/fcs1-synthetic-catcher.md): makeTrace's --dpad-hold-draft / --dpad-hold-swap / --l-with-dpad (PressMutator) and the ROM driver's replay of
// a held D-pad direction on the draft and swap lists. No emulator.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const { PressMutator, HOLD_MIN, LIST_HOLD_MAX, RELEASE_FRAMES } = await import(`${root}tools/frame-catcher/traceFilters.mjs`);

const draft = (mode: string, extra: object = {}) => ({ draftScreen: { mode, cursorPos: 2, menuCursorPos: 0, keyReadLost: false, ...extra } });
const swap = (phase: string) => ({ factorySwap: { controller: { phase, cursor: 1, playerOptionCursor: 0, yesNoCursor: 0 } } });
const set = (...b: string[]) => new Set(b);
const sorted = (s: Set<string>) => [...s].sort();
// the first LIST_EARLY frames of a trace take no list hold (the ROM's first draft screen is still fading in)
const aged = (m: InstanceType<typeof PressMutator>) => { for (let i = 0; i < 65; i += 1) m.apply({}, set()); };

describe("PressMutator: list holds", () => {
  it("holds a fresh LEFT/RIGHT on the draft list for 30..120 frames, then idles RELEASE_FRAMES", () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const m = new PressMutator({ holdDraft: 1, seed });
      aged(m);
      let n = 0;
      let out = m.apply(draft("cursor"), set("RIGHT"));
      while (sorted(out).join() === "RIGHT") { n += 1; out = m.apply(draft("cursor"), set("A")); }
      expect(n).toBeGreaterThanOrEqual(HOLD_MIN);
      expect(n).toBeLessThanOrEqual(LIST_HOLD_MAX);
      expect(sorted(out)).toEqual([]);
      for (let i = 1; i < RELEASE_FRAMES; i += 1) expect(sorted(m.apply(draft("cursor"), set("A")))).toEqual([]);
      expect(sorted(m.apply(draft("cursor"), set("A")))).toEqual(["A"]);
      expect(m.finish().listHolds).toMatchObject([{ list: "draft.cursor", dir: "RIGHT", frames: n, wanted: n, withL: false, closed: false }]);
    }
  });
  it("holds on the swap lists (own and trainer's) for the swap option only, and the screen closing ends the hold", () => {
    const m = new PressMutator({ holdSwap: 1, holdDraft: 0, seed: 4 });
    aged(m);
    expect(m.apply(draft("cursor"), set("DOWN"))).toEqual(set("DOWN")); // draft option off: the player's press passes
    m.apply(draft("cursor"), set());
    expect(sorted(m.apply(swap("enemyPicker"), set("UP")))).toEqual(["UP"]);
    expect(sorted(m.apply(swap("enemyPicker"), set("A")))).toEqual(["UP"]);
    expect(sorted(m.apply(swap("playerOptions"), set("A")))).toEqual([]); // the list closed: released
    expect(m.finish().listHolds).toMatchObject([{ list: "swap.pick", dir: "UP", closed: true }]);
  });
  it("counts the lag frames (keyReadLost) of a hold", () => {
    const m = new PressMutator({ holdDraft: 1, seed: 2 });
    aged(m);
    m.apply(draft("cursor"), set("LEFT"));
    for (let i = 0; i < 4; i += 1) m.apply(draft("cursor", { keyReadLost: i % 2 === 0 }), set("LEFT"));
    for (let i = 0; i < 200; i += 1) m.apply(draft("menu"), set());
    expect(m.finish().listHolds[0].lagFrames).toBe(2);
  });
  it("takes no list hold in the first frames of a trace, none at P = 0, none for a held direction", () => {
    const early = new PressMutator({ holdDraft: 1, seed: 3 });
    expect(early.apply(draft("cursor"), set("LEFT"))).toEqual(set("LEFT"));
    expect(early.finish().listHolds).toEqual([]);
    const m0 = new PressMutator({ holdDraft: 0, holdSwap: 0, lForA: 0.5, seed: 3 });
    aged(m0);
    expect(m0.apply(draft("cursor"), set("LEFT"))).toEqual(set("LEFT"));
    const m = new PressMutator({ holdDraft: 0.0001, seed: 3 });
    aged(m);
    m.apply(draft("cursor"), set("LEFT"));
    for (let i = 0; i < 20; i += 1) expect(m.apply(draft("cursor"), set("LEFT"))).toEqual(set("LEFT"));
  });
});

describe("PressMutator: L carried into a hold", () => {
  it("makes the A press that leaves the draft menu an L press, keeps L down, and holds the next direction with L", () => {
    const m = new PressMutator({ holdDraft: 1, lWithDpad: 1, seed: 5 });
    aged(m);
    expect(sorted(m.apply(draft("menu"), set("A")))).toEqual(["L"]);
    expect(sorted(m.apply(draft("menu"), set()))).toEqual(["L"]); // the carry starts at the release
    expect(sorted(m.apply(draft("cursor"), set("LEFT")))).toEqual(["L", "LEFT"]);
    expect(sorted(m.apply(draft("cursor"), set()))).toEqual(["L", "LEFT"]);
    const s = m.finish();
    expect(s.carries).toMatchObject({ started: 1, held: 1 });
    expect(s.listHolds).toMatchObject([{ list: "draft.cursor", dir: "LEFT", withL: true }]);
  });
  it("drops the carry at the player's next A press", () => {
    const m = new PressMutator({ holdDraft: 1, lWithDpad: 1, seed: 5 });
    aged(m);
    m.apply(draft("menu"), set("A"));
    m.apply(draft("menu"), set());
    expect(sorted(m.apply(draft("cursor"), set()))).toEqual(["L"]);
    expect(m.finish().carries.dropped).toBe(0);
    const m2 = new PressMutator({ holdDraft: 1, lWithDpad: 0, seed: 5 });
    aged(m2);
    expect(sorted(m2.apply(draft("cursor"), set("A")))).toEqual(["A"]);
  });
  it("starts no carry from a list or a battle menu", () => {
    const m = new PressMutator({ holdDraft: 0, lWithDpad: 1, seed: 5 });
    aged(m);
    expect(sorted(m.apply(draft("cursor"), set("A")))).toEqual(["A"]);
    expect(m.finish().carries.started).toBe(0);
  });
});

describe("makeTrace options", () => {
  const make = (...extra: string[]) => {
    const dir = mkdtempSync(join(tmpdir(), "fcs15-"));
    const out = join(dir, "t.json");
    const p = spawnSync("node", ["--experimental-strip-types", "--no-warnings", "tools/frame-catcher/makeTrace.mjs", out, "--seed", "29301", "--scene", "off", "--policy", "winning-swap", "--battles", "1", "--max-frames", "3000", ...extra], { cwd: root, encoding: "utf8" });
    expect(p.status, p.stderr).toBe(0);
    return { json: readFileSync(out, "utf8"), lines: readFileSync(out.replace(/\.json$/, ".lines.txt"), "utf8"), stdout: p.stdout };
  };
  it("the new options off (absent or 0) leave the trace byte-identical", () => {
    const base = make();
    const zero = make("--dpad-hold-draft", "0", "--dpad-hold-swap", "0", "--l-with-dpad", "0");
    expect(zero.json).toBe(base.json);
    expect(zero.lines).toBe(base.lines);
    expect(base.json).not.toContain("holdDraft");
  });
  it("--dpad-hold-draft 1 holds draft cursors and records them", () => {
    const base = JSON.parse(make().json);
    const on = make("--dpad-hold-draft", "1", "--l-with-dpad", "1");
    const j = JSON.parse(on.json);
    expect(j.maker).toMatchObject({ holdDraft: 1, lWithDpad: 1 });
    expect(j.maker.mutations.listHolds.length).toBeGreaterThan(0);
    expect(j.maker.mutations.listHolds.every((h: { list: string }) => h.list === "draft.cursor")).toBe(true);
    expect(base.maker.mutations).toBeUndefined();
  });
  it("rejects an option outside 0..1", () => {
    const p = spawnSync("node", ["--experimental-strip-types", "--no-warnings", "tools/frame-catcher/makeTrace.mjs", join(tmpdir(), "x.json"), "--dpad-hold-swap", "2"], { cwd: root, encoding: "utf8" });
    expect(p.status).not.toBe(0);
  });
});

describe("the ROM driver replays a held list direction (plan.py)", () => {
  it("python HeldListTest", () => {
    const p = spawnSync("python3", ["-m", "unittest", "tools.test_frame_catcher.HeldListTest"], { cwd: root, encoding: "utf8" });
    expect(p.status, p.stderr).toBe(0);
  });
});
