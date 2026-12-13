// The Python unit tests of tools/ (tools/test_*.py) inside the vitest suite. They ran only by hand, so fla2's +1 question gate left
// tools.test_frame_catcher red for a day (2026-12-12, fixed 24496d349). Uses the mGBA venv's python when present (some modules import
// emulator helpers), else python3. Pure tests only: none of these modules starts an emulator or needs the oracle.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const cwd = fileURLToPath(new URL("..", import.meta.url));
const venv = "/srv/pokebench/vendor/mgba-venv/bin/python";
const python = existsSync(venv) ? venv : "python3";
const modules = readdirSync(new URL("../tools/", import.meta.url))
  .filter((f) => /^test_.*\.py$/.test(f))
  .map((f) => f.replace(/\.py$/, ""))
  .sort();

describe("python unit tests of tools/", () => {
  it("finds the modules", () => {
    expect(modules).toContain("test_frame_catcher");
  });
  for (const mod of modules) {
    it(`tools.${mod} passes`, () => {
      const r = spawnSync(python, ["-m", "unittest", `tools.${mod}`], { cwd, encoding: "utf8", timeout: 240_000 });
      expect(r.status, `${r.stdout}\n${r.stderr}`.slice(-3000)).toBe(0);
    }, 300_000);
  }
});
