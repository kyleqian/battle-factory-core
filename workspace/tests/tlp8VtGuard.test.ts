import { mkdirSync, mkdtempSync, writeFileSync, copyFileSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// Hermetic: tools/test/vt.sh in a throwaway tree whose `npx` is a stub that prints its arguments (the real vitest is never started).
function makeTree() {
  const root = mkdtempSync(join(tmpdir(), "tlp8-vt-"));
  mkdirSync(join(root, "tools/test"), { recursive: true });
  mkdirSync(join(root, "tests"), { recursive: true });
  mkdirSync(join(root, "bin"), { recursive: true });
  copyFileSync(join(process.cwd(), "tools/test/vt.sh"), join(root, "tools/test/vt.sh"));
  writeFileSync(join(root, "tests/a.test.ts"), "");
  writeFileSync(join(root, "tests/b.test.ts"), "");
  writeFileSync(join(root, "bin/npx"), '#!/bin/sh\necho "NPX $*"\n');
  chmodSync(join(root, "bin/npx"), 0o755);
  return root;
}
const vt = (root: string, ...args: string[]) =>
  spawnSync("bash", ["tools/test/vt.sh", ...args], { cwd: root, encoding: "utf8", env: { ...process.env, PATH: `${join(root, "bin")}:${process.env.PATH}` } });

describe("tools/test/vt.sh (tlp8)", () => {
  it("refuses an empty list, an empty name, a directory and a missing file; vitest never starts", () => {
    const root = makeTree();
    for (const args of [[], [""], ["tests/"], ["tests"], ["tests/nope.test.ts"], ["tests/a.test.ts", "tests/"], ["--maxWorkers=2", "tests/a.test.ts"]]) {
      const r = vt(root, ...args);
      expect(r.status, JSON.stringify(args)).toBe(2);
      expect(r.stdout).not.toContain("NPX");
      expect(r.stderr).toContain("vt.sh:");
    }
  });

  it("runs `npx vitest run` with exactly the files, and the options after --", () => {
    const root = makeTree();
    let r = vt(root, "tests/a.test.ts", "tests/b.test.ts");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout.trim()).toBe("NPX vitest run tests/a.test.ts tests/b.test.ts");
    r = vt(root, "tests/a.test.ts", "--", "--maxWorkers=2");
    expect(r.stdout.trim()).toBe("NPX vitest run tests/a.test.ts --maxWorkers=2");
  });
});
