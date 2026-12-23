// fct1 (docs/fcs1-synthetic-catcher.md): makeTrace's opt-in --summary-visits (swap / battle party SUMMARY, move position switch) and the
// supported visit counter tools/frame-catcher/visits.mjs. No emulator.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const { VisitCounter, countTraceVisits } = await import(`${root}tools/frame-catcher/visits.mjs`);

const make = (out: string, ...extra: string[]) => spawnSync(
  "node",
  ["--experimental-strip-types", "--no-warnings", `${root}tools/frame-catcher/makeTrace.mjs`, out, "--scene", "off", ...extra],
  { cwd: root, encoding: "utf8" },
);

const summary = (returnTarget: string, extra: object = {}) => ({ isOpen: true, returnTarget, mode: "SUMMARY_MODE_NORMAL", moveSelect: null, pageTransition: null, monTransition: null, ...extra });
const orch = (selector: object, phase = "party-handoff") => ({
  battleCommandPresentation: { lifecycle: { phase } }, battleResolutionPresentation: null, battlePartySelect: selector, battleForcedPartySelect: null,
});

describe("VisitCounter", () => {
  it("counts party opens, the submenu, and a battle party summary that lives in the selector", () => {
    const c = new VisitCounter();
    c.observe({ summaryScreen: { isOpen: false }, factoryRoundBattleOrchestrator: orch({ submenuOpen: false, summary: null }) }, 1);
    c.observe({ summaryScreen: { isOpen: false }, factoryRoundBattleOrchestrator: orch({ submenuOpen: true, summary: null }) }, 2);
    c.observe({ summaryScreen: { isOpen: false }, factoryRoundBattleOrchestrator: orch({ submenuOpen: false, summary: summary("battleParty", { mode: "SUMMARY_MODE_LOCK_MOVES" }) }) }, 3);
    c.observe({ summaryScreen: { isOpen: false }, factoryRoundBattleOrchestrator: orch({ submenuOpen: false, summary: summary("battleParty", { mode: "SUMMARY_MODE_LOCK_MOVES", moveSelect: { phase: "open" } }) }) }, 4);
    expect(c.cnt).toMatchObject({ vol: 1, forced: 0, submenu: 1, moveSelect: 1, posSwitch: 0, sumOpen: { draft: 0, factorySwap: 0, battleParty: 1 } });
  });
  it("counts forced opens, the swap summary's position switch, a swap made and a redraw without one", () => {
    const c = new VisitCounter();
    const forced = { battleCommandPresentation: null, battleResolutionPresentation: { lifecycle: { phase: "forced-party-handoff" } }, battlePartySelect: null, battleForcedPartySelect: { submenuOpen: false, summary: null } };
    c.observe({ summaryScreen: { isOpen: false }, factoryRoundBattleOrchestrator: forced }, 1);
    const at = (moveSelect: object | null, extra: object = {}) => ({ summaryScreen: summary("factorySwap", { moveSelect, ...extra }), factoryRoundBattleOrchestrator: null });
    c.observe(at(null), 10);
    c.observe(at({ phase: "open" }), 11);
    c.observe(at({ phase: "open", positionSwitch: { secondMoveIndex: 0 } }), 12);
    c.observe(at({ phase: "open", swapRedraw: { swapped: true, first: 0, second: 2 } }), 13);
    c.observe(at({ phase: "open", positionSwitch: { secondMoveIndex: 1 } }), 14);
    c.observe(at({ phase: "open", swapRedraw: { swapped: false, first: 1, second: 1 } }), 15);
    c.observe(at(null, { pageTransition: {} }), 16);
    c.observe(at(null, { monTransition: {} }), 17);
    expect(c.cnt).toMatchObject({ vol: 0, forced: 1, moveSelect: 1, posSwitch: 2, swapsMade: 1, noSwap: 1, pageChanges: 1, monChanges: 1, sumOpen: { factorySwap: 1 } });
    expect(c.log.map((e: [number, string]) => e[1])).toContain("redraw:swapped 0<->2");
  });
});

describe("makeTrace --summary-visits", () => {
  it("rejects a probability outside 0..1", () => {
    const r = make(join(mkdtempSync(join(tmpdir(), "fct1-")), "bad.json"), "--summary-visits", "2");
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain("bad --summary-visits");
  });
  it("is off by default: P = 0 draws nothing that moves the game (same segments as no option), and the option is recorded only when given", () => {
    const dir = mkdtempSync(join(tmpdir(), "fct1-"));
    expect(make(join(dir, "a.json"), "--seed", "5", "--policy", "full", "--battles", "1").status).toBe(0);
    expect(make(join(dir, "b.json"), "--seed", "5", "--policy", "full", "--battles", "1", "--summary-visits", "0,0").status).toBe(0);
    const a = JSON.parse(readFileSync(join(dir, "a.json"), "utf8"));
    const b = JSON.parse(readFileSync(join(dir, "b.json"), "utf8"));
    expect(b.segments).toEqual(a.segments);
    expect(a.maker.summaryVisits).toBeUndefined();
    expect(b.maker.summaryVisits).toEqual({ p: 0, q: 0 });
    expect(readFileSync(join(dir, "a.lines.txt"), "utf8")).toBe(readFileSync(join(dir, "b.lines.txt"), "utf8"));
  }, 120_000);
  it("with P = Q = 1 a winning-swap trace opens the swap and battle party SUMMARY and switches move positions, and the replay counts them", async () => {
    const dir = mkdtempSync(join(tmpdir(), "fct1-"));
    const out = join(dir, "v.json");
    const r = make(out, "--seed", "29735", "--policy", "winning-swap", "--start-streak", "14", "--battles", "3", "--summary-visits", "1,1");
    expect(r.status).toBe(0);
    const trace = JSON.parse(readFileSync(out, "utf8"));
    expect(trace.maker.summaryVisits).toEqual({ p: 1, q: 1 });
    const { cnt } = await countTraceVisits(trace, root.replace(/\/$/, ""));
    expect(cnt.sumOpen.factorySwap).toBeGreaterThanOrEqual(1);
    expect(cnt.sumOpen.battleParty).toBeGreaterThanOrEqual(1);
    expect(cnt.posSwitch).toBeGreaterThanOrEqual(1);
    expect(cnt.swapsMade + cnt.noSwap).toBe(cnt.posSwitch);
  }, 240_000);
});
