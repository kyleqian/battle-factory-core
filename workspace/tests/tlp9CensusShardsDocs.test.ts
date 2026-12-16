// tlp9: LSD194_SHARDS="0 1" = seeds 0..199 and the arm dir layout are stated in rst197CensusDelta.py --help and in the first lines of lsd194Census.sh.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const cwd = new URL("..", import.meta.url);

describe("tlp9 census shard docs", () => {
  it("rst197CensusDelta.py --help documents LSD194_SHARDS and the arm dir layout", () => {
    const r = spawnSync("python3", ["tools/integration/rst197CensusDelta.py", "--help"], { cwd, encoding: "utf8" });
    const text = `${r.stdout}${r.stderr}`;
    expect(text).toContain('LSD194_SHARDS="0 1"');
    expect(text).toContain("seeds 0..199");
    expect(text).toContain("r<i>.jsonl");
    expect(text).toContain("<scene>-<short sha>");
  });

  it("lsd194Census.sh states the 0..199 meaning within its first 12 lines", () => {
    const head = readFileSync(new URL("tools/integration/lsd194Census.sh", cwd), "utf8").split("\n").slice(0, 12).join("\n");
    expect(head).toContain('LSD194_SHARDS="0 1"');
    expect(head).toContain("seeds 0..199");
    expect(head).toContain("ARM DIR LAYOUT");
  });
});
