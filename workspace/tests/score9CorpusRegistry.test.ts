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
  });

  it("one appended registry line makes score9 score a new corpus and table.py add its cumulative sum", () => {
    const root = mkdtempSync(join(tmpdir(), "score9-reg-"));
    const w = join(root, "workspace");
    for (const d of ["tools/integration/score9", "tools/integration/t2u1", "src", "node_modules"]) mkdirSync(join(w, d), { recursive: true });
    for (const f of ["score9.sh", "table.py", "corpora.py", "corpora.tsv"]) copyFileSync(join(SRC, f), join(w, "tools/integration/score9", f));
    appendFileSync(join(w, "tools/integration/score9/corpora.tsv"), "t2zz\tt2zz1/corpus\tseeds\tfresh\n");
    writeFileSync(
      join(w, "tools/integration/t2u1/score.sh"),
      '#!/usr/bin/env bash\nprintf "== Scene ON: 3 aligned seeds\\nTOTAL 10 2 0 0 5\\n" > "$T2U1_OUT/$1-$2-scoreboard.txt"\n',
    );
    writeFileSync(join(w, "package.json"), "{}\n");
    writeFileSync(join(w, "tsconfig.json"), "{}\n");
    writeFileSync(join(w, "src/marker.txt"), "1\n");
    const ev = join(root, "evidence");
    mkdirSync(join(ev, "t2n"), { recursive: true });
    mkdirSync(join(ev, "t2zz1/corpus"), { recursive: true });
    writeFileSync(join(ev, "t2zz1/corpus/on.seeds"), "1\n2\n3\n");
    const env = { SCORE9_EVIDENCE: ev, SCORE9_POLL: "0.2", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" };
    let r = run("git init -q . && git add -A && git commit -q -m one", root, env);
    expect(r.status, r.stderr).toBe(0);
    r = run("bash tools/integration/score9/score9.sh reg1 on --corpora t2zz", w, env);
    expect(r.status, r.stderr).toBe(0);
    r = run("bash tools/integration/score9/score9.sh --wait reg1 60", w, env);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("T2ZZ (3) tuning | ON");
    expect(r.stdout).toContain("tuning corpora incl. T2P + T2N + T2O + T2M + T2L + T2J + T2I + T2ZZ (no T2R)");
    r = run("bash tools/integration/score9/score9.sh reg2 on --corpora t2nope", w, env);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("unknown corpus t2nope");
  });
});
