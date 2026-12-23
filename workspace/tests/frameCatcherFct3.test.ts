// fct3 (docs/fcs1-synthetic-catcher.md): the engine's menu list gets a `summary` entry for a summary visit that opens and closes with no page
// or mon change (fcs18 F1: a draft SUMMARY, F2: a battle party SUMMARY), so the ROM driver has an anchor for it. No emulator.
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const { MenuSampler, menuOf } = await import(`${root}tools/frame-catcher/engineMenus.mjs`);

type Menu = [number, string | null, string | null];
const sum = (extra: object = {}) => ({ isOpen: true, page: "info", selectedSlot: 3, transition: null, pageTransition: null, monTransition: null, inputLockTicks: 0, ...extra });
const closedSum = () => sum({ isOpen: false });
const fading = () => sum({ isOpen: false, transition: { direction: "toSummary", phase: "black", elapsed: 0 } });

const draft = (s: object) => ({ draftScreen: { mode: "menu", menuCursorPos: 0, cursorPos: 0 }, summaryScreen: s });
const party = (summary: object | null) => ({
  factoryRoundBattleOrchestrator: {
    battleCommandPresentation: { lifecycle: { phase: "party-handoff" } },
    battlePartySelect: { cursor: 0, actionCursor: 1, submenuOpen: true, summary },
  },
});

// the sampler of fcs18 and before: one entry per change of menuOf
function oldList(states: object[]): Menu[] {
  const out: Menu[] = []; let last: string | null | undefined;
  states.forEach((st, f) => {
    const m = menuOf(st);
    const mk = m === null ? null : `${m.kind}|${m.sig}`;
    if (f === 0 || mk !== last) { out.push([f, m?.kind ?? null, m?.sig ?? null]); last = mk; }
  });
  return out;
}
function newList(states: object[]): Menu[] {
  const s = new MenuSampler();
  states.forEach((st, f) => s.sample(f, st));
  return s.menus;
}

// the visit the trace's presses make: fade out (2 frames), open under the 4-frame input lock, closed by the press on the first free frame
const visit = (mk: (s: object) => object, before: object, after: object) => [
  before, before, mk(fading()), mk(fading()),
  mk(sum({ inputLockTicks: 4 })), mk(sum({ inputLockTicks: 3 })), mk(sum({ inputLockTicks: 2 })), mk(sum({ inputLockTicks: 1 })),
  mk(closedSum()), after, after,
];

describe("MenuSampler: a summary visit with no page or mon change", () => {
  it("draft SUMMARY: the old list has no summary entry, the new one has it at the open frame", () => {
    const base = draft(closedSum());
    const states = visit(draft, base, base);
    expect(oldList(states).map((m) => m[1])).toEqual(["draft.menu", null, "draft.menu"]);
    expect(newList(states)).toEqual([[0, "draft.menu", "0"], [2, null, null], [4, "summary", "info:3:-"], [8, "draft.menu", "0"]]);
  });
  it("battle party SUMMARY: the new list holds the summary between the two party submenus, with no null entry at the close frame", () => {
    const before = party(null);
    // the party screen drops its summary state when the summary closes (the engine goes straight back to the submenu)
    const states = visit((x: any) => party(x.isOpen || x.transition ? x : null), before, before);
    expect(oldList(states).map((m) => m[1])).toEqual(["battle.partySub", null, "battle.partySub"]);
    expect(newList(states)).toEqual([[0, "battle.partySub", "1"], [2, null, null], [4, "summary", "info:3:-"], [8, "battle.partySub", "1"]]);
  });
  it("a swap screen's SUMMARY (summaryFade) is anchored the same way", () => {
    const swapState = (s: object) => ({ factorySwap: { controller: { phase: "summaryFade", cursor: 0 } }, summaryScreen: s });
    const before = { factorySwap: { controller: { phase: "playerOptions", playerOptionCursor: 0 } }, summaryScreen: closedSum() };
    expect(newList(visit(swapState, before, before)).map((m) => m[1])).toEqual(["swap.menu", null, "summary", null, "swap.menu"]);
  });
  it("a visit that takes input (a sampled summary menu) keeps the entry at the frame it was ready, and gets no extra one", () => {
    const base = draft(closedSum());
    const states = [base, draft(fading()), draft(sum({ inputLockTicks: 4 })), draft(sum({ inputLockTicks: 1 })), draft(sum()), draft(sum()), draft(sum({ pageTransition: { elapsed: 0 } })), draft(sum({ page: "skills" })), draft(closedSum()), base];
    const lists = [oldList(states), newList(states)];
    expect(lists[1]).toEqual(lists[0]);
    expect(lists[0].filter((m) => m[1] === "summary").map((m) => m[0])).toEqual([4, 7]);
  });
  it("a trace that ends inside the unanchored visit keeps it anchored from its open frame on, never twice", () => {
    const base = draft(closedSum());
    const s = new MenuSampler();
    [base, draft(sum({ inputLockTicks: 4 })), draft(sum({ inputLockTicks: 3 }))].forEach((st, f) => s.sample(f, st));
    expect(s.menus.filter((m: Menu) => m[1] === "summary")).toEqual([]);
    s.finish(3);
    expect(s.menus.filter((m: Menu) => m[1] === "summary")).toEqual([[1, "summary", "info:3:-"]]);
  });
});
