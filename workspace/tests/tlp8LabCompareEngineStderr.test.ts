import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// Hermetic: the real labCompare.sh in a throwaway tree with fake ROM probes / labCompare.py; the fake engine writes a debug line to stderr.
function makeTree() {
  const root = mkdtempSync(join(tmpdir(), "tlp8-labcmp-"));
  for (const d of ["tools/integration", "tools/audio", "tools/battle-lab"]) mkdirSync(join(root, d), { recursive: true });
  copyFileSync(join(process.cwd(), "tools/integration/labCompare.sh"), join(root, "tools/integration/labCompare.sh"));
  writeFileSync(join(root, "tools/battle-lab/x.json"), '{"profile":"battle-scene-on"}\n');
  writeFileSync(join(root, "tools/run-mgba-probe.py"), 'import sys\nopen(sys.argv[1], "w").write("{}")\n');
  writeFileSync(
    join(root, "tools/integration/labCompare.py"),
    ["import sys", "a = sys.argv[1:]", 'if a[0] == "fingerprint": print("fp")', 'elif a[0] == "table": print("ROW"); print(f"SUMMARY {a[2]}: ok")'].join("\n") + "\n",
  );
  writeFileSync(
    join(root, "tools/integration/b4mEngine.ts"),
    "const fs = require('node:fs');\nconst a = process.argv.slice(2);\nconsole.error('DEBUGLINE from src');\nfs.writeFileSync(a[1], '{}');\n",
  );
  return root;
}

const run = (root: string, args: string, env: Record<string, string> = {}) => {
  const e = { ...process.env, ...env } as Record<string, string | undefined>;
  if (!("LABCOMPARE_ENGINE_STDERR" in env)) delete e.LABCOMPARE_ENGINE_STDERR;
  return spawnSync("bash", ["-c", `bash tools/integration/labCompare.sh --out out ${args}`], { cwd: root, encoding: "utf8", env: e as NodeJS.ProcessEnv });
};

describe("labCompare.sh --engine-stderr (tlp8)", () => {
  it("default hides the engine's stderr; the option / env var passes it through; stdout is identical", () => {
    const root = makeTree();
    const base = run(root, "x");
    expect(base.status, base.stderr).toBe(0);
    expect(base.stderr).not.toContain("DEBUGLINE");
    expect(existsSync(join(root, "out/x.on.eng.stderr"))).toBe(false);
    const opt = run(root, "--engine-stderr x");
    expect(opt.status, opt.stderr).toBe(0);
    expect(opt.stderr).toContain("DEBUGLINE from src");
    expect(readFileSync(join(root, "out/x.on.eng.stderr"), "utf8")).toContain("DEBUGLINE");
    expect(opt.stdout).toBe(base.stdout);
    const env = run(root, "x", { LABCOMPARE_ENGINE_STDERR: "1" });
    expect(env.stderr).toContain("DEBUGLINE from src");
    expect(env.stdout).toBe(base.stdout);
  });
});
