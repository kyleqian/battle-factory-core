import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// Hermetic: the real lsd194Census.sh in a throwaway git repo whose lsd194Census.ts is a fake that writes one line per seed and takes ~1.1 s per job.
const ENV_BASE = { LSD194_SHARDS: "0 1 2", LSD194_SHARD_SEEDS: "2", LSD194_CENSUS_JOBS: "1" };

function makeRepo(): string {
  const repo = mkdtempSync(join(tmpdir(), "tlp4-lsd194-"));
  const ws = join(repo, "workspace");
  for (const d of ["tools/integration", "src", "node_modules"]) mkdirSync(join(ws, d), { recursive: true });
  copyFileSync(join(process.cwd(), "tools/integration/lsd194Census.sh"), join(ws, "tools/integration/lsd194Census.sh"));
  writeFileSync(join(ws, "src/x.ts"), "export {};\n");
  writeFileSync(join(ws, "package.json"), "{}\n");
  writeFileSync(join(ws, "tsconfig.json"), "{}\n");
  writeFileSync(
    join(ws, "tools/integration/lsd194Census.ts"),
    [
      "const fs = require('node:fs');",
      "const arg = (n) => process.argv.find((a) => a.startsWith('--' + n + '='))?.split('=')[1];",
      "const [a, b] = arg('seeds').split('..').map(Number);",
      "if (process.env.TLP4_FAIL && a === 0) process.exit(1);",
      "Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1100);",
      "let out = ''; for (let s = a; s <= b; s++) out += JSON.stringify({ seed: s, scene: arg('scene') }) + '\\n';",
      "fs.writeFileSync(arg('out'), out);",
    ].join("\n") + "\n",
  );
  const git = (...a: string[]) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd: repo, encoding: "utf8" });
  git("init", "-q");
  git("add", "-A", "-f");
  expect(git("commit", "-q", "-m", "x").status).toBe(0);
  return ws;
}

const census = (ws: string, root: string, args: string[], env: Record<string, string> = {}) =>
  spawnSync("sh", ["tools/integration/lsd194Census.sh", ...args.slice(0, args.indexOf("ROOT")), root, "HEAD:off"], {
    cwd: ws, encoding: "utf8", env: { ...process.env, ...ENV_BASE, ...env },
  });

function shards(root: string): string[] {
  const arm = spawnSync("sh", ["-c", `ls -d ${root}/off-*`], { encoding: "utf8" }).stdout.trim();
  return [0, 1, 2].map((i) => (existsSync(`${arm}/r${i}.jsonl`) ? readFileSync(`${arm}/r${i}.jsonl`, "utf8") : ""));
}

describe("lsd194Census.sh --budget (tlp4)", () => {
  it("budget stops exit 3 between jobs; re-running the same command equals one uninterrupted run", () => {
    const ws = makeRepo();
    const full = join(ws, "full");
    const r = census(ws, full, ["ROOT"]);
    expect(r.status, r.stderr).toBe(0);
    const budgeted = join(ws, "budgeted");
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) {
      const b = census(ws, budgeted, ["--budget", "1", "ROOT"]);
      codes.push(b.status ?? -1);
      if (b.status === 3) expect(b.stderr).toMatch(/BUDGET: \d+ shard\(s\) unmerged, \d+ job\(s\) not started; rerun the same command/);
      if (b.status !== 3) break;
    }
    expect(codes).toEqual([3, 3, 0]);
    const expected = shards(full);
    expect(expected.every((s) => s.length > 0)).toBe(true);
    expect(shards(budgeted)).toEqual(expected);
  }, 60_000);

  it("env LSD194_BUDGET works, the option wins, a bad value exits 2", () => {
    const ws = makeRepo();
    const envRun = census(ws, join(ws, "e"), ["ROOT"], { LSD194_BUDGET: "1" });
    expect(envRun.status, envRun.stderr).toBe(3);
    const optRun = census(ws, join(ws, "o"), ["--budget", "100", "ROOT"], { LSD194_BUDGET: "1" });
    expect(optRun.status, optRun.stderr).toBe(0);
    const bad = census(ws, join(ws, "bad"), ["--budget", "abc", "ROOT"]);
    expect(bad.status).toBe(2);
    expect(bad.stderr).toContain("positive whole number of seconds");
  }, 60_000);

  it("a job that really fails is exit 1 (INCOMPLETE), not a budget stop", () => {
    const ws = makeRepo();
    const r = census(ws, join(ws, "f"), ["--budget", "1", "ROOT"], { TLP4_FAIL: "1" });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("INCOMPLETE");
  }, 60_000);
});
