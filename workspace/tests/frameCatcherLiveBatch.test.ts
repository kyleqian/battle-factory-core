// lvb1 (tools/frame-catcher/liveBatch.py, liveBatch.sh): a live-game delivery's manifest grouped by core commit, the resume rule, the exports and
// OUT/live-summary.md, on synthetic deliveries and run directories: no emulator.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const helper = join(root, "tools/frame-catcher/liveBatch.py");
const py = (args: string[], cwd = root) => spawnSync("python3", [helper, ...args], { cwd, encoding: "utf8" });
const tmp = () => mkdtempSync(join(tmpdir(), "lvb1-"));

const IDS = {
  a: "aaaaaaaa11111111", b: "bbbbbbbb22222222", c: "cccccccc33333333", d: "dddddddd44444444", e: "eeeeeeee55555555",
};
function delivery(withCommitField = true): string {
  const dir = tmp();
  const game = (id: string, engine: string, frames: number) => ({ id, file: `${id}.json`, engine, ...(withCommitField ? { coreCommit: engine === "eb-1111" ? "c1" : "c2" } : {}), frames });
  writeFileSync(join(dir, "manifest.json"), JSON.stringify({
    exported: "2026-12-20", buildToCoreCommit: { "eb-1111": "c1", "eb-2222": "c2" },
    challenges: [game(IDS.a, "eb-1111", 300), game(IDS.b, "eb-1111", 9000), game(IDS.c, "eb-2222", 500), game(IDS.d, "eb-2222", 7000), game(IDS.e, "eb-2222", 8000)],
  }));
  for (const id of Object.values(IDS)) writeFileSync(join(dir, `${id}.json`), "{}");
  return dir;
}
function runDir(out: string, commit: string, id: string, files: Record<string, unknown>): void {
  const d = join(out, "runs", commit, id);
  mkdirSync(d, { recursive: true });
  for (const [name, body] of Object.entries(files)) writeFileSync(join(d, name), typeof body === "string" ? body : JSON.stringify(body));
}
const findings = (content: number, timing: number) => ({
  content, timing, identical: 0, pictureDifferences: [{}, {}, {}], soundDifferences: [{}],
  soundTiming: { gaps: 50, all: { within1: 40, off6: 2 } }, driver: { stop: "engine-trace-end" },
});
const identical = { verdict: "identical", engineMenus: 7, romMenus: 7, compared: 7, differingMenus: 0, unreadableRecords: 0, battles: [], romStop: "engine-trace-end" };
const different = {
  verdict: "different", engineMenus: 9, romMenus: 9, compared: 9, differingMenus: 1, unreadableRecords: 0, romStop: "engine-trace-end",
  battles: [{ menu: 4, battle: 1, oursFrame: 100, romFrame: 120, differences: [{ path: "player active hp", ours: 50, rom: 48 }] }],
};
const states = (battles: number[]) => battles.map((battle) => ({ battle }));

describe("liveBatch.py plan", () => {
  it("lists the games to run, grouped by core commit (the commit field, or the build map); done games are kept", () => {
    const dir = delivery(false), out = tmp();
    const lines = py(["plan", dir, out]).stdout.trim().split("\n").map((l) => l.split("\t"));
    expect(lines.map((l) => [l[0], l[1]])).toEqual([["c1", IDS.a], ["c1", IDS.b], ["c2", IDS.c], ["c2", IDS.d], ["c2", IDS.e]]);
    expect(lines[0][2]).toBe(join(dir, `${IDS.a}.json`));
  });

  it("resumes: a game with skipped.txt, or report.md and gameplay.json, is not planned again; a half run is", () => {
    const dir = delivery(), out = tmp();
    runDir(out, "c1", IDS.a, { "skipped.txt": "no draft" });
    runDir(out, "c1", IDS.b, { "report.md": "# r", "gameplay.json": identical });
    runDir(out, "c2", IDS.c, { "report.md": "# r" });
    const p = py(["plan", dir, out]);
    expect(p.stdout.trim().split("\n").map((l) => l.split("\t")[1])).toEqual([IDS.c, IDS.d, IDS.e]);
    expect(p.stderr).toContain("aaaaaaaa: skipped, kept");
    expect(p.stderr).toContain("bbbbbbbb: done, kept");
  });

  it("--only takes id prefixes and fails on one that matches nothing", () => {
    const dir = delivery(), out = tmp();
    expect(py(["plan", dir, out, "--only", "dddd", "bbbbbbbb2"]).stdout.trim().split("\n").map((l) => l.split("\t")[1])).toEqual([IDS.b, IDS.d]);
    const bad = py(["plan", dir, out, "--only", "zzzz"]);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain("no game of the manifest starts with it");
  });

  it("fails clearly on a missing manifest, a missing trace and a build with no core commit", () => {
    const out = tmp();
    expect(py(["plan", tmp(), out]).stderr).toContain("manifest.json not found");
    const dir = delivery();
    writeFileSync(join(dir, "manifest.json"), JSON.stringify({ challenges: [{ id: IDS.a, file: "nope.json", engine: "eb-9", frames: 1 }] }));
    expect(py(["plan", dir, out]).stderr).toContain("has no core commit");
    writeFileSync(join(dir, "manifest.json"), JSON.stringify({ challenges: [{ id: IDS.a, file: "nope.json", engine: "eb-9", coreCommit: "c1", frames: 1 }] }));
    expect(py(["plan", dir, out]).stderr).toContain("trace");
  });
});

describe("liveBatch.py summary", () => {
  it("one row per game, gameplay differences first, then identical, never-finished-draft games last; the headline counts them", () => {
    const dir = delivery(), out = tmp();
    runDir(out, "c1", IDS.a, { "skipped.txt": "no draft" });
    runDir(out, "c1", IDS.b, { "report.md": "# r", "gameplay.json": identical, "findings.json": findings(5, 6), "states.json": states([0, 0, 1]), "text-line.txt": "2 differing stretches in 90 words" });
    runDir(out, "c2", IDS.c, { "skipped.txt": "no draft" });
    runDir(out, "c2", IDS.d, { "report.md": "# r", "gameplay.json": different, "findings.json": findings(1, 2), "states.json": states([0, 1, 2]) });
    const s = py(["summary", dir, out]);
    expect(s.status).toBe(0);
    const md = readFileSync(join(out, "live-summary.md"), "utf8");
    const rows = md.split("\n").filter((l) => /^\| [a-z]{8} \|/.test(l));
    expect(rows.map((r) => r.split(" | ")[0].slice(2))).toEqual(["dddddddd", "eeeeeeee", "bbbbbbbb", "aaaaaaaa", "cccccccc"]);
    expect(rows[0]).toContain("| 3 (9) | DIFFERENT: first at menu #4");
    expect(rows[0]).toContain("player active hp ours 50 / ROM 48");
    expect(rows[0]).toContain("1/2; 3 / 1; 80% of 50");
    expect(rows[1]).toContain("NOT RUN");
    expect(rows[2]).toContain("| 2 (7) | identical at all 7 action menus | 5/6; 3 / 1; 80% of 50 | 2 differing stretches in 90 words |");
    expect(rows[3]).toContain("| 300 | 0 | nothing to compare | none | never finished the draft; skipped (skipped.txt) |");
    expect(md).toContain("**Verdict: 5 traces; 2 compared, 2 skipped");
    expect(md).toContain("1 NOT RUN");
    expect(md).toContain("DIFFERENT: dddddddd");
  });

  it("all identical: no gameplay difference in the headline; --only limits the rows", () => {
    const dir = delivery(), out = tmp();
    runDir(out, "c1", IDS.b, { "report.md": "# r", "gameplay.json": identical, "findings.json": findings(5, 6), "states.json": states([0]) });
    py(["summary", dir, out, "--only", "bbbb"]);
    const md = readFileSync(join(out, "live-summary.md"), "utf8");
    expect(md).toContain("1 identical. No gameplay difference.");
    expect(md.split("\n").filter((l) => /^\| [a-z]{8} \|/.test(l))).toHaveLength(1);
  });

  it("a partial ROM run is named with its driver stop", () => {
    const dir = delivery(), out = tmp();
    runDir(out, "c1", IDS.b, { "report.md": "# r", "findings.json": findings(1, 1), "states.json": states([0]),
      "gameplay.json": { verdict: "partial", engineMenus: 10, romMenus: 4, compared: 4, differingMenus: 0, unreadableRecords: 0, battles: [], romStop: "stuck-at-unplanned-menu" } });
    py(["summary", dir, out, "--only", "bbbb"]);
    const md = readFileSync(join(out, "live-summary.md"), "utf8");
    expect(md).toContain("ROM run stopped early (stuck-at-unplanned-menu)");
    expect(md).toContain("1 partial");
  });
});

describe("liveBatch.py exports", () => {
  function repo(): { dir: string; commit: string } {
    const dir = tmp();
    const git = (...a: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd: dir, encoding: "utf8" }).trim();
    git("init", "-q");
    mkdirSync(join(dir, "workspace/src"), { recursive: true });
    writeFileSync(join(dir, "workspace/src/a.ts"), "export const a = 1;\n");
    writeFileSync(join(dir, "workspace/package.json"), "{}");
    writeFileSync(join(dir, "workspace/other.txt"), "not exported");
    git("add", "."); git("commit", "-q", "-m", "one");
    return { dir, commit: git("rev-parse", "--short", "HEAD") };
  }

  it("makes one export per commit (src, package.json, node_modules link), reuses a complete one, fails on a commit not in git", () => {
    const { dir, commit } = repo(), exports = join(tmp(), "exports");
    const first = py(["exports", "unused", exports, dir, commit]);
    expect(first.status).toBe(0);
    expect(first.stderr).toContain(`export ${commit}: made`);
    const ws = join(exports, commit, "workspace");
    expect(readFileSync(join(ws, "src/a.ts"), "utf8")).toContain("a = 1");
    expect(existsSync(join(ws, "other.txt"))).toBe(false);
    expect(lstatSync(join(ws, "node_modules")).isSymbolicLink()).toBe(true);
    expect(existsSync(join(ws, "node_modules"))).toBe(true);
    const again = py(["exports", "unused", exports, dir, commit]);
    expect(again.stderr).toContain(`export ${commit}: reused`);
    const bad = py(["exports", "unused", exports, dir, commit, "deadbeef0"]);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain("not in git");
    expect(bad.stderr).toContain("deadbeef0");
  });

  it("rebuilds an export whose node_modules link is broken or whose src is missing", () => {
    const { dir, commit } = repo(), exports = join(tmp(), "exports");
    mkdirSync(join(exports, commit, "workspace"), { recursive: true });
    expect(py(["exports", "unused", exports, dir, commit]).stderr).toContain("made");
  });
});

describe("liveBatch.sh", () => {
  const sh = (args: string[]) => spawnSync("sh", ["tools/frame-catcher/liveBatch.sh", ...args], { cwd: root, encoding: "utf8" });

  it("a delivery whose games are all done runs nothing and writes the summary", () => {
    const dir = delivery(), out = tmp();
    for (const [commit, id] of [["c1", IDS.a], ["c1", IDS.b], ["c2", IDS.c], ["c2", IDS.d], ["c2", IDS.e]]) runDir(out, commit, id, { "skipped.txt": "no draft" });
    const r = sh([dir, out, "--jobs", "1"]);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("live-summary.md");
    expect(readFileSync(join(out, "live-summary.md"), "utf8")).toContain("none compared (5 never finished the draft)");
    expect(existsSync(join(out, "exports", "c1"))).toBe(false);
  });

  it("a commit that is not in git stops the batch before any run", () => {
    const dir = delivery(), out = tmp();
    const r = sh([dir, out, "--only", "aaaa"]);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain("core commit(s) not in git");
    expect(existsSync(join(out, "live-summary.md"))).toBe(false);
  });

  it("usage on a missing argument", () => {
    expect(sh([]).status).toBe(2);
  });
});
