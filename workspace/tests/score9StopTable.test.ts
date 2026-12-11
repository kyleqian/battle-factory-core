import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

// score9.sh --stop NAME (stops the recorded driver's process group, marks the run stopped) and --table NAME (a cell still running under a live driver is
// "running", not FAILED). Hermetic: a throwaway git repo with the real score9.sh / table.py and a fake scorer that waits for a gate file; no ROM.
const SRC = join(process.cwd(), "tools/integration/score9");
const sh = (cmd: string, cwd: string, env: Record<string, string> = {}) =>
  spawnSync("bash", ["-c", cmd], { cwd, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t", ...env } });

type Repo = { root: string; w: string; ev: string; gate: string };
const repos: Repo[] = [];
const sentinels: number[] = [];

function makeRepo(): Repo {
  const root = mkdtempSync(join(tmpdir(), "score9-stop-"));
  const w = join(root, "workspace");
  for (const d of ["tools/integration/score9", "tools/integration/t2u1", "tools/audio", "src", "node_modules"]) mkdirSync(join(w, d), { recursive: true });
  for (const f of ["score9.sh", "table.py", "corpora.py", "corpora.tsv"]) copyFileSync(join(SRC, f), join(w, "tools/integration/score9", f));
  writeFileSync(
    join(w, "tools/integration/t2u1/score.sh"),
    '#!/usr/bin/env bash\nwhile [ ! -e "$SCORE9_TEST_GATE" ]; do sleep 0.1; done\n' +
      'printf "== Scene ON: 25 aligned seeds\\nTOTAL 10 2 0 0 7\\n" > "$T2U1_OUT/$1-$2-scoreboard.txt"\n',
  );
  writeFileSync(join(w, "package.json"), "{}\n");
  writeFileSync(join(w, "tsconfig.json"), "{}\n");
  writeFileSync(join(w, "src/marker.txt"), "7\n");
  const ev = join(root, "evidence");
  mkdirSync(join(ev, "t2n"), { recursive: true });
  const r = sh("git init -q . && git add -A && git commit -q -m one", root);
  expect(r.status, r.stderr).toBe(0);
  const repo = { root, w, ev, gate: join(root, "gate") };
  repos.push(repo);
  return repo;
}

const score9 = (repo: Repo, args: string) =>
  sh(`bash tools/integration/score9/score9.sh ${args}`, repo.w, { SCORE9_EVIDENCE: repo.ev, SCORE9_TEST_GATE: repo.gate, SCORE9_POLL: "0.2" });
const runDir = (repo: Repo, name: string) => join(repo.w, `.integration/evidence/score9/${name}`);

const groupMembers = (pgid: number) =>
  spawnSync("ps", ["-eo", "pgid=,stat="], { encoding: "utf8" })
    .stdout.split("\n")
    .filter((l) => l.trim().split(/\s+/)[0] === String(pgid) && !l.trim().split(/\s+/)[1]?.startsWith("Z")).length;
const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return !spawnSync("ps", ["-o", "stat=", "-p", String(pid)], { encoding: "utf8" }).stdout.startsWith("Z");
  } catch {
    return false;
  }
};
function sentinel(): number {
  const c = spawn("sleep", ["300"], { detached: true, stdio: "ignore" });
  c.unref();
  sentinels.push(c.pid!);
  return c.pid!;
}
function waitFor(cond: () => boolean, what: string) {
  const end = Date.now() + 30000;
  while (!cond()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    spawnSync("sleep", ["0.1"]);
  }
}

afterEach(() => {
  for (const repo of repos.splice(0)) {
    for (const name of existsSync(join(repo.w, ".integration/evidence/score9")) ? sh("ls .integration/evidence/score9", repo.w).stdout.split("\n").filter(Boolean) : [])
      score9(repo, `--stop ${name}`);
    rmSync(repo.root, { recursive: true, force: true });
  }
  for (const p of sentinels.splice(0)) {
    try {
      process.kill(p, "SIGKILL");
    } catch {
      /* already gone */
    }
  }
});

describe("score9.sh --stop", () => {
  it("stops the recorded driver's process group and nothing else, marks the run stopped, and a re-run resumes", () => {
    const repo = makeRepo();
    const other = sentinel();
    expect(score9(repo, "--stop nosuch").status).toBe(1);
    expect(score9(repo, "s1 on --corpora t2").status).toBe(0);
    const O = runDir(repo, "s1");
    waitFor(() => existsSync(join(O, "cells/t2-on.status")), "the cell to start");
    const dp = Number(readFileSync(join(O, "driver.pid"), "utf8"));
    expect(groupMembers(dp)).toBeGreaterThan(2); // driver, scene queue, cell, fake scorer (+ its sleep)

    const r = score9(repo, "--stop s1");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("score9 s1 stopped");
    expect(groupMembers(dp)).toBe(0);
    expect(alive(dp)).toBe(false);
    expect(alive(other)).toBe(true);
    expect(readFileSync(join(O, "state"), "utf8")).toMatch(/^stopped \d{4}-/);
    expect(readFileSync(join(O, "cells/t2-on.status"), "utf8")).toMatch(/^stopped \(was running since /);
    expect(existsSync(join(O, "snapshot"))).toBe(false);

    let s = score9(repo, "--status s1");
    expect(s.status).toBe(0);
    expect(s.stdout).toContain("state=stopped");
    expect(s.stdout).toContain("driver=dead");
    expect(s.stdout).toMatch(/1 stopped \(of 1\)/);
    expect(s.stdout).toMatch(/^t2 +ON: stopped \(was running since /m);
    s = score9(repo, "--wait s1 5");
    expect(s.status).toBe(1);
    expect(s.stdout).toContain("SCORE9 STOPPED");
    expect(s.stdout).toContain("| T2 | ON | stopped |");
    s = score9(repo, "--stop s1");
    expect(s.status).toBe(0);
    expect(s.stdout).toContain("already finished");

    writeFileSync(repo.gate, "");
    expect(score9(repo, "s1 on --corpora t2").status).toBe(0);
    s = score9(repo, "--wait s1 60");
    expect(s.status, s.stdout + s.stderr).toBe(0);
    expect(alive(other)).toBe(true);
  }, 120000);

  it("refuses a driver.pid that is not that run's driver (a stale pid reused by another process)", () => {
    const repo = makeRepo();
    const other = sentinel();
    const O = runDir(repo, "s2");
    mkdirSync(join(O, "cells"), { recursive: true });
    writeFileSync(join(O, "state"), "running\n");
    writeFileSync(join(O, "driver.pid"), `${other}\n`);
    const r = score9(repo, "--stop s2");
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("not this run's driver");
    expect(alive(other)).toBe(true);
    expect(readFileSync(join(O, "state"), "utf8")).toBe("running\n");
  });

  it("a run whose driver is already gone is marked stopped", () => {
    const repo = makeRepo();
    const O = runDir(repo, "s3");
    mkdirSync(join(O, "cells"), { recursive: true });
    writeFileSync(join(O, "state"), "running\n");
    writeFileSync(join(O, "driver.pid"), "999999999\n");
    writeFileSync(join(O, "cells/t2-on.status"), "running since 00:00:00Z\n");
    const r = score9(repo, "--stop s3");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain("driver already gone");
    expect(readFileSync(join(O, "state"), "utf8")).toMatch(/^stopped /);
    expect(readFileSync(join(O, "cells/t2-on.status"), "utf8")).toBe("stopped (was running since 00:00:00Z)\n");
  });
});

describe("score9.sh --table", () => {
  it("shows a cell that is still running under a live driver as running, not FAILED; a dead driver's cell and a FAILED cell stay FAILED", () => {
    const repo = makeRepo();
    const live = sentinel();
    const O = runDir(repo, "tb");
    mkdirSync(join(O, "cells"), { recursive: true });
    mkdirSync(join(O, "off"), { recursive: true });
    writeFileSync(join(O, "state"), "running\n");
    writeFileSync(join(O, "args"), "heldout=t2h corpora=t2,t2x scenes=on,off base=none\n");
    writeFileSync(join(O, "cells/t2-on.status"), "running since 00:00:00Z\n");
    writeFileSync(join(O, "cells/t2-off.status"), "done aligned=24/24 TOTAL 10 2 0 0 5\n");
    writeFileSync(join(O, "off/t2-off-scoreboard.txt"), "== Scene OFF: 24 aligned seeds\nTOTAL 10 2 0 0 5\n");
    writeFileSync(join(O, "cells/t2x-on.status"), "FAILED no TOTAL line\n");
    writeFileSync(join(O, "driver.pid"), `${live}\n`);

    let r = score9(repo, "--table tb");
    expect(r.status).toBe(1);
    expect(r.stdout).toContain("| T2 | ON | running |");
    expect(r.stdout).toContain("| T2X | ON | FAILED |");
    expect(r.stdout).toMatch(/\| T2 \(24\) \| OFF \| 10 \| 2 \| 0 \| 0 \| 5 \|/);
    expect(r.stdout).not.toContain("| T2 | ON | FAILED |");
    expect(r.stdout).toContain("- t2 ON: running since 00:00:00Z");

    writeFileSync(join(O, "driver.pid"), "999999999\n");
    r = score9(repo, "--table tb");
    expect(r.status).toBe(1);
    expect(r.stdout).toContain("| T2 | ON | FAILED |");
    expect(r.stdout).not.toContain("| T2 | ON | running |");
  });
});
