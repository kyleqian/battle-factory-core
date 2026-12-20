// rpa7: the new swap-variant spellings and the hold window (the run of presses on the variant's own list, at most `hold` long). Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { compareVariant, heldKey, holdPeriod, holdRecord, parseSwapVariant, planFor, type Row } from "../tools/integration/swapVariantReplay.ts";

const row = (t: number, kind: Row[1], cursor: number, buttons: string[] = [], draws = t): Row => [t, kind, 1, cursor, 0, 0, kind === "picker-enemy" ? 1 : 0, draws, buttons];

describe("rpa7 swap variant parsing", () => {
  it("parses the trainer's-list, LEFT/RIGHT, CANCEL and back spellings and the held key", () => {
    expect(parseSwapVariant("1:enemy-updown")).toMatchObject({ battle: 1, variant: "enemy-updown", hold: 0 });
    expect(heldKey(parseSwapVariant("1:enemy-updown:hold:60"))).toBe("DOWN");
    expect(heldKey(parseSwapVariant("2:leftright:hold:50"))).toBe("RIGHT");
    expect(parseSwapVariant("1:enemy-updown:hold:100:2:up")).toMatchObject({ hold: 100, delay: 2, key: "UP" });
    expect(parseSwapVariant("2:leftright:hold:50:0:left")).toMatchObject({ key: "LEFT" });
    for (const v of ["cancel", "enemy-cancel", "enemy-back"]) expect(parseSwapVariant(`3:${v}`).variant).toBe(v);
    expect(() => parseSwapVariant("3:cancel:hold:30")).toThrow();
  });
  it("plans the presses: CANCEL is DOWN, A, NO; the trainer's CANCEL one further; the back is A on PKMN FOR SWAP", () => {
    expect(planFor("cancel").map((s) => s.button)).toEqual(["DOWN", "A", "DOWN", "A"]);
    expect(planFor("enemy-cancel").map((s) => s.from)).toEqual(["picker-enemy", "picker-enemy", "picker-enemy", "yesno-quit", "yesno-quit"]);
    expect(planFor("enemy-back").map((s) => s.button)).toEqual(["DOWN", "A"]);
    expect(holdPeriod(parseSwapVariant("0:leftright:hold:60"))).toBe(4);
    expect(holdPeriod(parseSwapVariant("0:updown:hold:60"))).toBe(2);
  });
  it("reads the hold off the variant's own list and no further than its length", () => {
    const rows: Row[] = [row(0, "picker-own", 0), row(5, "picker-own", 0, ["RIGHT"]), row(6, "picker-own", 1, []), row(60, "picker-enemy", 0, ["DOWN"]), row(61, "picker-enemy", 3, ["DOWN"]), row(62, "picker-enemy", 3, ["DOWN"]), row(63, "picker-enemy", 3, ["DOWN"]), row(64, "picker-enemy", 3, ["DOWN"]), row(65, "picker-enemy", 4, [])];
    expect(holdRecord(rows)).toMatchObject({ pressed: 1 });
    expect(holdRecord(rows, { list: "picker-enemy", hold: 4 })).toMatchObject({ pressed: 4, changes: [1] });
    expect(holdRecord(rows, { list: "picker-enemy", hold: 3 })).toMatchObject({ pressed: 3 });
    const spec = parseSwapVariant("0:enemy-updown:hold:4");
    expect(compareVariant(spec, rows, rows).match).toBe(true);
  });
});
