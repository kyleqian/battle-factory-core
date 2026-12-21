// Round replay, the party-menu player actions (rpa11, docs/parity-mac/round-replay.md "The party menu from the action menu"). Tier 1, no ROM, no emulator:
// the option parsing, the plans (the Python driver's and the engine's are one plan), the compare rows with their `after` tag, the engine's screen reading and a scripted party-b.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  BATTLE_ACTIONS, PARTY_ACTIONS, PARTY_CANCEL_SLOT, PARTY_PLANS, battleActionCompare, isPartyAction, parseBattleActions, type ActionPress, type ActionRecord,
} from "../tools/integration/actionReplay.ts";
import { ACTION_CURSOR, observeParty, playBattleAction } from "../tools/integration/battleActionEngine.ts";
import { PARTY_SELECT_OPEN_INPUT_FRAMES } from "../src/engine/battlePartySelect.ts";

describe("rpa11 --battle-action parsing of the party actions", () => {
  it("names the five party actions after the four of rpa9", () => {
    expect([...PARTY_ACTIONS].slice(0, 5)).toEqual(["party-b", "party-cancel", "party-wander", "party-sub-b", "party-summary"]);
    expect([...BATTLE_ACTIONS].slice(0, 4)).toEqual(["bag", "run-no", "run-b", "run-yes"]);
    for (const a of PARTY_ACTIONS) expect(BATTLE_ACTIONS).toContain(a);
    expect(isPartyAction("party-b")).toBe(true);
    expect(isPartyAction("bag")).toBe(false);
  });
  it("reads N:T:party-action in a comma list with the rpa9 ones", () => {
    const list = parseBattleActions("0:0:party-summary,0:2:party-b,1:1:bag");
    expect(list.map((e) => [e.battle, e.turn, e.action])).toEqual([[0, 0, "party-summary"], [0, 2, "party-b"], [1, 1, "bag"]]);
    for (const bad of ["0:0:party", "0:0:party-x", "0:0:party-b,0:0:party-cancel"]) expect(() => parseBattleActions(bad), bad).toThrow(/battle action/);
  });
  it("every party action starts at POKEMON (cursor 2)", () => {
    for (const a of PARTY_ACTIONS) expect(ACTION_CURSOR[a]).toBe(2);
  });
});

describe("rpa11 the party plans", () => {
  it("are the Python driver's plans (one plan, two players)", () => {
    const py = JSON.parse(execFileSync("python3", ["-c", "import json,sys; sys.path.insert(0,'tools/audio'); import romDecisionDriver as r; print(json.dumps({'actions': r.PARTY_ACTIONS, 'plans': r.PARTY_PLANS, 'cancel': r.PARTY_CANCEL_SLOT, 'cursor': r.ACTION_CURSOR}))"], { encoding: "utf8" })) as {
      actions: string[]; plans: Record<string, string[][]>; cancel: number; cursor: Record<string, number>;
    };
    expect(py.actions).toEqual([...PARTY_ACTIONS]);
    expect(py.cancel).toBe(PARTY_CANCEL_SLOT);
    for (const a of PARTY_ACTIONS) {
      expect(PARTY_PLANS[a].map((s) => [...s]), a).toEqual(py.plans[a]);
      expect(py.cursor[a], a).toBe(ACTION_CURSOR[a]);
    }
  });
  it("end on the party list (B or A on CANCEL) so the action menu comes back by itself", () => {
    for (const a of PARTY_ACTIONS) expect(PARTY_PLANS[a].at(-1)![0], a).toBe("party");
    expect(PARTY_PLANS["party-cancel"]).toEqual([["party", "@cancel"], ["party", "A"]]);
    expect(PARTY_PLANS["party-wander"].map((s) => s[1])).toEqual(["DOWN", "DOWN", "DOWN", "UP", "UP", "B"]);
  });
  it("party-summary goes DOWN to SUMMARY on the row window, then RIGHT, RIGHT, DOWN on the screen and out by B, B, B", () => {
    expect(PARTY_PLANS["party-summary"].map((s) => s.join(":"))).toEqual(["party:@1", "party:A", "sub:DOWN", "sub:A", "summary:RIGHT", "summary:RIGHT", "summary:DOWN", "summary:B", "sub:B", "party:B"]);
  });
});

const ap = (stage: ActionPress["stage"], key: string, cursorBefore: number, frame: number, toNextInput: number | null, after?: string): ActionPress => ({ stage, key, cursorBefore, frame, toNextInput, draws: 0, ...(after === undefined ? {} : { after }) });
const bRec = (open: number, back: number, after = "party:0"): ActionRecord => ({ turn: 0, action: "party-b", end: "return", presses: [ap("menu", "DOWN", 0, 0, 2, "action:2"), ap("menu", "A", 2, 2, open, after), ap("party", "B", 0, 2 + open, back, "action:2")] });

describe("rpa11 the compare rows", () => {
  const entries = parseBattleActions("0:0:party-b");
  it("matches equal records and names the A on POKEMON when the open differs (67 / 63)", () => {
    expect((battleActionCompare(entries, [bRec(67, 78)], [bRec(67, 78)], 0) as any).match).toBe(true);
    const out = battleActionCompare(entries, [bRec(67, 78)], [bRec(63, 79)], 0) as any;
    expect(out.match).toBe(false);
    expect(out.actions[0].firstDiff).toBe(1);
    expect(out.actions[0].rows.map((r: any) => r.match)).toEqual([true, false, false]);
  });
  it("compares the screen and cursor the next input shows (`after`)", () => {
    const out = battleActionCompare(entries, [bRec(67, 78, "party:0")], [bRec(67, 78, "party:1")], 0) as any;
    expect(out.match).toBe(false);
    expect(out.actions[0].firstDiff).toBe(1);
  });
  it("an old record without `after` compares as it did before", () => {
    const old = (n: number): ActionRecord => ({ turn: 0, action: "bag", end: "return", presses: [ap("menu", "RIGHT", 0, 0, 2), ap("menu", "A", 1, 2, n)] });
    expect((battleActionCompare(parseBattleActions("0:0:bag"), [old(99)], [old(99)], 0) as any).match).toBe(true);
  });
  it("a party visit that ends differently is a difference even when the rows match", () => {
    const e = bRec(67, 78);
    e.end = "stuck";
    expect((battleActionCompare(entries, [bRec(67, 78)], [e], 0) as any).match).toBe(false);
  });
});

describe("rpa11 the engine side", () => {
  const party = (over: Record<string, unknown> = {}) => ({ outcome: null, summary: null, openElapsed: PARTY_SELECT_OPEN_INPUT_FRAMES, message: null, submenuOpen: false, cursor: 0, actionCursor: 0, ...over });
  it("reads the party list, CANCEL as slot 7, the row window and the opening as no input", () => {
    expect(observeParty(null, party())).toEqual({ s: "party", cursor: 0 });
    expect(observeParty(null, party({ cursor: 3 }))).toEqual({ s: "party", cursor: 3 });
    expect(observeParty(null, party({ cursor: "cancel" }))).toEqual({ s: "party", cursor: PARTY_CANCEL_SLOT });
    expect(observeParty(null, party({ submenuOpen: true, actionCursor: 1 }))).toEqual({ s: "sub", cursor: 1 });
    expect(observeParty(null, party({ openElapsed: PARTY_SELECT_OPEN_INPUT_FRAMES - 1 })).s).toBe("other");
    expect(observeParty(null, party({ message: "x" })).s).toBe("other");
    expect(observeParty(null, party({ outcome: "done" })).s).toBe("other");
    // pty1 (b): the closing menu reads "action" from the tick that restores the action menu (closeElapsed 77 -> the 78th tick)
    const closing = (closeElapsed: number) => observeParty({ lifecycle: { phase: "party-handoff", phaseElapsed: 0 }, actionCursor: 2 }, party({ outcome: { kind: "cancel" }, closeElapsed }));
    expect(closing(76).s).toBe("other");
    expect(closing(77)).toEqual({ s: "action", cursor: 2 });
  });
  it("without a selector it reads the action menu", () => {
    expect(observeParty({ lifecycle: { phase: "action-menu", phaseElapsed: 0 }, actionCursor: 2 }, null)).toEqual({ s: "action", cursor: 2 });
    expect(observeParty({ lifecycle: { phase: "bag-message", phaseElapsed: 0 }, actionCursor: 2 }, null).s).toBe("other");
  });
  it("plays party-b on a scripted screen: DOWN to POKEMON, A, then B once the list takes input, and waits for the menu", () => {
    const keys: string[][] = [];
    let t = 0;
    let cursor = 0;
    let screen: "action" | "opening" | "party" | "closing" = "action";
    let changeAt = -1;
    const io = {
      step: (b: readonly string[]) => {
        keys.push([...b]);
        const k = b[0];
        if (k === "DOWN" && screen === "action") cursor = 2;
        if (k === "A" && screen === "action") { screen = "opening"; changeAt = t + 30; }
        if (k === "B" && screen === "party") { screen = "closing"; changeAt = t + 20; }
        t += 1;
        if (t === changeAt) screen = screen === "opening" ? "party" : "action";
      },
      command: () => (screen === "action" ? { lifecycle: { phase: "action-menu", phaseElapsed: 0 }, actionCursor: cursor } : { lifecycle: { phase: "party-select", phaseElapsed: 0 }, actionCursor: cursor }),
      party: () => (screen === "party" ? party() : screen === "opening" ? party({ openElapsed: 1 }) : screen === "closing" ? party({ outcome: "cancel" }) : null),
      frame: () => t,
      ended: () => false,
      rng: () => 0,
    };
    const rec = playBattleAction("party-b", 0, io);
    expect(rec.end).toBe("return");
    expect(rec.presses.map((p) => [p.stage, p.key])).toEqual([["menu", "DOWN"], ["menu", "A"], ["party", "B"]]);
    expect(rec.presses.map((p) => p.after)).toEqual(["action:2", "party:0", "action:2"]);
    expect(rec.presses[1]!.toNextInput).toBe(30);
    expect(rec.presses.every((p) => p.draws === 0)).toBe(true);
  });
});

describe("rpa11 plumbing: the options and the existing options' outputs", () => {
  it("the shell documents the party actions and the replay carries the probe and the trace as env options", () => {
    const sh = readFileSync("tools/audio/romRoundReplay.sh", "utf8");
    expect(sh).toContain("party-summary");
    const ts = readFileSync("tools/integration/soundCensusRomReplay.ts", "utf8");
    expect(ts).toContain("ROM_REPLAY_PARTY_OPEN_PROBE");
    const py = readFileSync("tools/audio/romDecisionDriver.py", "utf8");
    expect(py).toContain("ROM_REPLAY_PARTY_TRACE");
  });
  it("the observation carries the party facts only when a party action is decided (a plain run's drive is unchanged)", () => {
    const py = readFileSync("tools/audio/soundEventProbe.py", "utf8");
    expect(py).toContain("driver.has_party");
  });
});
