// Round replay, the forced-replacement menu actions (rpa14, docs/parity-mac/round-replay.md "rpa14"). Tier 1, no ROM: the plans are the Python driver's, the engine's reading of the forced selector,
// the compare's rules for the two actions.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BATTLE_ACTIONS, FORCED_ACTIONS, FORCED_PLANS, PARTY_CANCEL_SLOT, battleActionCompare, isForcedAction, isPartyAction, parseBattleActions, type ActionPress, type ActionRecord } from "../tools/integration/actionReplay.ts";
import { ACTION_CURSOR, observeForced } from "../tools/integration/battleActionEngine.ts";

describe("rpa14 the forced-menu actions' plans", () => {
  it("are the last two battle actions, at POKEMON (cursor 2), and no party action", () => {
    expect([...FORCED_ACTIONS]).toEqual(["forced-summary", "forced-b"]);
    expect([...BATTLE_ACTIONS].slice(-2)).toEqual([...FORCED_ACTIONS]);
    for (const a of FORCED_ACTIONS) {
      expect(isForcedAction(a)).toBe(true);
      expect(isPartyAction(a)).toBe(false);
      expect(ACTION_CURSOR[a]).toBe(2);
    }
    expect(parseBattleActions("0:1:forced-summary,1:0:forced-b").map((e) => e.action)).toEqual([...FORCED_ACTIONS]);
  });
  it("are the Python driver's plans", () => {
    const py = JSON.parse(execFileSync("python3", ["-c", "import json,sys; sys.path.insert(0,'tools/audio'); import romDecisionDriver as r; print(json.dumps({'actions': r.FORCED_ACTIONS, 'plans': r.FORCED_PLANS, 'cursor': r.ACTION_CURSOR, 'all': r.BATTLE_ACTIONS}))"], { encoding: "utf8" })) as {
      actions: string[]; plans: Record<string, string[][]>; cursor: Record<string, number>; all: string[];
    };
    expect(py.actions).toEqual([...FORCED_ACTIONS]);
    expect(py.all).toEqual([...BATTLE_ACTIONS]);
    for (const a of FORCED_ACTIONS) {
      expect(FORCED_PLANS[a].map((s) => [...s]), a).toEqual(py.plans[a]);
      expect(py.cursor[a], a).toBe(ACTION_CURSOR[a]);
    }
  });
  it("forced-b presses B and A on CANCEL (the refusals) before it leaves; forced-summary opens slot 1's SUMMARY and backs out by B, B, B", () => {
    expect(FORCED_PLANS["forced-b"].map((s) => s.join(":"))).toEqual(["party:B", "party:@cancel", "party:A", "party:@1", "party:B"]);
    const plan = FORCED_PLANS["forced-summary"].map((s) => s.join(":"));
    expect(plan.slice(0, 4)).toEqual(["party:@1", "party:A", "sub:DOWN", "sub:A"]);
    expect(plan.slice(-3)).toEqual(["summary:B", "sub:B", "party:B"]);
  });
  it("the ROM driver and the engine harness arm the plan at the action menu and play it at the forced menu", () => {
    const py = readFileSync("tools/audio/romDecisionDriver.py", "utf8");
    expect(py).toContain("self.forced_armed = {");
    expect(py).toContain('self.forced_act is not None and state == "party-other"');
    const ts = readFileSync("tools/integration/soundCensusRomReplay.ts", "utf8");
    expect(ts).toContain("isForcedAction(");
    expect(ts).toContain("playPartyAction(arm.action");
  });
});

describe("rpa14 the engine reads the forced selector", () => {
  it("is other without a selector or while the SEND OUT confirm runs, party with CANCEL as its slot, sub with the window's row", () => {
    expect(observeForced(null)).toEqual({ s: "other", cursor: 0 });
    expect(observeForced({ sendOutElapsed: 3, summary: null, message: null, submenuOpen: false, cursor: 0 })).toEqual({ s: "other", cursor: 0 });
    expect(observeForced({ sendOutElapsed: null, summary: null, message: null, submenuOpen: false, cursor: 2 })).toEqual({ s: "party", cursor: 2 });
    expect(observeForced({ sendOutElapsed: null, summary: null, message: null, submenuOpen: false, cursor: "cancel" })).toEqual({ s: "party", cursor: PARTY_CANCEL_SLOT });
    expect(observeForced({ sendOutElapsed: null, summary: null, message: null, submenuOpen: true, actionCursor: 1, cursor: 1 })).toEqual({ s: "sub", cursor: 1 });
    expect(observeForced({ sendOutElapsed: null, summary: null, message: { text: "x" }, submenuOpen: false, cursor: 1 })).toEqual({ s: "other", cursor: 0 });
    expect(observeForced({ sendOutElapsed: null, summary: null, summaryReturnLock: 2, message: null, submenuOpen: false, cursor: 1 })).toEqual({ s: "other", cursor: 0 });
  });
});

describe("rpa14 the forced-menu compare", () => {
  const press = (stage: ActionPress["stage"], key: string, cursorBefore: number, frame: number, toNextInput: number, after: string): ActionPress => ({ stage, key, cursorBefore, frame, toNextInput, draws: 0, after });
  const rec = (presses: ActionPress[], action: ActionRecord["action"] = "forced-summary"): ActionRecord => ({ turn: 0, action, presses, end: "party" });
  const entries = (action: string) => parseBattleActions(`0:0:${action}`);
  // 2179992 turn 0 (f3 Scene OFF, f4 Scene ON)
  const engineRows = [
    press("party", "DOWN", 0, 0, 2, "party:1"), press("party", "A", 1, 2, 2, "sub:0"), press("sub", "DOWN", 0, 4, 2, "sub:1"), press("sub", "A", 1, 6, 63, "summary:1"),
    press("summary", "RIGHT", 1, 69, 10, "summary:9"), press("summary", "B", 9, 79, 69, "sub:0"), press("sub", "B", 0, 148, 2, "party:1"), press("party", "B", 1, 150, 2, "party:1"),
  ];
  const lagRom = [
    engineRows[0]!, { ...engineRows[1]!, toNextInput: 3 }, { ...engineRows[2]!, frame: 5 }, { ...engineRows[3]!, frame: 7 },
    { ...engineRows[4]!, frame: 70 }, { ...engineRows[5]!, frame: 80 }, { ...engineRows[6]!, frame: 149, toNextInput: 3 }, { ...engineRows[7]!, frame: 152 },
  ];
  it("neither side opened a forced menu: not applied, nothing to compare", () => {
    const c = battleActionCompare(entries("forced-b"), [], [], null) as any;
    expect(c.actions[0].match).toBe(true);
    const d = battleActionCompare(entries("forced-b"), [rec([], "forced-b")], [rec([], "forced-b")], null) as any;
    expect(d.actions[0]).toMatchObject({ applied: false, match: true, matchExceptKnown: true });
  });
  it("one side without rows is a difference", () => {
    const c = battleActionCompare(entries("forced-summary"), [rec([])], [rec(engineRows)], null) as any;
    expect(c.actions[0].match).toBe(false);
    expect(c.actions[0].matchExceptKnown).toBe(false);
  });
  it("forced-summary's window lag rows (ROM 3 against 2 after the SUMMARY window opens and closes) are the party-window class, and only those", () => {
    const c = battleActionCompare(entries("forced-summary"), [rec(lagRom)], [rec(engineRows)], null) as any;
    expect(c.actions[0].match).toBe(false);
    expect(c.actions[0].matchExceptKnown).toBe(true);
    expect(c.actions[0].known).toBe("rom-cpu-lag-frame-party-window");
    const off = lagRom.map((p, i) => (i === 4 ? { ...p, toNextInput: 11 } : p));
    expect((battleActionCompare(entries("forced-summary"), [rec(off)], [rec(engineRows)], null) as any).actions[0].matchExceptKnown).toBe(false);
  });
  it("forced-summary's summary exit at 68 (ROM) against 69 (engine) is the party-gate class", () => {
    const gateRom = lagRom.map((p, i) => (i === 5 ? { ...p, toNextInput: 68 } : i >= 6 ? { ...p, frame: p.frame - 1 } : p));
    const c = battleActionCompare(entries("forced-summary"), [rec(gateRom)], [rec(engineRows)], null) as any;
    expect(c.actions[0].matchExceptKnown).toBe(true);
    expect(c.actions[0].known).toBe("rom-cpu-phase-party-gate");
  });
  it("forced-summary's A on SUMMARY reaching the first summary input at 62 (ROM) against 63 (engine) is the party-gate class, beside the lag rows (2180103 turn 0, sweep: 61 refused, 62 taken)", () => {
    const rom = [
      engineRows[0]!, { ...engineRows[1]!, toNextInput: 3 }, { ...engineRows[2]!, frame: 5 }, { ...engineRows[3]!, frame: 7, toNextInput: 62 },
      engineRows[4]!, { ...engineRows[5]!, toNextInput: 68 }, { ...engineRows[6]!, frame: 147, toNextInput: 3 }, engineRows[7]!,
    ];
    const c = battleActionCompare(entries("forced-summary"), [rec(rom)], [rec(engineRows)], null) as any;
    expect(c.actions[0].match).toBe(false);
    expect(c.actions[0].matchExceptKnown).toBe(true);
    expect(c.actions[0].known).toBe("rom-cpu-phase-party-gate");
    const sixtyOne = rom.map((p, i) => (i === 3 ? { ...p, toNextInput: 61 } : p));
    expect((battleActionCompare(entries("forced-summary"), [rec(sixtyOne)], [rec(engineRows)], null) as any).actions[0].matchExceptKnown).toBe(false);
    const wrongKey = rom.map((p, i) => (i === 3 ? { ...p, key: "DOWN" } : p));
    expect((battleActionCompare(entries("forced-summary"), [rec(wrongKey)], [rec(engineRows)], null) as any).actions[0].matchExceptKnown).toBe(false);
  });
  it("forced-b has no known class: any frame difference stays a difference", () => {
    const rows = [press("party", "B", 0, 0, 2, "party:0"), press("party", "DOWN", 0, 2, 2, "party:1")];
    const c = battleActionCompare(entries("forced-b"), [rec(rows.map((p, i) => (i ? { ...p, frame: 3 } : p)), "forced-b")], [rec(rows, "forced-b")], null) as any;
    expect(c.actions[0].match).toBe(false);
    expect(c.actions[0].matchExceptKnown).toBe(false);
  });
});
