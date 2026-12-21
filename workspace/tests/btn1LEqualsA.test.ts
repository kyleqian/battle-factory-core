// btn1 (ISSUES #246, docs/btn1-l-equals-a.md; btn2: every state here asks for buttonMode "lEqualsA", the default is NORMAL): the canonical save's button mode is L = A (SaveBlock2 optionsButtonMode 2, ReadKeys main.c:281), so on every
// screen a new L press is exactly a new A press. One session-level test per screen family: wherever A is taken, L is taken the same way; Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick, type EngineState } from "../src/engine/core.ts";
import { FactorySession } from "../src/factorySession.ts";
import type { GbaButton } from "../src/input.ts";
import { ActionLog, RandomPlayer, Rng } from "../tools/soak/randomRoundSoakDriver.ts";

const NONE: ReadonlySet<GbaButton> = new Set();
const only = (b: GbaButton): ReadonlySet<GbaButton> => new Set([b]);
// The whole next state, except the key-repeat bookkeeping (which differs: it records the raw L).
const fp = (st: EngineState): string => JSON.stringify({ ...st, keyRepeat: null });
const mix = (v: number) => {
  let x = Math.imul(v ^ (v >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
};

/** Where the next state differs between A and no press, L must give the A state. Returns whether A was taken at all. */
function lActsAsA(st: EngineState): boolean {
  const a = fp(tick(st, only("A")));
  if (a === fp(tick(st, NONE))) return false;
  expect(fp(tick(st, only("L")))).toBe(a);
  return true;
}

function newSession(seed: number): { session: FactorySession; player: RandomPlayer } {
  const session = new FactorySession({ battleScene: "off", gameplaySeed: mix(seed * 2 + 1), presentationSeed: mix(seed * 2 + 2), start: "draft", challengeRequest: "hold", buttonMode: "lEqualsA" });
  return { session, player: new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap") };
}

describe("btn1 L acts as A on every screen family (the canonical save's L = A button mode)", () => {
  it("draft: L opens the rental menu where A does", () => {
    let st = createInitialState({ buttonMode: "lEqualsA" });
    let taken = 0;
    for (let t = 0; t < 400 && taken === 0; t += 1) {
      if (lActsAsA(st)) taken += 1;
      else st = tick(st, NONE);
    }
    expect(taken).toBe(1);
    const opened = tick(st, only("L"));
    expect(opened.draftScreen.mode).not.toBe(st.draftScreen.mode);
  });

  it("battle: the intro / room messages and the first action menu take L as A", () => {
    const { session, player } = newSession(28);
    const surfaces = new Set<string>();
    let hits = 0;
    for (let f = 0; f < 20_000; f += 1) {
      const st = session.state;
      const orch = st.factoryRoundBattleOrchestrator;
      if (st.battleRoom || st.prebattleRoom || orch?.battleStartIntro || orch?.battleCommandPresentation) {
        if (lActsAsA(st)) {
          hits += 1;
          surfaces.add(orch?.battleCommandPresentation ? `command:${orch.battleCommandPresentation.lifecycle.phase}` : orch?.battleStartIntro ? "intro" : st.battleRoom ? "battleRoom" : "prebattleRoom");
        }
      }
      if (orch?.battleCommandPresentation?.lifecycle.phase === "action-menu" && surfaces.has("command:action-menu")) break;
      session.tick(player.decide(st));
    }
    expect(surfaces.has("command:action-menu")).toBe(true);
    expect(hits).toBeGreaterThanOrEqual(2);
    expect(surfaces.size).toBeGreaterThanOrEqual(2);
  });

  it("swap: the swap prompt's list takes L as A", () => {
    const { session, player } = newSession(28);
    let entry: EngineState | null = null;
    let prevHad = false;
    for (let f = 0; f < 60_000 && entry === null; f += 1) {
      const st = session.state;
      if (st.factorySwap && !prevHad) entry = st;
      prevHad = Boolean(st.factorySwap);
      session.tick(st.factorySwap ? NONE : player.decide(st));
    }
    expect(entry).not.toBeNull();
    let cur = entry!;
    let taken = 0;
    for (let t = 0; t < 400 && taken === 0; t += 1) {
      if (cur.factorySwap?.controller.inputReady === true && lActsAsA(cur)) taken += 1;
      else cur = tick(cur, NONE);
    }
    expect(taken).toBe(1);
  });

  it("battle: a D-pad held for more than 59 move-menu ticks backs out like B (battle_controller_player.c:476-479, :543)", () => {
    const { session, player } = newSession(28);
    let menu: EngineState | null = null;
    for (let f = 0; f < 20_000 && menu === null; f += 1) {
      const st = session.state;
      const phase = st.factoryRoundBattleOrchestrator?.battleCommandPresentation?.lifecycle.phase;
      if (phase === "fight-menu") menu = st;
      else session.tick(phase === "action-menu" ? only("A") : player.decide(st));
    }
    expect(menu).not.toBeNull();
    const phaseOf = (st: EngineState) => st.factoryRoundBattleOrchestrator?.battleCommandPresentation?.lifecycle.phase;
    const heldTicks = (n: number): { st: EngineState; closedAt: number } => {
      let st = menu!;
      for (let t = 1; t <= n; t += 1) {
        st = tick(st, only("DOWN"));
        if (phaseOf(st) !== "fight-menu") return { st, closedAt: t };
      }
      return { st, closedAt: 0 };
    };
    const held59 = heldTicks(59);
    expect(held59.closedAt).toBe(0);
    expect(phaseOf(tick(held59.st, NONE))).toBe("fight-menu");
    expect(heldTicks(60).closedAt).toBe(60);
    const released = tick(heldTicks(30).st, NONE);
    expect(phaseOf(heldTicks(59).st)).toBe("fight-menu");
    expect(phaseOf(released)).toBe("fight-menu");
  });
});
