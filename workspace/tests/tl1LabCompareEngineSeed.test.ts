import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// Hermetic: the real labCompare.sh in a throwaway tree whose ROM probes, labCompare.py and b4mEngine.ts are fakes (the engine's "seed" is the ENGINE_RNG_SEED it saw).
function makeTree() {
  const root = mkdtempSync(join(tmpdir(), "tl1-labcmp-"));
  for (const d of ["tools/integration", "tools/audio", "tools/battle-lab"]) mkdirSync(join(root, d), { recursive: true });
  copyFileSync(join(process.cwd(), "tools/integration/labCompare.sh"), join(root, "tools/integration/labCompare.sh"));
  writeFileSync(join(root, "tools/battle-lab/x.json"), '{"profile":"battle-scene-on"}\n');
  writeFileSync(join(root, "tools/run-mgba-probe.py"), 'import sys\nopen(sys.argv[1], "w").write("{}")\n');
  writeFileSync(
    join(root, "tools/integration/labCompare.py"),
    [
      "import sys, json",
      "a = sys.argv[1:]",
      'if a[0] == "fingerprint": print("fp")',
      'elif a[0] == "rom-hps": print("[]")',
      'elif a[0] == "table":',
      '    seed = json.load(open(f"{a[1]}/{a[2]}.eng.json"))["seed"]',
      '    print(f"ROW seed={seed}"); print(f"DAMAGE {a[2]}: DIFFERS hit 1" if seed != "5" else f"DAMAGE {a[2]}: ok"); print(f"SUMMARY {a[2]}: seed={seed}")',
    ].join("\n") + "\n",
  );
  writeFileSync(
    join(root, "tools/integration/b4mEngine.ts"),
    [
      "const fs = require('node:fs');",
      "const a = process.argv.slice(2);",
      "if (a.includes('--seek-damage')) console.log(\"NOSEED (no ENGINE_RNG_SEED in 0..\" + a[a.indexOf('--seeds') + 1] + \" reproduces the ROM's 1 hp changes)\");",
      "else fs.writeFileSync(a[1], JSON.stringify({ seed: process.env.ENGINE_RNG_SEED ?? 'unset' }));",
    ].join("\n") + "\n",
  );
  return root;
}

const run = (root: string, args: string, env: Record<string, string> = {}) => {
  const e = { ...process.env, ...env } as Record<string, string | undefined>;
  if (!("ENGINE_RNG_SEED" in env)) delete e.ENGINE_RNG_SEED;
  return spawnSync("bash", ["-c", `bash tools/integration/labCompare.sh --out out ${args}`], { cwd: root, encoding: "utf8", env: e as NodeJS.ProcessEnv });
};

describe("labCompare.sh --engine-seed (tl1)", () => {
  it("--engine-seed N == ENGINE_RNG_SEED=N, and the option wins over the env var", () => {
    const root = makeTree();
    let r = run(root, "x");
    expect(r.status, r.stderr).toBe(0);
    expect(readFileSync(join(root, "out/summary.txt"), "utf8")).toContain("SUMMARY x.on: seed=unset");
    r = run(root, "--engine-seed 5 x");
    expect(readFileSync(join(root, "out/summary.txt"), "utf8")).toBe("SUMMARY x.on: seed=5\n");
    const viaOption = readFileSync(join(root, "out/x.on.table.txt"), "utf8");
    r = run(root, "x", { ENGINE_RNG_SEED: "5" });
    expect(readFileSync(join(root, "out/x.on.table.txt"), "utf8")).toBe(viaOption);
    r = run(root, "--engine-seed 7 x", { ENGINE_RNG_SEED: "5" });
    expect(readFileSync(join(root, "out/summary.txt"), "utf8")).toBe("SUMMARY x.on: seed=7\nNOTE x.on: damage diverged at hit 1: later rows are not timing evidence (try --match-damage)\n");
    r = run(root, "--engine-seed abc x");
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("--engine-seed needs a non-negative integer");
    expect(run(root, "x --engine-seed").status).toBe(2);
  });

  it("--match-damage with no seed prints the seeds it tried and the --engine-seed loop hint", () => {
    const root = makeTree();
    const r = run(root, "--match-damage --max-seed 3 x");
    expect(r.status, r.stderr).toBe(0);
    const dmg = readFileSync(join(root, "out/damage.txt"), "utf8");
    expect(dmg).toContain("NOSEED (no ENGINE_RNG_SEED in 0..3");
    expect(dmg).toContain("tried ENGINE_RNG_SEED 0..3");
    expect(dmg).toContain("seed unset");
    expect(dmg).toContain("--max-seed M");
    expect(dmg).toContain("labCompare.sh --engine-seed $n --reuse-rom --out DIR$n x");
    expect(r.stdout).toContain("-- damage");
    expect(readFileSync(join(root, "out/summary.txt"), "utf8")).toContain("NOTE x.on: damage diverged at hit 1: later rows are not timing evidence (--match-damage found no matching seed)\n");
    // a lab that already matches (seed 5) is not searched
    const ok = run(root, "--engine-seed 5 --match-damage x");
    expect(readFileSync(join(root, "out/damage.txt"), "utf8")).toBe("DAMAGE x.on: ok\n");
    expect(ok.status).toBe(0);
    expect(readFileSync(join(root, "out/summary.txt"), "utf8")).toBe("SUMMARY x.on: seed=5\n");
  });
});
