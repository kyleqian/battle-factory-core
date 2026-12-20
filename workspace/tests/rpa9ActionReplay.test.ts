// Round replay, player actions no replay drove (rpa9, docs/parity-mac/round-replay.md "Player actions: the GO ON menu variants, BAG and RUN"). Tier 1, no ROM, no emulator:
// the option parsing, the GO ON variant plans (the Python driver's and the engine's are one plan), the row compare, and that the shell / driver / compare plumbing adds nothing when the options are off.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  BATTLE_ACTIONS, GOON_PLANS, GOON_VARIANTS, battleActionCompare, battleActionFor, battleActionsOf, goonVariantCompare, goonVariantFor, gotoKeys, parseBattleActions, parseGoonVariants, planApplies,
  type ActionPress, type ActionRecord, type GoonVariantRecord, type PressRecord,
} from "../tools/integration/actionReplay.ts";
import { ACTION_CURSOR, observeAction, playBattleAction } from "../tools/integration/battleActionEngine.ts";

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
    expect([...BATTLE_ACTIONS].slice(0, 4).sort()).toEqual(["bag", "run-b", "run-no", "run-yes"]);
  });
});

const ap = (stage: "menu" | "question", key: string, cursorBefore: number, frame: number, toNextInput: number | null, draws: number | null = 0): ActionPress => ({ stage, key, cursorBefore, frame, toNextInput, draws });
const bagRec = (last: number): ActionRecord => ({ turn: 0, action: "bag", end: "return", presses: [ap("menu", "RIGHT", 0, 0, 2), ap("menu", "A", 1, 2, last)] });

describe("rpa9 the battle action compare", () => {
  const entries = parseBattleActions("0:0:bag");
  it("matches equal rows and names the first differing press (the +1 return frame)", () => {
    const same = battleActionCompare(entries, [bagRec(99)], [bagRec(99)], 0) as any;
    expect(same.match).toBe(true);
    expect(same.applied).toBe(1);
    const off = battleActionCompare(entries, [bagRec(99)], [bagRec(100)], 0) as any;
    expect(off.match).toBe(false);
    expect(off.actions[0].firstDiff).toBe(1);
    expect(off.actions[0].rows[1].rom.toNextInput).toBe(99);
    expect(off.actions[0].rows[1].engine.toNextInput).toBe(100);
  });
  it("compares the LCG draws over the action", () => {
    const e = bagRec(99);
    e.presses[1]!.draws = 3;
    expect((battleActionCompare(entries, [bagRec(99)], [e], 0) as any).match).toBe(false);
  });
  it("an action whose turn never came is not applied, and does not fail the round", () => {
    const out = battleActionCompare(entries, [], [], 0) as any;
    expect(out.applied).toBe(0);
    expect(out.match).toBe(true);
    expect(out.actions[0].applied).toBe(false);
  });
  it("a forfeit needs the ROM outcome 9 and both ends; a return needs outcome != 9", () => {
    const yes = (end: "forfeit" | "return"): ActionRecord => ({ turn: 0, action: "run-yes", end, presses: [ap("menu", "A", 3, 0, 53), ap("question", "UP", 1, 53, 2), ap("question", "A", 0, 55, null, null)] });
    const e = parseBattleActions("0:0:run-yes");
    expect((battleActionCompare(e, [yes("forfeit")], [yes("forfeit")], 9) as any).match).toBe(true);
    expect((battleActionCompare(e, [yes("forfeit")], [yes("forfeit")], 0) as any).match).toBe(false);
    expect((battleActionCompare(e, [yes("forfeit")], [yes("return")], 9) as any).match).toBe(false);
    expect((battleActionCompare(e, [yes("forfeit")], [], 9) as any).match).toBe(false);
  });
  it("picks the entries of one battle", () => {
    expect(battleActionsOf(parseBattleActions("0:0:bag,1:2:run-b,0:3:run-no"), 0).map((x) => x.turn)).toEqual([0, 3]);
  });
});

describe("rpa9 the engine side of a battle action", () => {
  const cmd = (phase: string, extra: Record<string, unknown> = {}, elapsed = 0) => ({ lifecycle: { phase, phaseElapsed: elapsed }, actionCursor: 0, forfeitCursor: 1, ...extra });
  it("reads the screen the ROM's controller shows on the next tick", () => {
    expect(observeAction(null).s).toBe("other");
    expect(observeAction(cmd("action-menu", { actionCursor: 2 }))).toEqual({ s: "action", cursor: 2 });
    expect(observeAction(cmd("forfeit-question", {}, 10)).s).toBe("other");
    expect(observeAction(cmd("forfeit-question", { forfeitCursor: 0 }, 52))).toEqual({ s: "yesno", cursor: 0 });
    expect(observeAction(cmd("bag-message")).s).toBe("other");
    // bfx1: the tick that restores the menu takes its key (BAG 99, forfeit closing 7 ticks after the press)
    expect(observeAction(cmd("bag-message", {}, 97)).s).toBe("other");
    expect(observeAction(cmd("bag-message", { actionCursor: 1 }, 98))).toEqual({ s: "action", cursor: 1 });
    expect(observeAction(cmd("forfeit-closing", {}, 5)).s).toBe("other");
    expect(observeAction(cmd("forfeit-closing", { actionCursor: 3 }, 6))).toEqual({ s: "action", cursor: 3 });
  });
  it("targets BAG at 1 and RUN at 3", () => {
    expect({ bag: ACTION_CURSOR.bag, "run-no": ACTION_CURSOR["run-no"], "run-b": ACTION_CURSOR["run-b"], "run-yes": ACTION_CURSOR["run-yes"] }).toEqual({ bag: 1, "run-no": 3, "run-b": 3, "run-yes": 3 });
  });
  it("plays BAG on a scripted screen: RIGHT, A, then waits for the menu with no key during the message", () => {
    const keys: string[][] = [];
    let t = 0;
    let cursor = 0;
    let phase = "action-menu";
    let returnAt = -1;
    const io = {
      step: (b: readonly string[]) => {
        keys.push([...b]);
        if (b[0] === "RIGHT") cursor = 1;
        if (b[0] === "A" && phase === "action-menu") { phase = "bag-message"; returnAt = t + 7; }
        t += 1;
        if (t === returnAt) phase = "action-menu";
      },
      command: () => cmd(phase, { actionCursor: cursor }),
      frame: () => t,
      ended: () => false,
      rng: () => 0,
    };
    const rec = playBattleAction("bag", 0, io);
    expect(rec.end).toBe("return");
    expect(rec.presses.map((p) => p.key)).toEqual(["RIGHT", "A"]);
    expect(rec.presses.map((p) => p.frame)).toEqual([0, 2]);
    expect(rec.presses[1]!.toNextInput).toBe(7);
    expect(keys.filter((k) => k.length > 0).length).toBe(2);
  });
});

describe("bfx1 ROM_REPLAY_ACTION_FIRST_DELAY (opt-in): the first key waits for the delay", () => {
  it("presses RIGHT only `firstDelay` ticks after the menu is first seen, and not at all by default", () => {
    const run = (delay?: number) => {
      const keys: string[][] = [];
      let t = 0;
      let cursor = 0;
      const io = {
        step: (b: readonly string[]) => { keys.push([...b]); if (b[0] === "RIGHT") cursor = 1; t += 1; },
        command: () => ({ lifecycle: { phase: "action-menu", phaseElapsed: 0 }, actionCursor: cursor, forfeitCursor: 1 }),
        frame: () => t,
        ended: () => t > 12,
        rng: () => 0,
      };
      const rec = playBattleAction("bag", 0, io, undefined, delay);
      return { rec, keys };
    };
    expect(run().rec.presses[0]!.frame).toBe(0);
    const d = run(3);
    expect(d.rec.presses[0]).toMatchObject({ key: "RIGHT", frame: 3 });
    expect(d.keys.slice(0, 4).map((k) => k.length)).toEqual([0, 0, 0, 1]);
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
  it("the driver and the compare carry the battle action (and nothing for a run without it)", () => {
    const py = readFileSync("tools/audio/romRoundDriver.py", "utf8");
    expect(py).toContain('"battleAction": opt("--battle-action", "")');
    expect(py).toContain("--battle-action=");
    const probe = readFileSync("tools/audio/soundEventProbe.py", "utf8");
    expect(probe).toContain('**({"actions": driver.action_log} if driver.has_actions else {})');
    const ts = readFileSync("tools/integration/soundCensusRomReplay.ts", "utf8");
    expect(ts).toContain("baEntries.length === 0 ? null : battleActionCompare(");
    expect(ts).toContain("...(r.actions.length === 0 ? {} : { actions: r.actions })");
  });
});
