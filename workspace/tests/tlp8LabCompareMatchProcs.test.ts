import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// Hermetic: the real labCompare.sh in a throwaway tree with fake probes / labCompare.py / b4mEngine.ts. The fake seek finds hp-matching seeds 3 and 7; the fake table has 2 missing prints at seed 3 (a proc that differs) and none at seed 7.
function makeTree() {
  const root = mkdtempSync(join(tmpdir(), "tlp8-procs-"));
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
      '    miss = 2 if seed == "3" else 0',
      '    print(f"ROW seed={seed}"); print("DAMAGE x.on: DIFFERS hit 1" if seed == "unset" else "DAMAGE x.on: same")',
      '    print(f"PRINTS {a[2]}: exact 5 / offset 1 / missing {miss} / extra 0, mass 4 (first glyph: ROM 1 / ENG 1)"); print(f"SUMMARY {a[2]}: exact 2 / offset 0 / missing 0 / extra 0, mass 0 (ROM 2 / ENG 2 se)")',
    ].join("\n") + "\n",
  );
  writeFileSync(
    join(root, "tools/integration/b4mEngine.ts"),
    [
      "const fs = require('node:fs');",
      "const a = process.argv.slice(2);",
      "if (a.includes('--seek-damage')) console.log(a.includes('--all-seeds') ? 'SEEDS 3,7' : 'SEED 3');",
      "else fs.writeFileSync(a[1], JSON.stringify({ seed: process.env.ENGINE_RNG_SEED ?? 'unset' }));",
    ].join("\n") + "\n",
  );
  return root;
}

const run = (root: string, args: string) =>
  spawnSync("bash", ["-c", `bash tools/integration/labCompare.sh --out out ${args}`], { cwd: root, encoding: "utf8", env: { ...process.env, ENGINE_RNG_SEED: undefined } as unknown as NodeJS.ProcessEnv });

describe("labCompare.sh --match-damage --match-procs (tlp8)", () => {
  it("plain --match-damage keeps the first hp-matching seed; --match-procs keeps the matching seed with the fewest missing / extra rows", () => {
    const root = makeTree();
    let r = run(root, "--match-damage x");
    expect(r.status, r.stderr).toBe(0);
    expect(readFileSync(join(root, "out/damage.txt"), "utf8")).toContain("ENGINE_RNG_SEED=3 reproduces");
    expect(readFileSync(join(root, "out/summary.txt"), "utf8")).toContain("missing 2");
    r = run(root, "--match-damage --match-procs x");
    expect(r.status, r.stderr).toBe(0);
    const dmg = readFileSync(join(root, "out/damage.txt"), "utf8");
    expect(dmg).toContain("--match-procs: ENGINE_RNG_SEED=7 reproduces");
    expect(dmg).toContain("seeds 3,7 (score 4 ");
    expect(readFileSync(join(root, "out/summary.txt"), "utf8")).toContain("missing 0");
  });
});
