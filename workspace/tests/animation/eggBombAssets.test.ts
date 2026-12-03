import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import eggBombAsset from "../../src/animation/assets/egg-bomb.json" with { type: "json" };

describe("MOVE_EGG_BOMB source presentation assets", () => {
  it("pins the large fresh egg sheet (2x2 tiles, 16 colours)", () => {
    expect(eggBombAsset.source).toMatchObject({
      script: expect.stringContaining("Move_EGG_BOMB"),
      egg: expect.stringContaining("ANIM_TAG_LARGE_FRESH_EGG"),
    });
    expect(eggBombAsset.egg.tileset).toMatchObject({ columns: 2, rows: 2 });
    expect(eggBombAsset.egg.tileset.tiles).toHaveLength(4);
    expect(eggBombAsset.egg.palette).toHaveLength(16);
  });

  it("regenerates byte-for-byte from pinned pokeemerald source", () => {
    const output = join(mkdtempSync(join(tmpdir(), "pokebench-egg-bomb-assets-")), "egg-bomb.json");
    execFileSync(process.execPath, ["--experimental-strip-types", resolve("tools/compare/extractEggBombAssets.ts"), "--out", output]);
    expect(readFileSync(output)).toEqual(readFileSync(resolve("src/animation/assets/egg-bomb.json")));
  });
});
