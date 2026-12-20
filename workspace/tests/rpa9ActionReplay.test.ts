// Round replay, player actions no replay drove (rpa9, docs/parity-mac/round-replay.md "Player actions: the GO ON menu variants, BAG and RUN"). Tier 1, no ROM, no emulator:
// the option parsing, the GO ON variant plans (the Python driver's and the engine's are one plan), the row compare, and that the shell / driver / compare plumbing adds nothing when the options are off.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  BATTLE_ACTIONS, GOON_PLANS, GOON_VARIANTS, battleActionFor, goonVariantCompare, goonVariantFor, gotoKeys, parseBattleActions, parseGoonVariants, planApplies,
  type GoonVariantRecord, type PressRecord,
} from "../tools/integration/actionReplay.ts";

describe("rpa9 --goon-variant parsing", () => {
  it("is empty when absent", () => {
    for (const none of [undefined, null, ""]) expect(parseGoonVariants(none)).toEqual([]);
  });
  it("reads N:variant and a comma list", () => {
    expect(parseGoonVariants("0:b")).toEqual([{ battle: 0, variant: "b" }]);
    const list = parseGoonVariants("1:wander,4:record-yes,2:rest-no");
    expect(list.map((e) => e.variant)).toEqual(["wander", "record-yes", "rest-no"]);
    expect(goonVariantFor(list, 4)).toBe("record-yes");
    expect(goonVariantFor(list, 3)).toBeNull();
  });
  it("refuses an unknown variant, a battle named twice and junk", () => {
    for (const bad of ["0:go", "0", "x:b", "0:b,0:wander", "0:b,", "-1:b", "0:retire"]) expect(() => parseGoonVariants(bad), bad).toThrow(/goon variant/);
  });
  it("names the five variants of the brief", () => {
    expect([...GOON_VARIANTS].sort()).toEqual(["b", "record-yes", "rest-no", "retire-no", "wander"]);
  });
});

describe("rpa9 the GO ON plans", () => {
  it("are the Python driver's plans (one plan, two players)", () => {
    const py = JSON.parse(execFileSync("python3", ["-c", "import json,sys; sys.path.insert(0,'tools/audio'); import romGoonVariant as g; print(json.dumps(g.PLANS))"], { encoding: "utf8" })) as Record<string, string[][]>;
    const flat = (steps: readonly unknown[]) => steps.map((s) => {
      const x = s as { op: string; stage?: string; key?: string; item?: string };
      return x.op === "key" ? ["key", x.stage, x.key] : x.op === "goto" ? ["goto", x.item] : ["continue"];
    });
    for (const v of GOON_VARIANTS) expect(flat(GOON_PLANS[v]), v).toEqual(py[v]);
  });
  it("walk the cursor without wrapping and end on GO ON", () => {
    expect(gotoKeys(0, 3)).toEqual(["DOWN", "DOWN", "DOWN"]);
    expect(gotoKeys(3, 0)).toEqual(["UP", "UP", "UP"]);
    expect(gotoKeys(2, 2)).toEqual([]);
    for (const v of GOON_VARIANTS) expect(GOON_PLANS[v].at(-1)).toEqual({ op: "continue" });
  });
  it("record-yes needs the record enabled; the others do not", () => {
    expect(planApplies("record-yes", true)).toBe(false);
    expect(planApplies("record-yes", false)).toBe(true);
    for (const v of GOON_VARIANTS.filter((x) => x !== "record-yes")) expect(planApplies(v, true)).toBe(true);
  });
});

const press = (over: Partial<PressRecord> = {}): PressRecord => ({ stage: "menu", key: "A", frame: 0, cursorBefore: 0, taken: true, toNextInput: 63, draws: 63, ...over });
const rec = (presses: PressRecord[], over: Partial<GoonVariantRecord> = {}): GoonVariantRecord => ({ variant: "b", applies: true, done: true, recordDisabled: false, presses, ...over });

describe("rpa9 the GO ON variant compare", () => {
  it("matches equal logs and names the first differing press", () => {
    const a = rec([press(), press({ stage: "question", key: "B", frame: 63, toNextInput: 44, draws: 44 })]);
    expect(goonVariantCompare(a, structuredClone(a)).match).toBe(true);
    const b = structuredClone(a);
    b.presses[1]!.toNextInput = 45;
    const row = goonVariantCompare(a, b);
    expect(row.match).toBe(false);
    expect(row.firstDiff).toBe(1);
  });
  it("reports a press, a taken flag, a frame and a draw count apart", () => {
    const a = rec([press()]);
    for (const over of [{ key: "B" }, { taken: false }, { frame: 1 }, { draws: 62 }, { cursorBefore: 1 }] as Partial<PressRecord>[]) {
      expect(goonVariantCompare(a, rec([press(over)])).match, JSON.stringify(over)).toBe(false);
    }
  });
  it("counts a missing engine press and an engine that stopped as a difference", () => {
    const a = rec([press(), press({ key: "B" })]);
    expect(goonVariantCompare(a, rec([press()])).match).toBe(false);
    expect(goonVariantCompare(a, { ...rec([press(), press({ key: "B" })]), done: false, stopped: "x" }).match).toBe(false);
    expect(goonVariantCompare(a, null).match).toBe(false);
  });
  it("applies:false (no GO ON menu, record disabled) matches and says why", () => {
    expect(goonVariantCompare(null, null)).toMatchObject({ applies: false, match: true });
    expect(goonVariantCompare(rec([], { applies: false, recordDisabled: true, variant: "record-yes" }), null)).toMatchObject({ applies: false, match: true });
  });
});

describe("rpa9 --battle-action parsing", () => {
  it("is empty when absent", () => {
    for (const none of [undefined, null, ""]) expect(parseBattleActions(none)).toEqual([]);
  });
  it("reads N:T:action and a comma list, several turns of one battle", () => {
    const list = parseBattleActions("0:1:bag,0:3:run-no,2:0:run-yes");
    expect(list).toHaveLength(3);
    expect(battleActionFor(list, 0, 3)).toBe("run-no");
    expect(battleActionFor(list, 0, 2)).toBeNull();
    expect(battleActionFor(list, 2, 0)).toBe("run-yes");
  });
  it("refuses an unknown action, a turn named twice and junk", () => {
    for (const bad of ["0:0:flee", "0:bag", "0:0:bag,0:0:run-no", "x:0:bag", "0:0:bag,", "0:-1:bag"]) expect(() => parseBattleActions(bad), bad).toThrow(/battle action/);
    expect([...BATTLE_ACTIONS].sort()).toEqual(["bag", "run-b", "run-no", "run-yes"]);
  });
});

describe("rpa9 plumbing: nothing changes when the options are off", () => {
  const sh = readFileSync("tools/audio/romRoundReplay.sh", "utf8");
  it("the shell adds the options only when set (ID suffix, driver and compare arguments)", () => {
    expect(sh).toContain('[ -n "${REPLAY_GOON_VARIANT:-}" ] && ID="$ID-gv${REPLAY_GOON_VARIANT//[:,]/-}"');
    expect(sh).toContain('[ -n "${REPLAY_BATTLE_ACTION:-}" ] && ID="$ID-ba${REPLAY_BATTLE_ACTION//[:,]/-}"');
    expect(sh).toContain('${REPLAY_GOON_VARIANT:+--goon-variant "$REPLAY_GOON_VARIANT"}');
    expect(sh).toContain('${REPLAY_GOON_VARIANT:+--goon-variant="$REPLAY_GOON_VARIANT"}');
    expect(sh).toContain('${REPLAY_BATTLE_ACTION:+--battle-action "$REPLAY_BATTLE_ACTION"}');
    expect(sh).toContain('${REPLAY_BATTLE_ACTION:+--battle-action="$REPLAY_BATTLE_ACTION"}');
  });
  it("the driver hands the variant to drive_between only for the named battle and keeps the old call otherwise", () => {
    const py = readFileSync("tools/audio/romRoundDriver.py", "utf8");
    expect(py).toContain("goon_variant = romGoonVariant.GoonVariant(args[\"goonVariant\"][n], lcg_distance) if n in args[\"goonVariant\"] and goon_item is None else None");
    expect(py).toContain("if goon_variant is not None and not goon_variant.done and new_round is False:");
  });
  it("the compare adds the rows only for the named battle", () => {
    const ts = readFileSync("tools/integration/soundCensusRomReplay.ts", "utf8");
    expect(ts).toContain("const gvOption = goonVariantFor(goonVariantEntries, n);");
    expect(ts).toContain("...(goonVariantRow === null ? {} : { goonVariant: goonVariantRow })");
  });
});
