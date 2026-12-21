// btn2 (docs/btn1-l-equals-a.md "btn2"): the button mode is chosen when a session / state is created and held in the state. The default is NORMAL
// (the website: L is a plain L, a held D-pad never backs out of the move menu); "lEqualsA" is the oracle's canonical save (btn1's tests).
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick, type EngineState } from "../src/engine/core.ts";
import { FactorySession } from "../src/factorySession.ts";
import type { GbaButton } from "../src/input.ts";
import { mountFactoryGame, mountFactoryGameInternal } from "../src/lib.ts";
import { ActionLog, RandomPlayer, Rng } from "../tools/soak/randomRoundSoakDriver.ts";

const NONE: ReadonlySet<GbaButton> = new Set();
const only = (b: GbaButton): ReadonlySet<GbaButton> => new Set([b]);
// The whole next state, except the key-repeat bookkeeping (which records the raw L).
const fp = (st: EngineState): string => JSON.stringify({ ...st, keyRepeat: null });
const mix = (v: number) => {
  let x = Math.imul(v ^ (v >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
};

function newSession(seed: number, buttonMode?: "normal" | "lEqualsA"): { session: FactorySession; player: RandomPlayer } {
  const session = new FactorySession({
    battleScene: "off",
    gameplaySeed: mix(seed * 2 + 1),
    presentationSeed: mix(seed * 2 + 2),
    start: "draft",
    challengeRequest: "hold",
    buttonMode,
  });
  return { session, player: new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap") };
}

/** L is nothing at `st`: the next state equals the no-press state. Returns whether A would have done something here (the control). */
function lIsNothing(st: EngineState): boolean {
  const none = fp(tick(st, NONE));
  expect(fp(tick(st, only("L")))).toBe(none);
  return fp(tick(st, only("A"))) !== none;
}

describe("btn2 NORMAL button mode (the default): L changes nothing", () => {
  it("createInitialState / FactorySession default to NORMAL, the option names the mode, a bad name throws", () => {
    expect(createInitialState().keyRepeat.buttonMode).toBe("normal");
    expect(createInitialState({ buttonMode: "lEqualsA" }).keyRepeat.buttonMode).toBe("lEqualsA");
    expect(new FactorySession({ battleScene: "off" }).state.keyRepeat.buttonMode).toBe("normal");
    expect(newSession(1, "lEqualsA").session.state.keyRepeat.buttonMode).toBe("lEqualsA");
    expect(() => new FactorySession({ battleScene: "off", buttonMode: "l=a" as never })).toThrow(/buttonMode/);
  });

  it("draft: L is no press where A opens the rental menu", () => {
    let st = createInitialState();
    let controls = 0;
    for (let t = 0; t < 400 && controls === 0; t += 1) {
      if (lIsNothing(st)) controls += 1;
      else st = tick(st, NONE);
    }
    expect(controls).toBe(1);
    expect(tick(st, only("L")).draftScreen.mode).toBe(st.draftScreen.mode);
    expect(tick(st, only("A")).draftScreen.mode).not.toBe(st.draftScreen.mode);
  });

  it("battle: L is no press in the intro / room messages and the action menu", () => {
    const { session, player } = newSession(28);
    const surfaces = new Set<string>();
    let controls = 0;
    for (let f = 0; f < 20_000; f += 1) {
      const st = session.state;
      const orch = st.factoryRoundBattleOrchestrator;
      if (st.battleRoom || st.prebattleRoom || orch?.battleStartIntro || orch?.battleCommandPresentation) {
        if (lIsNothing(st)) {
          controls += 1;
          surfaces.add(orch?.battleCommandPresentation ? `command:${orch.battleCommandPresentation.lifecycle.phase}` : orch?.battleStartIntro ? "intro" : st.battleRoom ? "battleRoom" : "prebattleRoom");
        }
      }
      if (orch?.battleCommandPresentation?.lifecycle.phase === "action-menu" && surfaces.has("command:action-menu")) break;
      session.tick(player.decide(st));
    }
    expect(surfaces.has("command:action-menu")).toBe(true);
    expect(controls).toBeGreaterThanOrEqual(2);
    expect(surfaces.size).toBeGreaterThanOrEqual(2);
  });

  it("swap: L is no press in the swap prompt's list", () => {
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
    let controls = 0;
    for (let t = 0; t < 400 && controls === 0; t += 1) {
      if (cur.factorySwap?.controller.inputReady === true && lIsNothing(cur)) controls += 1;
      else cur = tick(cur, NONE);
    }
    expect(controls).toBe(1);
  });

  it("battle: a D-pad held 100 ticks leaves the move menu open (lEqualsA closes it at the 60th)", () => {
    const phaseOf = (st: EngineState) => st.factoryRoundBattleOrchestrator?.battleCommandPresentation?.lifecycle.phase;
    const closedAt = (buttonMode: "normal" | "lEqualsA"): number => {
      const { session, player } = newSession(28, buttonMode);
      let menu: EngineState | null = null;
      for (let f = 0; f < 20_000 && menu === null; f += 1) {
        const st = session.state;
        const phase = phaseOf(st);
        if (phase === "fight-menu") menu = st;
        else session.tick(phase === "action-menu" ? only("A") : player.decide(st));
      }
      expect(menu).not.toBeNull();
      let st = menu!;
      for (let t = 1; t <= 100; t += 1) {
        st = tick(st, only("DOWN"));
        if (phaseOf(st) !== "fight-menu") return t;
      }
      return 0;
    };
    expect(closedAt("normal")).toBe(0);
    expect(closedAt("lEqualsA")).toBe(60);
  });
});

describe("btn2 the mode rides in the state and the export", () => {
  it("a lEqualsA state keeps its mode through ticks, a session reset, and the trace export; NORMAL exports carry no field", () => {
    const l = newSession(3, "lEqualsA").session;
    for (let f = 0; f < 50; f += 1) l.tick(f % 7 === 0 ? only("L") : NONE);
    expect(l.state.keyRepeat.buttonMode).toBe("lEqualsA");
    expect(l.toTrace().buttonMode).toBe("lEqualsA");
    l.reset();
    expect(l.state.keyRepeat.buttonMode).toBe("lEqualsA");
    const n = newSession(3).session;
    for (let f = 0; f < 50; f += 1) n.tick(f % 7 === 0 ? only("L") : NONE);
    expect(n.state.keyRepeat.buttonMode).toBe("normal");
    expect("buttonMode" in n.toTrace()).toBe(false);
    n.reset();
    expect(n.state.keyRepeat.buttonMode).toBe("normal");
  });
});

describe("btn2 the package's public API is NORMAL", () => {
  type Frame = (time: number) => void;
  const g = globalThis as { requestAnimationFrame?: unknown; cancelAnimationFrame?: unknown };
  const saved = { raf: g.requestAnimationFrame, caf: g.cancelAnimationFrame };
  afterEach(() => {
    g.requestAnimationFrame = saved.raf;
    g.cancelAnimationFrame = saved.caf;
    vi.restoreAllMocks();
  });
  const canvas = () =>
    ({
      width: 0,
      height: 0,
      getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: () => undefined }),
    }) as unknown as HTMLCanvasElement;

  /** The session the mount ticked: a spy on FactorySession.prototype.tick reads `this`. */
  function mountedSessionMode(mount: () => { destroy(): void }): string[] {
    const queue: Frame[] = [];
    g.requestAnimationFrame = (cb: Frame) => queue.push(cb);
    g.cancelAnimationFrame = () => undefined;
    const modes: string[] = [];
    const original = FactorySession.prototype.tick;
    vi.spyOn(FactorySession.prototype, "tick").mockImplementation(function (this: FactorySession, ...args: Parameters<typeof original>) {
      modes.push(this.state.keyRepeat.buttonMode);
      return original.apply(this, args);
    });
    const game = mount();
    for (let i = 0; i < 4 && queue.length > 0; i += 1) queue.shift()!(i * 17);
    game.destroy();
    return modes;
  }

  it("mountFactoryGame is NORMAL, even when a host passes a buttonMode it does not have", () => {
    const plain = mountedSessionMode(() => mountFactoryGame({ canvas: canvas(), battleScene: "off" }));
    expect(plain.length).toBeGreaterThan(0);
    expect(new Set(plain)).toEqual(new Set(["normal"]));
    const forced = mountedSessionMode(() => mountFactoryGame({ canvas: canvas(), battleScene: "off", buttonMode: "lEqualsA" } as never));
    expect(forced.length).toBeGreaterThan(0);
    expect(new Set(forced)).toEqual(new Set(["normal"]));
  });

  it("the dev shell's internal mount takes the option (the test ABI's ?buttonMode=lEqualsA)", () => {
    expect(new Set(mountedSessionMode(() => mountFactoryGameInternal({ canvas: canvas(), battleScene: "off" })))).toEqual(new Set(["normal"]));
    expect(new Set(mountedSessionMode(() => mountFactoryGameInternal({ canvas: canvas(), battleScene: "off", buttonMode: "lEqualsA" })))).toEqual(new Set(["lEqualsA"]));
  });
});
