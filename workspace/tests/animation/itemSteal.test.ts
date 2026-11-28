// ibg1: General_ItemSteal's ITEM_BAG sprite (src/animation/itemSteal.ts) and its Scene ON draw, pinned to the ROM framebuffer of the cvt1 Covet labs
// (tools/compare/traces/ibg1-covet-{player,opponent}-on.json, `npm run compare`: 140 / 140 frames exact over the whole steal window 300:439).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { itemStealAtAge, ITEM_STEAL_LAST_AGE, ITEM_STEAL_PATH_ROWS } from "../../src/animation/itemSteal.ts";

describe("itemStealAtAge (AnimItemSteal / AnimItemSteal_Step3 / AnimItemSteal_Step2)", () => {
  it("flies from the victim's (x, y - 5) to the thief's (x, y + 10) in 60 callbacks, then sits 51 rows and is gone", () => {
    expect(ITEM_STEAL_PATH_ROWS).toBe(60);
    expect(itemStealAtAge(0, "opponent", "player")).toBeNull();
    expect(itemStealAtAge(1, "opponent", "player")).toMatchObject({ x: 176, y: 35, y2: -5 });
    expect(itemStealAtAge(ITEM_STEAL_LAST_AGE, "opponent", "player")).toMatchObject({ x: 74, y: 89, y2: 0 });
    expect(itemStealAtAge(ITEM_STEAL_LAST_AGE + 1, "opponent", "player")).toBeNull();
    expect(itemStealAtAge(1, "player", "opponent")).toMatchObject({ x: 72, y: 75 });
  });

  it("bounces with Sin(data0 + 128, 30 - 8 * wraps) (y2 = 0 on the wrap rows 22 / 44, the SE 125 rows) and rests with y2 = 0 once the path ends", () => {
    expect([22, 44, 60, 61, 100].map((age) => itemStealAtAge(age, "opponent", "player")!.y2)).toEqual([0, 0, 0, 0, 0]);
    expect(itemStealAtAge(11, "opponent", "player")!.y2).toBe(-30);
    expect(itemStealAtAge(33, "opponent", "player")!.y2).toBe(-22);
    expect(itemStealAtAge(55, "opponent", "player")!.y2).toBeLessThan(0);
  });
});

// sha256 (first 16 hex) of the ROM's RGBA frame, lab frame axis (mGBA, battle-scene-on :8012). The bag is first drawn on row 1 (319 / 323), last on row 110 (428 / 432).
const ROM_FRAMES: Readonly<Record<"player" | "opponent", Readonly<Record<number, string>>>> = {
  player: { 318: "86771b63eafefe4a", 319: "4f27649a1021f756", 320: "ee726204594d904c", 330: "f13301cd84fa1520", 345: "f43deff1511ceb86", 360: "d1c4acc82ba34cb9", 375: "3438b689373eb7cb", 389: "f2f9218dd83eed77", 392: "be8968b157e59fff", 428: "be8968b157e59fff", 429: "86771b63eafefe4a" },
  opponent: { 322: "a578f95e897ee978", 323: "9e71a7103b6bf3e3", 324: "08a6308492d48887", 325: "1f71d0cd6053aae6", 326: "d4f2625f935e5bf1", 349: "bb0d17eebe5b3300", 364: "895b8ea51f00bcaf", 393: "20bb347f3089445c", 396: "609fea9be364c38e", 432: "609fea9be364c38e", 433: "a578f95e897ee978" },
};

describe("Scene ON item steal bag, ROM framebuffer (cvt1 Covet labs, ENGINE_RNG_SEED 21)", () => {
  it.each(["player", "opponent"] as const)("%s thief: sampled frames equal the ROM's pixels", async (side) => {
    const appTracePath = "../../tools/compare/appTrace.ts";
    const { renderAppTrace } = (await import(/* @vite-ignore */ appTracePath)) as { renderAppTrace: (trace: unknown) => Promise<Array<{ frame: number; rgba: Uint8Array }>> };
    const trace = JSON.parse(readFileSync(new URL(`../../tools/compare/traces/ibg1-covet-${side}-on.json`, import.meta.url), "utf8")) as { captureFrames: number[] };
    const frames = Object.keys(ROM_FRAMES[side]).map(Number);
    const captures = await renderAppTrace({ ...trace, captureFrames: frames });
    const got = Object.fromEntries(captures.map((c) => [c.frame, createHash("sha256").update(c.rgba).digest("hex").slice(0, 16)]));
    expect(got).toEqual(ROM_FRAMES[side]);
  }, 120_000);
});
