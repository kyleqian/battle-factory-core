// fct1: count the menu visits of a trace by replaying it on an engine build (the fcs15 / fcs16 / fcs17 scratch scripts, made a tool).
//
//   node --experimental-strip-types --no-warnings tools/frame-catcher/visits.mjs TRACE.json [--game GAME_WORKSPACE] [--write] [--log]
//
// Prints one JSON line: battle party menu opens (voluntary / forced), party-submenu opens, SUMMARY opens by origin (draft / swap screen /
// battle party; the battle party's summary lives in the party selector, not in state.summaryScreen), summary move-select entries, move
// position switches (a second selector), the swaps they made / the redraws without a swap, and page / mon changes. --write also writes
// TRACE.visits.json ({cnt, log}); --log adds the per-visit [frame, what] list to the printed line. Replay only, no ROM.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function emptyCounts() {
  return {
    vol: 0, forced: 0, submenu: 0,
    sumOpen: { draft: 0, factorySwap: 0, battleParty: 0 },
    moveSelect: 0, posSwitch: 0, swapsMade: 0, noSwap: 0, pageChanges: 0, monChanges: 0,
  };
}

/** Edge counter over successive engine states: call `observe(state, frame)` once per tick. */
export class VisitCounter {
  cnt = emptyCounts();
  log = [];
  #prev = { kind: null, sub: false, open: false, select: false, posSwitch: false, redraw: null, page: false, mon: false };

  observe(state, frame) {
    const p = this.#prev;
    const orch = state.factoryRoundBattleOrchestrator;
    let kind = null;
    let selector = null;
    if (orch) {
      const cmd = orch.battleCommandPresentation;
      const res = orch.battleResolutionPresentation;
      if (cmd && cmd.lifecycle.phase === "party-handoff" && orch.battlePartySelect) { kind = "vol"; selector = orch.battlePartySelect; }
      else if (res && res.lifecycle.phase === "forced-party-handoff") { selector = orch.battleForcedPartySelect ?? orch.battlePartySelect; if (selector) kind = "forced"; }
      else if (p.kind && (orch.battlePartySelect || orch.battleForcedPartySelect)) { selector = orch.battleForcedPartySelect ?? orch.battlePartySelect; kind = p.kind; }
    }
    if (kind && !p.kind) { this.cnt[kind] += 1; this.log.push([frame, `party-${kind}`]); }
    const sub = !!(selector && selector.submenuOpen);
    if (sub && !p.sub) this.cnt.submenu += 1;

    // the open summary: the draft / swap screen's (state.summaryScreen) or the battle party's (the selector's own)
    const sm = state.summaryScreen?.isOpen ? state.summaryScreen : selector?.summary?.isOpen ? selector.summary : null;
    const open = sm !== null;
    if (open && !p.open) {
      this.cnt.sumOpen[sm.returnTarget] = (this.cnt.sumOpen[sm.returnTarget] ?? 0) + 1;
      this.log.push([frame, `summary:${sm.returnTarget}:${sm.mode}`]);
    }
    const select = !!sm?.moveSelect;
    if (select && !p.select) { this.cnt.moveSelect += 1; this.log.push([frame, "moveSelect"]); }
    const posSwitch = !!sm?.moveSelect?.positionSwitch;
    if (posSwitch && !p.posSwitch) { this.cnt.posSwitch += 1; this.log.push([frame, "posSwitch"]); }
    const redraw = sm?.moveSelect?.swapRedraw ?? null;
    if (redraw && !p.redraw) {
      if (redraw.swapped) this.cnt.swapsMade += 1; else this.cnt.noSwap += 1;
      this.log.push([frame, redraw.swapped ? `redraw:swapped ${redraw.first}<->${redraw.second}` : "redraw:noswap"]);
    }
    const page = !!sm?.pageTransition;
    if (page && !p.page) this.cnt.pageChanges += 1;
    const mon = !!sm?.monTransition;
    if (mon && !p.mon) this.cnt.monChanges += 1;
    this.#prev = { kind, sub, open, select, posSwitch, redraw, page, mon };
  }
}

/** Replay a trace's segments on a fresh FactorySession of `game` (a workspace directory) and count its visits. */
export async function countTraceVisits(trace, game) {
  // Skipped under vitest (as tools/compare/harnessPlayerName.ts): the suite runs with isolate:false, so the name would leak into every
  // later test file (tests/pnm273PlayerName.test.ts failed after frameCatcherFct1). Visit counts do not depend on it (same length).
  if (process.env.VITEST === undefined) globalThis.__POKEBENCH_PLAYER_NAME__ ??= "MEMORY";
  const { FactorySession } = await import(`${game}/src/factorySession.ts`);
  const c = trace.challenge;
  const session = new FactorySession({
    battleScene: c.battleScene, gameplaySeed: c.gameplaySeed, presentationSeed: c.presentationSeed, start: c.start, frontier: c.frontier, challengeRequest: "hold",
    ...(c.level === "open" ? { level: "open" } : {}), ...(c.startStreak ? { startStreak: c.startStreak } : {}),
    ...(c.openLevel !== undefined ? { openLevel: c.openLevel } : {}), ...(c.buttonMode ? { buttonMode: c.buttonMode } : {}),
  });
  const counter = new VisitCounter();
  for (const seg of trace.segments) {
    const held = new Set(seg.buttons);
    for (let i = 0; i < seg.frames; i += 1) {
      session.tick(held);
      counter.observe(session.state, session.frame);
    }
  }
  return { frames: session.frame, cnt: counter.cnt, log: counter.log };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const tracePath = args[0];
  if (!tracePath || tracePath.startsWith("--")) throw new Error("usage: visits.mjs TRACE.json [--game GAME_WORKSPACE] [--write] [--log]");
  const gi = args.indexOf("--game");
  const game = path.resolve(gi < 0 ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..") : args[gi + 1]);
  const trace = JSON.parse(fs.readFileSync(tracePath, "utf8"));
  const { frames, cnt, log } = await countTraceVisits(trace, game);
  if (args.includes("--write")) fs.writeFileSync(tracePath.replace(/\.json$/, ".visits.json"), JSON.stringify({ cnt, log }));
  console.log(JSON.stringify({ trace: path.basename(tracePath, ".json"), frames, ...cnt, ...(args.includes("--log") ? { log } : {}) }));
}
