// dend1 (Kyle, 2026-12-09): the site's first-screen hint stays until the draft is done, so the library mount can report `draft-end`
// (option `draftEvents`): the frame the YES on three rentals finishes closing and the draft hands off to the pre-battle room. Host-only:
// `FactorySession.tick` never returns it, so traces, digests and replays are untouched, and without the option nothing changes.
import { afterEach, describe, expect, it } from "vitest";
import type { FactoryEvent, TraceSegment } from "../src/factoryContract.ts";
import { FactorySession } from "../src/factorySession.ts";
import type { GbaButton } from "../src/input.ts";
import { mountFactoryGameInternal } from "../src/lib.ts";
import { ActionLog, RandomPlayer, Rng } from "../tools/soak/randomRoundSoakDriver.ts";

type Frame = (time: number) => void;
const g = globalThis as { requestAnimationFrame?: unknown; cancelAnimationFrame?: unknown };
const saved = { raf: g.requestAnimationFrame, caf: g.cancelAnimationFrame };
afterEach(() => {
  g.requestAnimationFrame = saved.raf;
  g.cancelAnimationFrame = saved.caf;
});

/** Plays the "winning" test player (seed 0) until the first draft hands off; the inputs of every frame, and every tick event. */
function playDraft(): { session: FactorySession; inputs: ReadonlySet<GbaButton>[]; events: FactoryEvent[] } {
  const session = new FactorySession({ battleScene: "off" });
  const player = new RandomPlayer(new Rng(0), new ActionLog(false), "winning");
  player.newChallengeFromLobby = false;
  const inputs: ReadonlySet<GbaButton>[] = [];
  const events: FactoryEvent[] = [];
  for (let frame = 1; frame <= 60_000; frame += 1) {
    const buttons = player.decide(session.state);
    inputs.push(buttons);
    events.push(...session.tick(buttons, 0));
    if (session.draftsDone > 0) return { session, inputs, events };
  }
  throw new Error("the draft never handed off");
}

/** The recorded trace of a fresh session fed the first `frames` inputs. */
function traceOf(inputs: readonly ReadonlySet<GbaButton>[], frames: number): { session: FactorySession; trace: TraceSegment[] } {
  const session = new FactorySession({ battleScene: "off" });
  for (const buttons of inputs.slice(0, frames)) session.tick(buttons, 0);
  return { session, trace: session.recorder.segmentsFrom() as TraceSegment[] };
}

const canvas = () =>
  ({
    width: 0,
    height: 0,
    getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: () => undefined }),
  }) as unknown as HTMLCanvasElement;

describe("dend1: draft-end", () => {
  const played = playDraft();
  const handoff = played.session.frame;

  it("counts the draft on the frame the YES closing hands off to the pre-battle room, and tick never reports it", () => {
    expect(played.session.draftsDone).toBe(1);
    expect(played.session.state.prebattleRoom).not.toBeNull();
    expect(played.session.state.draftScreen.confirmReveal).toBeNull();
    const before = traceOf(played.inputs, handoff - 1).session;
    expect(before.draftsDone).toBe(0);
    expect(before.state.prebattleRoom).toBeNull();
    expect(before.state.draftScreen.confirmReveal).toMatchObject({ phase: "closing", accepting: true });
    expect(played.events.some((event) => (event.type as string) === "draft-end")).toBe(false);
  });

  it("the later walks to the battle room do not count as drafts", () => {
    const session = played.session;
    const player = new RandomPlayer(new Rng(1), new ActionLog(false), "winning");
    player.newChallengeFromLobby = false;
    let battles = 0;
    for (let frame = 0; frame < 120_000 && battles < 2; frame += 1) {
      for (const event of session.tick(player.decide(session.state), 0)) if (event.type === "battle-end") battles += 1;
    }
    expect(battles).toBe(2);
    expect(session.draftsDone).toBe(1);
  }, 120_000);

  it("a resume past the draft: ready, then draft-end once, only with the option", () => {
    const { trace } = traceOf(played.inputs, handoff);
    for (const draftEvents of [true, false]) {
      const queue: Frame[] = [];
      g.requestAnimationFrame = (cb: Frame) => queue.push(cb);
      g.cancelAnimationFrame = () => undefined;
      const events: FactoryEvent[] = [];
      const game = mountFactoryGameInternal({ canvas: canvas(), battleScene: "off", resume: trace, resumeSync: true, draftEvents, onEvent: (event) => events.push(event) });
      queue.shift()!(0);
      expect(events).toEqual(draftEvents ? [{ type: "ready", frame: handoff }, { type: "draft-end", frame: handoff }] : [{ type: "ready", frame: handoff }]);
      game.destroy();
    }
  });

  it("live: a resume one frame short says ready only, and the next frame's tick reports draft-end", () => {
    const { trace } = traceOf(played.inputs, handoff - 1);
    const queue: Frame[] = [];
    g.requestAnimationFrame = (cb: Frame) => queue.push(cb);
    g.cancelAnimationFrame = () => undefined;
    const events: FactoryEvent[] = [];
    const game = mountFactoryGameInternal({ canvas: canvas(), battleScene: "off", resume: trace, resumeSync: true, draftEvents: true, onEvent: (event) => events.push(event) });
    queue.shift()!(0);
    expect(events).toEqual([{ type: "ready", frame: handoff - 1 }]);
    // The YES was pressed long before; the closing ends on its own. A few idle frames at 60 fps.
    for (let i = 1; i <= 5 && queue.length > 0; i += 1) queue.shift()!(i * 17);
    expect(events.filter((event) => event.type === "draft-end")).toEqual([{ type: "draft-end", frame: handoff }]);
    game.destroy();
  });
});
