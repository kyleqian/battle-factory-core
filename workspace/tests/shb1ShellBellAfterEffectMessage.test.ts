// shb1 (docs/aud251-s11-scoreboard-refresh.md "shb1"): the Shell Bell chain (SE 152 x3, 228, 102) after a recoil / drain effect message starts on the ROM's rows.
// ROM labs tools/battle-lab/t2k16-{recoil,drain}-on.json (damage-matched engine seeds 101 / 26; the ROM frames below are the lab probe's SE rows); the same chain after a
// hit-effectiveness message (t13a) is HELD_ITEM_AFTER_MESSAGE_LEAD_DELTA_ON; this one is the script's own T rows after the wait (HELD_ITEM_AFTER_EFFECT_MESSAGE_LEAD_ROWS).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { HELD_ITEM_AFTER_EFFECT_MESSAGE_LEAD_ROWS, HELD_ITEM_AFTER_MIRROR_COAT_LEAD_ROWS } from "../src/engine/battleResolutionPresentation.ts";

function seRows(lab: string, seed: number, scene: "on" | "off"): number[][] {
  const out = join(mkdtempSync(join(tmpdir(), "shb1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], {
    env: { ...process.env, ENGINE_RNG_SEED: String(seed) }, stdio: "pipe",
  });
  return JSON.parse(readFileSync(out, "utf8")).se as number[][];
}

describe("shb1: Shell Bell chain after an effect message", () => {
  it("pins the lead constant", () => {
    expect(HELD_ITEM_AFTER_EFFECT_MESSAGE_LEAD_ROWS).toBe(1);
    expect(HELD_ITEM_AFTER_MIRROR_COAT_LEAD_ROWS).toBe(1);
  });

  it("Scene ON recoil (t2k16-recoil-on, turn 1 and 3): SE 152 x3 / 228 / 102 on the ROM rows 509 / 541 / 573 / 605 / 677 and 2704 / 2736 / 2768 / 2800 / 2872", () => {
    const se = seRows("t2k16-recoil-on", 101, "on");
    const chain = (from: number) => se.filter((row) => row[0]! >= from && row[0]! < from + 200 && [152, 228, 102].includes(row[1]!)).map((row) => row[0]);
    expect(chain(500)).toEqual([509, 541, 573, 605, 677]);
    expect(chain(2700)).toEqual([2704, 2736, 2768, 2800, 2872]);
  });

  it("Scene ON drain (t2k16-drain-on): SE 152 x3 / 228 / 102 on the ROM rows 978 / 1010 / 1042/ 1074 after Giga Drain's message", () => {
    const chain = seRows("t2k16-drain-on", 26, "on").filter((row) => row[0]! >= 970 && [152, 228, 102].includes(row[1]!)).map((row) => row[0]);
    expect(chain.slice(0, 4)).toEqual([978, 1010, 1042, 1074]);
  });

  it("Scene ON Mirror Coat (t2k16-mirror-on, seed 6): the chain sits on the ROM rows 510 / 542 / 574 / 606 / 678 (ROM lab: HitFromAtkAnimation+0x5 opens 6 rows after the engine's hp command)", () => {
    const chain = seRows("t2k16-mirror-on", 6, "on").filter((row) => row[0]! >= 500 && row[0]! < 700 && [152, 228, 102].includes(row[1]!)).map((row) => row[0]);
    expect(chain).toEqual([510, 542, 574, 606, 678]);
  });
});
