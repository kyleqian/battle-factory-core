import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import clampAsset from "../../src/animation/assets/clamp.json" with { type: "json" };

describe("MOVE_CLAMP source presentation assets", () => {
  it("pins the CLAMP jaw geometry and template", () => {
    expect(clampAsset.source).toMatchObject({
      script: expect.stringContaining("Move_CLAMP"),
      clamp: expect.stringContaining("ANIM_TAG_CLAMP"),
    });
    expect(clampAsset.clamp.tileset).toMatchObject({ columns: 8, rows: 8 });
    expect(clampAsset.template).toMatchObject({
      oam: "gOamData_AffineNormal_ObjBlend_64x64",
      callback: "AnimBite",
      tileBytes: 0x0800,
    });
  });

  it("regenerates byte-for-byte from pinned pokeemerald source", () => {
    const output = join(mkdtempSync(join(tmpdir(), "pokebench-clamp-assets-")), "clamp.json");
    execFileSync(process.execPath, ["--experimental-strip-types", resolve("tools/compare/extractClampAssets.ts"), "--out", output]);
    expect(readFileSync(output)).toEqual(readFileSync(resolve("src/animation/assets/clamp.json")));
  });
});
