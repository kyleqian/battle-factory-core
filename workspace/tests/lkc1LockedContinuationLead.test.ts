// lkc1 (docs/aud251-s11-scoreboard-refresh.md "lkc1"): a FOE's locked multi-turn move on a continuation turn that is the turn's first action starts its used print
// 6 + instructionExecution (2 / 3) + 1 rows after the player's confirm press in the ROM (labs lkc1-iceball-d / lkc1-rollout-d / lkc1-outrage-d, Scene ON: Ice Ball / Rollout u = 2, Outrage u = 3 -> 9 / 10 lead
// frames; the print / SE rows land on the ROM's, lab compare 0..+1). Scene OFF has no lead. Census seeds: 103 Ice Ball, 156 and 157 Rollout, 45 Petal Dance.
import { censusDeal } from "../tools/integration/censusRound.ts";
import { describe, expect, it } from "vitest";
import {
  advanceFactoryRoundBattleCommand,
  advanceFactoryRoundBattleResolution,
  advanceFactoryRoundBattleStartIntro,
  beginFactoryRoundBattleStartIntro,
  createFactoryRoundBattleOrchestrator,
} from "../src/engine/factoryRoundBattleOrchestrator";
import { liveMoveRandom2PlanContextAt } from "../src/engine/battleResolutionPresentationRender";
import { createPresentationRngSession } from "../src/engine/presentationRngHost";
import { tickLiveMovePresentationRngSession } from "../src/engine/liveMovePresentationRng";
import { PARTY_LIST_INPUT_ELAPSED } from "../src/engine/partySelect";
import type { GbaButton } from "../src/input";
import { NO_MOVES_MESSAGE_HOLD_AT } from "../src/engine/battleCommandPresentation";
const FRAME_BUDGET = 200000;

type Seg = { events: any[]; commands: any[]; rules: string };
const cache = new Map<string, Seg[]>();
/** One ordinary census battle (liveShareCensus.ts playBattle: battle i = seed i, streak i * 11 % 49): its segments in order. */
function battleSegments(seed: number, scene: "on" | "off"): Seg[] {
  const key = `${seed}-${scene}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const out: Seg[] = [];
  let state = beginFactoryRoundBattleStartIntro(createFactoryRoundBattleOrchestrator({
    id: `live-share-census-${seed}-${(seed * 11) % 49}`, battleScene: scene,
    factoryWinStreak: (seed * 11) % 49, playerTrainerId: 416049562,
    battleTowerLevel50WinStreak: 0, facilityState: { rentsCount: 0 },
    ...censusDeal({ seed, factoryWinStreak: (seed * 11) % 49 }),
  }));
  let rng = createPresentationRngSession();
  let frame = 0, ended = false;
  const seen = new Set<unknown>();
  const slotUses = [0, 0, 0, 0];
  const owned = () => Boolean(state.battleStartIntro || state.battleResolutionPresentation || state.battleCommandPresentation);
  const step = (buttons: readonly GbaButton[] = []) => {
    if (++frame > FRAME_BUDGET) throw new Error("frame budget");
    if (state.battleStartIntro) state = advanceFactoryRoundBattleStartIntro(state, new Set(buttons));
    else if (state.battleResolutionPresentation) state = advanceFactoryRoundBattleResolution(state, new Set(buttons));
    else if (state.battleCommandPresentation) state = advanceFactoryRoundBattleCommand(state, new Set(buttons));
    rng = tickLiveMovePresentationRngSession(rng, state, liveMoveRandom2PlanContextAt);
    const r = state.battleResolutionPresentation as any;
    if (r) for (const s of r.segments) if (!seen.has(s)) { seen.add(s); out.push({ events: s.events, commands: s.commands,
      rules: JSON.stringify(s.afterRules, (k, v) => (k === "hitMarker" ? v & ~0x80 : v)) }); }
    if (!owned()) ended = true;
  };
  const phase = () => state.battleCommandPresentation?.lifecycle.phase;
  const pulse = (button: GbaButton) => { step(); if (!ended) step([button]); if (!ended) step(); };
  const forcedSelector = () => {
    const selector = state.battleForcedPartySelect;
    return selector && selector.sendOutElapsed === null && selector.elapsed >= PARTY_LIST_INPUT_ELAPSED ? selector : null;
  };
  const until = (predicate: () => boolean) => {
    while (!ended && !predicate()) {
      const selector = forcedSelector();
      if (selector) {
        pulse(selector.message !== null ? "A" : (!selector.submenuOpen && (typeof selector.cursor === "number" ? !selector.party[selector.cursor]!.legal : (selector.cursor as string) !== "magby")) ? "DOWN" : "A");
        continue;
      }
      step((state.battleStartIntro && frame % 16 === 0)
        || (state.battleResolutionPresentation?.lifecycle.phase === "awaiting-message-dismiss" && frame % 2 === 0) ? ["A"] : []);
    }
  };
  until(() => phase() === "action-menu");
  while (!ended) {
    const forcedSlot = state.battleCommandPresentation?.forcedMove?.decision.moveSlot ?? null;
    pulse("A");
    if (forcedSlot !== null) {
      slotUses[forcedSlot]!++;
      if (phase() === "no-moves-message") {
        until(() => (state.battleCommandPresentation?.lifecycle.phaseElapsed ?? NO_MOVES_MESSAGE_HOLD_AT) >= NO_MOVES_MESSAGE_HOLD_AT);
        pulse("A");
      }
      until(() => !state.battleCommandPresentation);
      until(() => phase() === "action-menu");
      continue;
    }
    until(() => phase() === "fight-menu");
    if (ended) break;
    const menu = state.battleCommandPresentation!;
    const legal = ([0, 1, 2, 3] as const).filter((s) => menu.legalMoveBySlot[s] !== null);
    const slot = legal.length === 0 ? 0 : legal.reduce((best, s) => (slotUses[s]! < slotUses[best]! ? s : best), legal[0]!);
    slotUses[slot]!++;
    for (let i = 0; i < 4; i++) {
      const cursor = state.battleCommandPresentation!.fightCursor;
      if (cursor === slot) break;
      pulse((cursor & 1) !== (slot & 1) ? ((slot & 1) ? "RIGHT" : "LEFT") : ((slot & 2) ? "DOWN" : "UP"));
    }
    pulse("A");
    until(() => !state.battleCommandPresentation);
    until(() => phase() === "action-menu");
  }
  cache.set(key, out);
  return out;
}

const CASES: ReadonlyArray<{ seed: number; text: string; lead: number }> = [
  { seed: 103, text: "Foe SEALEO used\nICE BALL!", lead: 9 },
  { seed: 156, text: "Foe VOLTORB used\nROLLOUT!", lead: 9 },
  { seed: 157, text: "Foe WAILMER used\nROLLOUT!", lead: 9 },
  { seed: 45, text: "Foe IVYSAUR used\nPETAL DANCE!", lead: 10 },
];
const usedPrints = (seed: number, scene: "on" | "off", text: string) =>
  battleSegments(seed, scene).flatMap((s) => s.commands).filter((c) => c.type === "message" && c.lines.join("\n") === text);

describe("lkc1: the foe's locked continuation used print", () => {
  for (const { seed, text, lead } of CASES) {
    it(`seed ${seed} ${text.replace("\n", " ")}: Scene ON carries ${lead} lead rows on the continuation prints, Scene OFF none`, () => {
      const on = usedPrints(seed, "on", text);
      const off = usedPrints(seed, "off", text);
      expect(on.length).toBe(off.length);
      expect(off.every((c) => c.leadFrames === undefined)).toBe(true);
      const leads = on.map((c) => c.leadFrames);
      expect(leads.some((l) => l === lead)).toBe(true);
    });
  }
});

// plk1: lockedTurnPrintLead with the foe acting first in the player's Rollout / Ice Ball / rampage continuation (both scenes): extra +1 (ROM BattleTurnPassed -> foe's first script row 13 vs 12), not oxr2's +3;
// a lead of 0 rows (u = 2) is no command at all (T2Z s1564 ON 386 -> 266, OFF 19 -> 1).
const FOE_FIRST = (seed: number, scene: "on" | "off") => battleSegments(seed, scene).flatMap((s) => {
  const first = s.events[0];
  const lead = s.commands[0];
  const locked = s.events.some((e) => e.provenance?.sourceLabel === "BattleScript_EffectRollout" || e.provenance?.sourceLabel === "BattleScript_EffectRampage");
  return locked && first?.payload.kind === "message" && first.payload.actionSnapshot?.attacker === 1 && lead?.type === "move-animation" && lead.eventSequence === first.sequence
    ? [{ u: first.provenance.instructionExecution as number, frames: lead.timing.minimumFrames as number }] : [];
});
describe("plk1: the player's locked continuation with the foe first", () => {
  for (const scene of ["off", "on"] as const) {
    for (const seed of [156, 19, 50]) {
      it(`Scene ${scene} seed ${seed}: every foe-first lead is u - 3 + 1 rows`, () => {
        const leads = FOE_FIRST(seed, scene);
        for (const { u, frames } of leads) expect(frames).toBe(u - 3 + 1);
        for (const s of battleSegments(seed, scene)) expect(s.commands[0]?.type === "move-animation" && s.commands[0].timing.minimumFrames <= 0).toBe(false);
      });
    }
  }
  it("Scene OFF seed 156 has at least one foe-first lead", () => {
    expect(FOE_FIRST(156, "off").length + FOE_FIRST(19, "off").length + FOE_FIRST(50, "off").length).toBeGreaterThan(0);
  });
});

// pdc1 (docs/aud251-s11-scoreboard-refresh.md "pdc1"; ROM labs pdc1-{pd-ro,pdfirst-ro,th-ro,ou-ro}-{on,off}, T2V s4941 d12): a turn where neither side has a menu stays in one resolution segment, and the next turn's
// first (locked Rollout / rampage continuation) action follows the previous MoveEnd by the ROM's 17 rows against 8 in turn: the action-transition pause carries 9 more rows. Census seed 32: Pupitar's Dig strike, then
// Sunflora's Petal Dance continuation of the next turn (pause 12 -> 21 rows, the in-turn pause of the same shape stays).
const transitionPauses = (seed: number, scene: "on" | "off", text: string) => {
  const commands = battleSegments(seed, scene).flatMap((s) => s.commands);
  return commands.flatMap((c, i) => c.type === "message" && c.lines.join("\n") === text && commands[i - 3]?.type === "move-animation" && commands[i - 2]?.type === "sprite-visibility"
    ? [commands[i - 3].timing.minimumFrames as number] : []);
};
describe("pdc1: the in-segment turn boundary before a locked continuation", () => {
  it("seed 32 Scene ON: the Petal Dance continuation after the Dig strike turn waits 9 rows more than an in-turn transition", () => {
    const pauses = transitionPauses(32, "on", "Foe SUNFLORA used\nPETAL DANCE!");
    expect(pauses).toContain(21);
  });
});

// lhp1 (docs/aud251-s11-scoreboard-refresh.md "lhp1"; ROM labs lhp1-ro-s{1..4}-on, T2T s8651 d4): a foe's confused Rollout continuation that is the turn's first action prints BattleScript_MoveUsedIsConfused's
// head from the same press + 6 rows as the used print (EffectRollout+0 -> attackcanceler -> the head's `printstring`, u = 2): 6 + 2 + 1 = 9 lead rows, the whole segment -9 without them. Census seed 157 (Voltorb's Rollout).
const confusedHeadLeads = (seed: number, scene: "on" | "off") => battleSegments(seed, scene).flatMap((s) => s.commands.filter((c, i) => c.type === "message" && i === 0
  && s.events.some((e) => e.provenance?.sourceLabel === "BattleScript_MoveUsedIsConfused" && e.payload.actionSnapshot?.currentMove === 205 && e.payload.actionSnapshot?.attacker === 1)).map((c) => c.leadFrames));
describe("lhp1: the foe's confused Rollout continuation head", () => {
  it("seed 157 Scene ON: the confusion head carries 9 lead rows, Scene OFF none", () => {
    expect(confusedHeadLeads(157, "on")).toContain(9);
    expect(confusedHeadLeads(157, "off").every((l) => l === undefined)).toBe(true);
  });
});
