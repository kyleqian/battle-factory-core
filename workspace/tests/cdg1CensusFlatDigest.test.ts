// cdg1: lsd194Census.ts writes a segmentation-blind flatEventsDigest beside eventsDigest; rst197CensusDelta.py --digest reports both and falls back with a note when a baseline lacks the field.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const cwd = new URL("..", import.meta.url);
const delta = "tools/integration/rst197CensusDelta.py";

type Row = Record<string, unknown>;
const row = (seed: number, o: Row = {}): Row => ({ seed, scene: "off", error: null, eventsDigest: `seg${seed}`, flatEventsDigest: `flat${seed}`, commands: [["message", 0, 1, 1, null, null, null, 0, null, null, null, null, null, null, null, null, null, null, 5]], ...o });
function arm(rows: Row[]): string {
  const dir = mkdtempSync(join(tmpdir(), "cdg1-"));
  writeFileSync(join(dir, "r0.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  return dir;
}
function run(base: Row[], final: Row[]) {
  const r = spawnSync("python3", [delta, "--digest", arm(base), arm(final)], { cwd, encoding: "utf8" });
  return { out: r.stdout, code: r.status };
}

describe("cdg1 rst197CensusDelta --digest", () => {
  const base = [row(0), row(1), row(2)];

  it("a presentation-only split: flat identical, segmentation differs, exit 0", () => {
    const { out, code } = run(base, [row(0), row(1, { eventsDigest: "split" }), row(2)]);
    expect(out).toContain("flat events identical 3/3");
    expect(out).toContain("segmentation (per-segment eventsDigest) identical 2/3 (seeds [1])");
    expect(out).not.toContain("note:");
    expect(code).toBe(0);
  });

  it("a changed event: flat differs, exit 1", () => {
    const { out, code } = run(base, [row(0), row(1, { flatEventsDigest: "other", eventsDigest: "other" }), row(2)]);
    expect(out).toContain("flat events identical 2/3");
    expect(out).toContain("segmentation (per-segment eventsDigest) identical 2/3");
    expect(code).toBe(1);
  });

  it("a changed error fails the logic verdict even when the digests match", () => {
    const { out, code } = run(base, [row(0), row(1, { error: "boom" }), row(2)]);
    expect(out).toContain("flat events identical 2/3");
    expect(code).toBe(1);
  });

  it("a baseline without the field falls back to eventsDigest with a note, never a flat 'identical'", () => {
    const old = base.map(({ flatEventsDigest: _f, ...r }) => r);
    const same = run(old, base);
    expect(same.out).toContain("flat events n/a");
    expect(same.out).not.toContain("flat events identical");
    expect(same.out).toContain("per-segment eventsDigest+error identical 3/3");
    expect(same.out).toContain("note: 3/3 battles lack flatEventsDigest");
    expect(same.code).toBe(0);
    const split = run(old, [row(0), row(1, { eventsDigest: "split" }), row(2)]);
    expect(split.out).toContain("per-segment eventsDigest+error identical 2/3");
    expect(split.out).toContain("note:");
    expect(split.code).toBe(1);
  });

  it("a partly old baseline reports how many battles fell back", () => {
    const mixed = [row(0), (({ flatEventsDigest: _f, ...r }) => r)(row(1) as Row), row(2)];
    const { out, code } = run(mixed, base);
    expect(out).toContain("flat events on 2/3 battles (1 fell back");
    expect(out).toContain("note: 1/3 battles lack");
    expect(code).toBe(0);
  });
});

describe("cdg1 lsd194Census.ts", () => {
  it("writes a 16-hex flatEventsDigest next to the unchanged eventsDigest", () => {
    const out = join(mkdtempSync(join(tmpdir(), "cdg1c-")), "c.jsonl");
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/lsd194Census.ts", "--seeds=0..0", "--scene=off", `--out=${out}`], { cwd, stdio: "pipe" });
    const r = JSON.parse(readFileSync(out, "utf8").trim());
    expect(r.error).toBeNull();
    expect(r.eventsDigest).toMatch(/^[0-9a-f]{16}$/);
    expect(r.flatEventsDigest).toMatch(/^[0-9a-f]{16}$/);
    expect(r.flatEventsDigest).not.toBe(r.eventsDigest);
    expect(Object.keys(r).slice(0, 6)).toEqual(["seed", "scene", "error", "eventsDigest", "flatEventsDigest", "commands"]);
  }, 120_000);
});
