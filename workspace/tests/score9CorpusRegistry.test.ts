import { appendFileSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// The corpus registry (tools/integration/score9/corpora.tsv) is the one place a draw is registered: score9.sh, table.py, t2i1/an9.sh and the t2i1 rank tools read it.
const SRC = join(process.cwd(), "tools/integration/score9");
const run = (cmd: string, cwd: string, env: Record<string, string> = {}) => spawnSync("bash", ["-c", cmd], { cwd, encoding: "utf8", env: { ...process.env, ...env } });

describe("score9 corpus registry", () => {
  it("lists the corpora in score9 / table order with the fresh draws last", () => {
    const rows = readFileSync(join(SRC, "corpora.tsv"), "utf8").split("\n").filter((l) => l && !l.startsWith("#")).map((l) => l.split("\t"));
    const keys = rows.map((r) => r[0]);
    expect(new Set(keys).size).toBe(keys.length);
    expect(rows.every((r) => r.length === 4)).toBe(true);
    const fresh = rows.filter((r) => r[3] === "fresh").map((r) => r[0]);
    expect(fresh.slice(0, 6)).toEqual(["t2n", "t2o", "t2m", "t2l", "t2j", "t2i"]);
    expect(keys.slice(-fresh.length)).toEqual(fresh);
    expect(run("python3 tools/integration/score9/corpora.py fresh", process.cwd()).stdout.trim()).toBe(fresh.join(","));
    const all = (h: string) => run("python3 tools/integration/score9/corpora.py all", process.cwd(), { SCORE9_HELDOUT: h }).stdout.trim().split(",");
    expect(all("t2r")).toEqual(["t2", "t2x", "t2y", "t2z", "t2w", "t2v", "t2u", "t2t", "t2s", "t2p", "t2r"]);
    expect(all("t2q")).toEqual([...all("t2r"), "t2q", ...fresh]);
    expect(all("t2h")).toEqual(all("t2q"));
    expect(run("python3 tools/integration/score9/corpora.py all", process.cwd(), { SCORE9_HELDOUT: "" }).stdout.trim().split(",")).toEqual(all("t2h"));
    expect(rows.filter((r) => r[3] === "heldx").map((r) => r.slice(0, 3))).toEqual([["t2h", "t2h1/corpus", "seeds"]]);
    expect([...all("t2r"), ...all("t2q"), ...all("t2h")]).not.toContain("t2h");
    expect(rows.filter((r) => r[3] === "tune").map((r) => r.slice(0, 3))).toEqual([["t2q", "t2q1/corpus", "16"]]);
  });

  it("table.py derives ORDER / FRESH / EXPECT from the registry", () => {
    const r = run(
      `python3 -c "import sys; sys.path.insert(0, 'tools/integration/score9'); import table, json; print(json.dumps([table.ORDER, table.FRESH, table.EXPECT['t2'], table.EXPECT['t2r'], table.EXPECT['t2q']]))"`,
      process.cwd(),
    );
    expect(r.status, r.stderr).toBe(0);
    const [order, fresh, t2, t2r, t2q] = JSON.parse(r.stdout);
    expect(order.slice(0, 3)).toEqual(["t2", "t2x", "t2y"]);
    expect(fresh).toContain("t2i");
    expect(t2).toEqual({ on: 25, off: 24 });
    expect(t2r.on).toBe(23);
    expect(t2q.off).toBe(16);
    const h = run(`python3 -c "import sys; sys.path.insert(0, 'tools/integration/score9'); import table; print(table.HELDX, 't2h' in table.EXPECT, 't2h' in table.FRESH)"`, process.cwd());
    expect(h.stdout.trim()).toBe("['t2h'] False False");
  });

  const fakeWorkspace = (extraRow: string, corpusDir: string) => {
    const root = mkdtempSync(join(tmpdir(), "score9-reg-"));
    const w = join(root, "workspace");
    for (const d of ["tools/integration/score9", "tools/integration/t2u1", "src", "node_modules"]) mkdirSync(join(w, d), { recursive: true });
    for (const f of ["score9.sh", "table.py", "corpora.py", "corpora.tsv"]) copyFileSync(join(SRC, f), join(w, "tools/integration/score9", f));
    appendFileSync(join(w, "tools/integration/score9/corpora.tsv"), extraRow);
    writeFileSync(
      join(w, "tools/integration/t2u1/score.sh"),
      '#!/usr/bin/env bash\nprintf "== Scene ON: 3 aligned seeds\\nTOTAL 10 2 0 0 5\\n" > "$T2U1_OUT/$1-$2-scoreboard.txt"\n',
    );
    writeFileSync(join(w, "package.json"), "{}\n");
    writeFileSync(join(w, "tsconfig.json"), "{}\n");
    writeFileSync(join(w, "src/marker.txt"), "1\n");
    const ev = join(root, "evidence");
    mkdirSync(join(ev, "t2n"), { recursive: true });
    mkdirSync(join(ev, corpusDir), { recursive: true });
    writeFileSync(join(ev, corpusDir, "on.seeds"), "1\n2\n3\n");
    const env = { SCORE9_EVIDENCE: ev, SCORE9_POLL: "0.2", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" };
    const r0 = run("git init -q . && git add -A && git commit -q -m one", root, env);
    expect(r0.status, r0.stderr).toBe(0);
    return { w, env };
  };

  it("one appended registry line makes score9 score a new corpus and table.py add its cumulative sum", () => {
    const { w, env } = fakeWorkspace("t2zz\tt2zz1/corpus\tseeds\tfresh\n", "t2zz1/corpus");
    let r = run("bash tools/integration/score9/score9.sh reg1 on --corpora t2zz", w, env);
    expect(r.status, r.stderr).toBe(0);
    r = run("bash tools/integration/score9/score9.sh --wait reg1 60", w, env);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("T2ZZ (3) tuning | ON");
    const fresh = run("python3 tools/integration/score9/corpora.py fresh", process.cwd()).stdout.trim().split(",").map((k) => k.toUpperCase());
    expect(r.stdout).toContain(`tuning corpora incl. T2P + ${[...fresh, "T2ZZ"].join(" + ")} (no T2H)`);
    r = run("bash tools/integration/score9/score9.sh reg2 on --corpora t2nope", w, env);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("unknown corpus t2nope");
  });

  it("T2H (group heldx) is held out: scored only with --corpora, totals only, in no tuning sum", () => {
    const { w, env } = fakeWorkspace("", "t2h1/corpus");
    for (const h of ["t2r", "t2q", "t2h"]) {
      const r = run(`bash tools/integration/score9/score9.sh h-${h} on --corpora t2h && bash tools/integration/score9/score9.sh --wait h-${h} 60`, w, { ...env, SCORE9_HELDOUT: h });
      expect(r.status, r.stdout + r.stderr).toBe(0);
      expect(r.stdout).toContain("T2H (3) held out | ON");
      expect(r.stdout).toContain("| T2H (3) held out | ON | 10 | 2 | 0 | 0 | 5 |");
      expect(r.stdout).not.toContain("tuning corpora");
    }
  });

  it("T2Q is tuning in t2h mode, held out in t2q mode, reserved in t2r mode (old run dirs keep their labels); T2R follows", () => {
    const out = mkdtempSync(join(tmpdir(), "score9-swap-"));
    mkdirSync(join(out, "cells"));
    for (const [c, n] of [["t2q", 16], ["t2r", 23]] as const) {
      writeFileSync(join(out, "cells", `${c}-on.status`), `done aligned=${n}/${n} TOTAL 10 2 0 0 5\n`);
      mkdirSync(join(out, "on"), { recursive: true });
      writeFileSync(join(out, "on", `${c}-on-scoreboard.txt`), `== Scene ON: ${n} aligned seeds\nTOTAL 10 2 0 0 5\n`);
    }
    const table = (h: string) => run("python3 tools/integration/score9/table.py final " + out, process.cwd(), { SCORE9_HELDOUT: h }).stdout;
    expect(table("t2h")).toContain("| T2Q (16) tuning | ON |");
    expect(table("t2h")).toContain("| T2R (23) tuning | ON |");
    expect(table("t2h")).toContain("tuning corpora (no T2H)");
    expect(table("t2q")).toContain("| T2Q (16) held out | ON |");
    expect(table("t2q")).toContain("| T2R (23) tuning | ON |");
    expect(table("t2r")).toContain("| T2Q (16) reserved (totals only) | ON |");
    expect(table("t2r")).toContain("| T2R (23) held out | ON |");
  });
});
