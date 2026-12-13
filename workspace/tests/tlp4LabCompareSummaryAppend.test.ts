import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// Hermetic: the real labCompare.sh in a throwaway tree with fake ROM probes / labCompare.py / b4mEngine.ts; each fake lab emits keyed PRINTS / SUMMARY / DAMAGE lines like the real table.
function makeTree() {
  const root = mkdtempSync(join(tmpdir(), "tlp4-labcmp-"));
  for (const d of ["tools/integration", "tools/audio", "tools/battle-lab"]) mkdirSync(join(root, d), { recursive: true });
  copyFileSync(join(process.cwd(), "tools/integration/labCompare.sh"), join(root, "tools/integration/labCompare.sh"));
  for (const lab of ["a", "b"]) writeFileSync(join(root, `tools/battle-lab/${lab}.json`), '{"profile":"battle-scene-on"}\n');
  writeFileSync(join(root, "tools/run-mgba-probe.py"), 'import sys\nopen(sys.argv[1], "w").write("{}")\n');
  writeFileSync(
    join(root, "tools/integration/labCompare.py"),
    [
      "import sys, json",
      "a = sys.argv[1:]",
      'if a[0] == "fingerprint": print("fp")',
      'elif a[0] == "table":',
      '    n = json.load(open(f"{a[1]}/{a[2]}.eng.json"))["n"]',
      '    print("ROW"); print(f"PRINTS {a[2]}: run {n}"); print(f"DAMAGE {a[2]}: run {n}"); print(f"SUMMARY {a[2]}: run {n}")',
    ].join("\n") + "\n",
  );
  writeFileSync(
    join(root, "tools/integration/b4mEngine.ts"),
    "const fs = require('node:fs');\nconst a = process.argv.slice(2);\nfs.writeFileSync(a[1], JSON.stringify({ n: process.env.TLP4_RUN ?? '1' }));\n",
  );
  return root;
}

const run = (root: string, args: string, n = "1") =>
  spawnSync("bash", ["-c", `bash tools/integration/labCompare.sh --out out ${args}`], { cwd: root, encoding: "utf8", env: { ...process.env, TLP4_RUN: n } });
const read = (root: string, f: string) => readFileSync(join(root, "out", f), "utf8");

describe("labCompare --out keeps earlier labs' summary lines (tlp4)", () => {
  it("a loop of single-lab calls into one --out dir ends with every lab's lines; a re-run replaces only its own", () => {
    const root = makeTree();
    for (const lab of ["a", "b"]) expect(run(root, lab).status).toBe(0);
    expect(read(root, "summary.txt")).toBe("PRINTS a.on: run 1\nSUMMARY a.on: run 1\nPRINTS b.on: run 1\nSUMMARY b.on: run 1\n");
    expect(read(root, "damage.txt")).toBe("DAMAGE a.on: run 1\nDAMAGE b.on: run 1\n");
    expect(run(root, "a", "2").status).toBe(0);
    expect(read(root, "summary.txt")).toBe("PRINTS b.on: run 1\nSUMMARY b.on: run 1\nPRINTS a.on: run 2\nSUMMARY a.on: run 2\n");
    expect(read(root, "damage.txt")).toBe("DAMAGE b.on: run 1\nDAMAGE a.on: run 2\n");
  });

  it("one call with several labs, and a single lab in a fresh dir, give the same lines as before", () => {
    const root = makeTree();
    const r = run(root, "a b");
    expect(r.status, r.stderr).toBe(0);
    expect(read(root, "summary.txt")).toBe("PRINTS a.on: run 1\nSUMMARY a.on: run 1\nPRINTS b.on: run 1\nSUMMARY b.on: run 1\n");
    expect(r.stdout).toContain("-- summary (out/summary.txt)");
    const one = makeTree();
    expect(run(one, "a").status).toBe(0);
    expect(read(one, "summary.txt")).toBe("PRINTS a.on: run 1\nSUMMARY a.on: run 1\n");
  });
});
