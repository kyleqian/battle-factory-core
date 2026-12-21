// Round replay, the summary screen's other pages (rpa14, docs/parity-mac/round-replay.md "rpa14"). Tier 1, no ROM: the plans are the Python driver's, the engine's screen reading of the move-select mode.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BATTLE_ACTIONS, PARTY_ACTIONS, PARTY_PLANS, isPartyAction, parseBattleActions } from "../tools/integration/actionReplay.ts";
import { ACTION_CURSOR, observeParty } from "../tools/integration/battleActionEngine.ts";
import { PARTY_SELECT_OPEN_INPUT_FRAMES } from "../src/engine/battlePartySelect.ts";
import { advanceSummaryScreen, requestSummaryMoveSelect } from "../src/engine/summaryScreen.ts";

const NEW = ["summary-pages", "summary-move", "summary-mon"] as const;

describe("rpa14 the summary actions' plans", () => {
  it("are party actions after the rpa11 five, at POKEMON (cursor 2)", () => {
    expect([...PARTY_ACTIONS].slice(5)).toEqual([...NEW]);
    for (const a of NEW) {
      expect(isPartyAction(a)).toBe(true);
      expect(BATTLE_ACTIONS).toContain(a);
      expect(ACTION_CURSOR[a]).toBe(2);
    }
    expect(parseBattleActions("0:0:summary-pages,0:2:summary-move,1:0:summary-mon").map((e) => e.action)).toEqual([...NEW]);
  });
  it("are the Python driver's plans (one plan, two players)", () => {
    const py = JSON.parse(execFileSync("python3", ["-c", "import json,sys; sys.path.insert(0,'tools/audio'); import romDecisionDriver as r; print(json.dumps({'actions': r.PARTY_ACTIONS, 'plans': r.PARTY_PLANS, 'cursor': r.ACTION_CURSOR}))"], { encoding: "utf8" })) as {
      actions: string[]; plans: Record<string, string[][]>; cursor: Record<string, number>;
    };
    expect(py.actions).toEqual([...PARTY_ACTIONS]);
    for (const a of NEW) {
      expect(PARTY_PLANS[a].map((s) => [...s]), a).toEqual(py.plans[a]);
      expect(py.cursor[a], a).toBe(ACTION_CURSOR[a]);
    }
  });
  it("open slot 1's SUMMARY and leave by B, B, B; the page keys and the move select sit between", () => {
    for (const a of NEW) {
      const plan = PARTY_PLANS[a].map((s) => s.join(":"));
      expect(plan.slice(0, 4), a).toEqual(["party:@1", "party:A", "sub:DOWN", "sub:A"]);
      expect(plan.slice(-3), a).toEqual(["summary:B", "sub:B", "party:B"]);
    }
    expect(PARTY_PLANS["summary-pages"].slice(4, -3).map((s) => s.join(":"))).toEqual([...Array(4).fill("summary:RIGHT"), ...Array(4).fill("summary:LEFT")]);
    expect(PARTY_PLANS["summary-mon"].slice(4, -3).every((s) => s[0] === "summary")).toBe(true);
  });
  it("summary-move enters the move select only by A on a moves page and every msel key follows a summary / msel step", () => {
    const plan = PARTY_PLANS["summary-move"];
    plan.forEach((s, i) => {
      if (s[0] === "msel") expect(["summary", "msel"]).toContain(plan[i - 1]![0]);
    });
    expect(plan.filter((s) => s[0] === "msel").map((s) => s[1])).toContain("DOWN");
    expect(plan.filter((s) => s[0] === "msel").map((s) => s[1])).toContain("UP");
    const firstMsel = plan.findIndex((s) => s[0] === "msel");
    expect(plan.slice(firstMsel - 3, firstMsel).map((s) => s.join(":"))).toEqual(["summary:RIGHT", "summary:RIGHT", "summary:A"]);
  });
});

describe("rpa14 the engine reads the move select", () => {
  const party = (moveSelect: any, over: any = {}) => {
    const summary: any = { isOpen: true, transition: null, pageTransition: null, monTransition: null, inputLockTicks: 0, page: "battleMoves", selectedSlot: 1, moveSelect, ...over };
    return { outcome: null, summary, openElapsed: PARTY_SELECT_OPEN_INPUT_FRAMES + 5, message: null };
  };
  it("is msel with the selected move index once the open tick is over, other on its first tick, summary again from the tick after the closing B (rpa14b)", () => {
    const sel = (phase: string, elapsed: number, idx: number) => ({ phase, elapsed, selectedMoveIndex: idx, presentedMoveIndex: idx, selectorAnimationClock: 0, pendingPresentedMoveIndex: null, pendingPresentationTicks: 0 });
    // advanceSummaryScreen adds one tick to the state it is given
    expect(observeParty({}, party(sel("open", 1, 2)))).toEqual({ s: "msel", cursor: 2 });
    expect(observeParty({}, party(sel("open", 5, 4)))).toEqual({ s: "msel", cursor: 4 });
    expect(observeParty({}, party(sel("open", 0, 0)))).toEqual({ s: "msel", cursor: 0 });
    // rpa14b: CloseMoveSelectMode hands the task to Task_HandleInput at once (ROM: the next key 2 frames after the B), the slide only draws on
    expect(observeParty({}, party(sel("closing", 0, 1)))).toEqual({ s: "summary", cursor: 2 * 8 + 1 });
    expect(observeParty({}, party(null, { moveCloseSlide: sel("closing", 1, 1) }))).toEqual({ s: "summary", cursor: 2 * 8 + 1 });
  });
  it("is summary again with page * 8 + slot when the move select is gone", () => {
    expect(observeParty({}, party(null))).toEqual({ s: "summary", cursor: 2 * 8 + 1 });
  });
  it("the engine's own move select opens through requestSummaryMoveSelect (the state the observation reads)", () => {
    const st: any = { isOpen: true, transition: null, pageTransition: null, monTransition: null, inputLockTicks: 0, page: "battleMoves", moveSelect: null, openElapsed: 50, monAnimClock: 0 };
    const next = requestSummaryMoveSelect(st);
    expect(next.moveSelect?.phase).toBe("open");
    expect(advanceSummaryScreen(next).moveSelect?.elapsed).toBe(1);
    expect(observeParty({}, { ...party(null), summary: next })).toEqual({ s: "msel", cursor: 0 });
  });
});

describe("rpa14 plumbing", () => {
  it("the shell names the new actions and the observation reads the move cursor", () => {
    expect(readFileSync("tools/audio/romRoundReplay.sh", "utf8")).toContain("summary-pages");
    expect(readFileSync("tools/audio/soundEventProbe.py", "utf8")).toContain("sumMove");
  });
});
