import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const tool = join(process.cwd(), "tools", "test", "importers.ts");
const root = mkdtempSync(join(tmpdir(), "importers-run-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

mkdirSync(join(root, "tests"), { recursive: true });
symlinkSync(join(process.cwd(), "node_modules"), join(root, "node_modules"));
const quick = ["tests/a.test.ts", "tests/b.test.ts", "tests/c.test.ts"];
for (const f of quick) writeFileSync(join(root, f), `import { it, expect } from "vitest";\nit("ok", () => expect(1).toBe(1));\n`);
writeFileSync(
  join(root, "tests/slow.test.ts"),
  `import { it } from "vitest";\nimport { writeFileSync } from "node:fs";\nit("waits", async () => {\n  writeFileSync(${JSON.stringify(join(root, "slow-started"))}, "1");\n  await new Promise((r) => setTimeout(r, 15000));\n}, 19000);\n`,
);

function runTool(args: string[], onSpawn?: (child: ReturnType<typeof spawn>) => void): Promise<{ code: number | null; signal: NodeJS.Signals | null; out: string }> {
  return new Promise((done) => {
    const child = spawn("node", ["--experimental-strip-types", "--no-warnings", tool, "run", ...args], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout!.on("data", (d: Buffer) => (out += d));
    child.stderr!.on("data", (d: Buffer) => (out += d));
    child.on("close", (code, signal) => done({ code, signal, out }));
    onSpawn?.(child);
  });
}

writeFileSync(
  join(root, "tests/flaky.test.ts"),
  `import { it, expect } from "vitest";\nimport { existsSync } from "node:fs";\nit("needs the fix marker", () => expect(existsSync(${JSON.stringify(join(root, "fixed"))})).toBe(true));\n`,
);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("importers run --budget and signals", () => {
  it("stops between batches with exit 3 and resumes to completion", async () => {
    const out = join(root, "out-budget");
    // A vitest start takes over 1 s, so a 1 s budget lets one batch start and stops before the third.
    const first = await runTool([...quick, "--batch", "1", "--out", out, "--budget", "1"]);
    expect(first.code).toBe(3);
    const done = Number(/BUDGET: (\d+) of 3 batches done; rerun the same command to resume/.exec(first.out)?.[1]);
    expect(done).toBeGreaterThanOrEqual(1);
    expect(done).toBeLessThan(3);

    let rounds = 1;
    let last = first;
    while (last.code === 3 && rounds < 6) {
      last = await runTool([...quick, "--batch", "1", "--out", out, "--budget", "1"]);
      rounds++;
    }
    expect(last.code).toBe(0);
    expect(last.out).toContain("(resumed");
    expect(last.out).toContain("PASS: 3 files in 3 batches");
  }, 120_000);

  it("SIGTERM to the runner kills the running batch's process group and records nothing for it", async () => {
    const out = join(root, "out-sigterm");
    const slow = "tests/slow.test.ts";
    let runner: ReturnType<typeof spawn> | undefined;
    const result = runTool([slow, "--out", out], (child) => (runner = child));
    const pidPath = join(out, "batch-00", "pid");
    for (let i = 0; i < 600 && !existsSync(join(root, "slow-started")); i++) await sleep(100);
    expect(existsSync(join(root, "slow-started"))).toBe(true);
    const batchPid = Number(readFileSync(pidPath, "utf8").trim());
    expect(() => process.kill(-batchPid, 0)).not.toThrow();

    runner!.kill("SIGTERM");
    const { code } = await result;
    expect(code).toBe(143);
    let alive = true;
    for (let i = 0; i < 50 && alive; i++) {
      try {
        process.kill(-batchPid, 0);
        await sleep(100);
      } catch {
        alive = false;
      }
    }
    expect(alive).toBe(false);
    expect(existsSync(join(out, "batch-00", "result.json"))).toBe(false);
  }, 60_000);
});

describe("importers run --retry-failed", () => {
  it("a resume skips a failed batch by default, --retry-failed re-runs it, and the last line counts failed batches", async () => {
    const out = join(root, "out-retry");
    const set = ["tests/a.test.ts", "tests/flaky.test.ts"];
    const first = await runTool([...set, "--batch", "1", "--out", out]);
    expect(first.code).toBe(1);
    expect(first.out).toContain("FAIL: 1 of 2 batches failed;");
    expect(first.out).toContain("tests/flaky.test.ts");

    writeFileSync(join(root, "fixed"), "1");
    const plain = await runTool([...set, "--batch", "1", "--out", out]);
    expect(plain.code).toBe(1);
    expect(plain.out).toContain("batch-01 (1 files): FAIL (resumed");
    expect(plain.out).toContain("FAIL: 1 of 2 batches failed;");
    expect(plain.out).not.toContain("re-run");

    const retry = await runTool([...set, "--batch", "1", "--out", out, "--retry-failed"]);
    expect(retry.code).toBe(0);
    expect(retry.out).toContain("batch-00 (1 files): PASS (resumed");
    expect(retry.out).toMatch(/batch-01 \(1 files\): PASS \(\d+s\)/);
    expect(retry.out).toContain("PASS: 2 files in 2 batches, 0 failed, 1 previously failed batch re-run");
  }, 120_000);
});
