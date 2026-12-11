// fcp3 (tools/frame-catcher/rundir.py, run.sh): a finished run is renamed over the final run directory, the old one is removed only after that,
// and --recompare reuse needs both frame stores complete. No emulator.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const helper = join(root, "tools/frame-catcher/rundir.py");
const py = (...args: string[]) => spawnSync("python3", [helper, ...args], { encoding: "utf8" });
const STORE = ["frames.bin", "frames.idx.json", "perframe.u32", "timeline.json"];
function put(dir: string, files: Record<string, string>): string {
  mkdirSync(dir, { recursive: true });
  for (const [n, body] of Object.entries(files)) writeFileSync(join(dir, n), body);
  return dir;
}

describe("rundir.py swap", () => {
  it("replaces the final directory with the finished one and leaves nothing behind", () => {
    const out = mkdtempSync(join(tmpdir(), "fcp3-"));
    put(join(out, "g"), { "report.md": "old" });
    put(join(out, ".g.tmp.7"), { "report.md": "new" });
    expect(py("swap", join(out, ".g.tmp.7"), join(out, "g")).status).toBe(0);
    expect(readFileSync(join(out, "g/report.md"), "utf8")).toBe("new");
    expect(readdirSync(out)).toEqual(["g"]);
  });
  it("works when there is no earlier result", () => {
    const out = mkdtempSync(join(tmpdir(), "fcp3-"));
    put(join(out, ".g.tmp.7"), { "report.md": "new" });
    expect(py("swap", join(out, ".g.tmp.7"), join(out, "g")).status).toBe(0);
    expect(readdirSync(out)).toEqual(["g"]);
  });
  it("a missing temp directory fails and the earlier result stays", () => {
    const out = mkdtempSync(join(tmpdir(), "fcp3-"));
    put(join(out, "g"), { "report.md": "old" });
    expect(py("swap", join(out, ".g.tmp.7"), join(out, "g")).status).not.toBe(0);
    expect(readFileSync(join(out, "g/report.md"), "utf8")).toBe("old");
    expect(existsSync(join(out, "g"))).toBe(true);
  });
});

describe("rundir.py stores", () => {
  const files = Object.fromEntries(STORE.map((n) => [n, "x"]));
  it("is true only when engine/ and rom/ both hold the whole store", () => {
    const run = mkdtempSync(join(tmpdir(), "fcp3-"));
    put(join(run, "engine"), files);
    expect(py("stores", run).status).not.toBe(0);
    put(join(run, "rom"), { ...files, "frames.bin": "x" });
    expect(py("stores", run).status).toBe(0);
  });
  it("is false when a frame store was deleted (KEEP=0)", () => {
    const run = mkdtempSync(join(tmpdir(), "fcp3-"));
    put(join(run, "engine"), files);
    put(join(run, "rom"), Object.fromEntries(Object.entries(files).filter(([n]) => n !== "frames.bin")));
    expect(py("stores", run).status).not.toBe(0);
  });
});
