import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";

// Hermetic: a throwaway git repo (workspace/ subdir, like the real layout) with the real score9.sh / table.py and a fake t2u1/score.sh whose "mass" is
// the content of src/marker.txt, read only after a gate file appears, so the test controls when the scored code is read.
const SRC = join(process.cwd(), "tools/integration/score9");
const sh = (cmd: string, cwd: string, env: Record<string, string> = {}) =>
  spawnSync("bash", ["-c", cmd], { cwd, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t", ...env } });

// score9.sh starts a detached driver (setsid) whose fake scorer polls a gate file: a test that fails before opening the gate used to leave it polling for
// good (found 42 h later, ppid 1, its tmp dir gone). Every repo made here is cleaned up: each run is stopped by its recorded pid (--stop), then the dir removed.
const madeRepos: string[] = [];
afterEach(() => {
  for (const root of madeRepos.splice(0)) {
    const w = join(root, "workspace");
    const runs = join(w, ".integration/evidence/score9");
    for (const name of existsSync(runs) ? readdirSync(runs) : [])
      sh(`bash tools/integration/score9/score9.sh --stop ${name}`, w, { SCORE9_EVIDENCE: join(root, "evidence") });
    rmSync(root, { recursive: true, force: true });
  }
});

function makeRepo() {
  const root = mkdtempSync(join(tmpdir(), "score9-snap-"));
  madeRepos.push(root);
  const w = join(root, "workspace");
  for (const d of ["tools/integration/score9", "tools/integration/t2u1", "tools/audio", "src", "node_modules"]) mkdirSync(join(w, d), { recursive: true });
  copyFileSync(join(SRC, "score9.sh"), join(w, "tools/integration/score9/score9.sh"));
  copyFileSync(join(SRC, "table.py"), join(w, "tools/integration/score9/table.py"));
  for (const f of ["corpora.py", "corpora.tsv"]) copyFileSync(join(SRC, f), join(w, "tools/integration/score9", f));
  writeFileSync(
    join(w, "tools/integration/t2u1/score.sh"),
    '#!/usr/bin/env bash\nwhile [ ! -e "$SCORE9_TEST_GATE" ]; do sleep 0.1; done\n' +
      'printf "== Scene ON: 25 aligned seeds\\nTOTAL 10 2 0 0 %s\\n" "$(cat src/marker.txt)" > "$T2U1_OUT/$1-$2-scoreboard.txt"\n',
  );
  writeFileSync(join(w, "package.json"), "{}\n");
  writeFileSync(join(w, "tsconfig.json"), "{}\n");
  writeFileSync(join(w, "src/marker.txt"), "7\n");
  const ev = join(root, "evidence");
  mkdirSync(join(ev, "t2n"), { recursive: true });
  const r = sh("git init -q . && git add -A && git commit -q -m one", root);
  expect(r.status, r.stderr).toBe(0);
  return { root, w, ev, gate: join(root, "gate") };
}

const score9 = (repo: ReturnType<typeof makeRepo>, args: string) =>
  sh(`bash tools/integration/score9/score9.sh ${args}`, repo.w, { SCORE9_EVIDENCE: repo.ev, SCORE9_TEST_GATE: repo.gate, SCORE9_POLL: "0.2" });

function waitDone(repo: ReturnType<typeof makeRepo>, name: string) {
  const r = score9(repo, `--wait ${name} 60`);
  expect(r.status, r.stdout + r.stderr).toBe(0);
  return JSON.parse(readFileSync(join(repo.w, `.integration/evidence/score9/${name}/totals.json`), "utf8"));
}

describe("score9 frozen snapshot", () => {
  it("scores the snapshot by default, so a live src edit after start cannot leak in; --live and --tree REF behave as documented", () => {
    const repo = makeRepo();
    const first = sh("git rev-parse HEAD", repo.root).stdout.trim();
    const out = (n: string) => join(repo.w, `.integration/evidence/score9/${n}`);

    // default (WORKTREE) snapshot: edit src right after start, release the scorer afterwards
    let r = score9(repo, "snap1 on --corpora t2");
    expect(r.status, r.stderr).toBe(0);
    expect(existsSync(join(out("snap1"), "snapshot/src/marker.txt"))).toBe(true);
    expect(existsSync(join(out("snap1"), "snapshot/node_modules"))).toBe(true);
    writeFileSync(join(repo.w, "src/marker.txt"), "99\n");
    writeFileSync(repo.gate, "");
    const snap = waitDone(repo, "snap1");
    expect(snap.mass.t2.on).toBe(7);
    expect(snap.snapshot).toMatchObject({ ref: "WORKTREE", mode: "snapshot", commit: first });
    expect(existsSync(join(out("snap1"), "snapshot"))).toBe(false);
    expect(existsSync(join(out("snap1"), "snapshot.json"))).toBe(true);
    expect(readFileSync(join(out("snap1"), "args"), "utf8")).toContain("mode=snapshot");

    // --live reads the edited tree
    r = score9(repo, "live1 on --corpora t2 --live");
    expect(r.status, r.stderr).toBe(0);
    const live = waitDone(repo, "live1");
    expect(live.mass.t2.on).toBe(99);
    expect(live.snapshot.mode).toBe("live");
    expect(live.snapshot.diffSha256).not.toBe("none");

    // the dirty WORKTREE snapshot records a diff hash; --tree <commit> scores that commit, not the working tree
    r = score9(repo, "dirty1 on --corpora t2");
    expect(r.status, r.stderr).toBe(0);
    const dirty = waitDone(repo, "dirty1");
    expect(dirty.mass.t2.on).toBe(99);
    expect(dirty.snapshot.diffSha256).toBe(live.snapshot.diffSha256);
    r = score9(repo, `old1 on --corpora t2 --tree ${first}`);
    expect(r.status, r.stderr).toBe(0);
    const old = waitDone(repo, "old1");
    expect(old.mass.t2.on).toBe(7);
    expect(old.snapshot).toMatchObject({ ref: first, mode: "snapshot", commit: first, diffSha256: "none" });
    expect(old.snapshot.id).toBe(snap.snapshot.id);

    // a bad ref and --live with --tree are refused; a resume on a different code state is refused unless --fresh
    expect(score9(repo, "bad1 on --corpora t2 --tree nosuchref").status).toBe(2);
    expect(score9(repo, "bad2 on --corpora t2 --live --tree HEAD").status).toBe(2);
    r = score9(repo, "old1 on --corpora t2");
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("different code state");
    expect(score9(repo, "old1 on --corpora t2 --fresh").status).toBe(0);
    expect(waitDone(repo, "old1").mass.t2.on).toBe(99);
  }, 120000);

  it("--wait prints the mass table, and with --base / --base-json the delta table", () => {
    const repo = makeRepo();
    writeFileSync(repo.gate, "");
    expect(score9(repo, "a1 on --corpora t2").status).toBe(0);
    const a = waitDone(repo, "a1");
    writeFileSync(join(repo.w, "src/marker.txt"), "11\n");
    expect(score9(repo, "a2 on --corpora t2 --base a1").status).toBe(0);
    let r = score9(repo, "--wait a2 60");
    expect(r.stdout).toContain("| base mass | d mass |");
    expect(r.stdout).toMatch(/\| T2 \(25\) \| ON \| 10 \| 2 \| 0 \| 0 \| 11 \| 7 \| \+4 \|/);
    r = score9(repo, "--wait a2 5 --base-json .integration/evidence/score9/a1/totals.json");
    expect(r.stdout).toContain("+4");
    r = score9(repo, "--wait a2 5");
    expect(r.stdout).toContain("+4");
    expect(score9(repo, "a3 on --corpora t2").status).toBe(0);
    r = score9(repo, "--wait a3 5");
    expect(r.stdout).toContain("| mass |");
    expect(r.stdout).not.toContain("d mass");
    expect(a.mass.t2.on).toBe(7);
    expect(score9(repo, "--wait a3 --base nosuch").status).toBe(2);
  }, 120000);
  it("--status returns at once: pending / running while the driver lives, done at the end, DEAD when the driver is gone; --tree takes a worktree path", () => {
    const repo = makeRepo();
    const out = (n: string) => join(repo.w, `.integration/evidence/score9/${n}`);
    expect(score9(repo, "--status nosuch").status).toBe(1);
    mkdirSync(join(repo.ev, "t2x1/corpus"), { recursive: true });
    expect(score9(repo, "st1 on --corpora t2,t2x").status).toBe(0);
    let r = score9(repo, "--status st1");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain("state=running driver=alive");
    expect(r.stdout).toMatch(/cells: 0 done, 1 running, 0 FAILED, 0 DEAD, 1 pending \(of 2\)/);
    expect(r.stdout).toMatch(/^cells: 0 of 2 done$/m);
    expect(r.stdout).toMatch(/^t2 +ON: running \(running since /m);
    expect(r.stdout).toMatch(/^t2x +ON: pending/m);
    writeFileSync(repo.gate, "");
    const w = score9(repo, "--wait st1 60");
    expect(w.stdout).toMatch(/^cells: 1 of 2 done$/m);
    expect(w.status).toBe(1); // t2x: the fake scorer aligns 25 seeds, T2X expects 12
    r = score9(repo, "--status st1");
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("driver=dead");
    expect(r.stdout).toMatch(/cells: 1 done, 0 running, 1 FAILED, 0 DEAD, 0 pending/);
    expect(r.stdout).toMatch(/^cells: 1 of 2 done$/m);
    // a driver that died mid-cell: state still "running", a stale "running since" cell, no live pid
    writeFileSync(join(out("st1"), "state"), "running\n");
    writeFileSync(join(out("st1"), "cells/t2-on.status"), "running since 00:00:00Z\n");
    r = score9(repo, "--status st1");
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("state=running driver=dead");
    expect(r.stdout).toMatch(/0 done, 0 running, 1 FAILED, 1 DEAD/);

    // --tree PATH == --tree <HEAD of that path>
    const first = sh("git rev-parse HEAD", repo.root).stdout.trim();
    writeFileSync(join(repo.w, "src/marker.txt"), "42\n");
    expect(score9(repo, `wt1 on --corpora t2 --tree ${repo.root}`).status).toBe(0);
    const wt = waitDone(repo, "wt1");
    expect(wt.snapshot).toMatchObject({ mode: "snapshot", commit: first, diffSha256: "none" });
    expect(wt.mass.t2.on).toBe(7);
    r = score9(repo, `wt2 on --corpora t2 --tree ${join(tmpdir())}`);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("not a git worktree");
  }, 120000);
});
