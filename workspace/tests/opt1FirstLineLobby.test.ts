// opt1 (Kyle, 2026-12-24): `lobby: "first-line"`. After a round the ROM's own Lobby plays up to the press that leaves the attendant's
// first message; then the result hold starts with that picture kept (resultHold.ts `keepsPicture`) and the host puts its card on it.
// Same seed and players as rc1ResultHold.test.ts.
import { describe, expect, it } from "vitest";
import { render, type EngineState } from "../src/engine/core.ts";
import type { FactoryEvent, TraceSegment } from "../src/factoryContract.ts";
import { FactorySession } from "../src/factorySession.ts";
import { replayChallenge } from "../src/headless.ts";
import type { GbaButton } from "../src/input.ts";
import { ActionLog, RandomPlayer, Rng } from "../tools/soak/randomRoundSoakDriver.ts";

const A: ReadonlySet<GbaButton> = new Set(["A"]);
const IDLE: ReadonlySet<GbaButton> = new Set();
const WIN_SEED = 28;

function isBlack(state: EngineState): boolean {
  const pixels = render(state);
  for (let i = 0; i < pixels.length; i += 4) if (pixels[i] !== 0 || pixels[i + 1] !== 0 || pixels[i + 2] !== 0) return false;
  return true;
}

function play(lobby: "walk" | "first-line", setup: (p: RandomPlayer) => void, maxFrames = 150_000): { session: FactorySession; events: FactoryEvent[]; last: EngineState } {
  const session = new FactorySession({ battleScene: "off", lobby });
  const player = new RandomPlayer(new Rng(WIN_SEED), new ActionLog(false), "winning");
  player.newChallengeFromLobby = false;
  setup(player);
  const events: FactoryEvent[] = [];
  for (let frame = 1; frame <= maxFrames; frame += 1) {
    const last = session.state;
    const produced = session.tick(player.decide(session.state), 0);
    events.push(...produced);
    if (produced.some((event) => event.type === "result-screen")) return { session, events, last };
  }
  throw new Error("no result-screen");
}

/** The hold's picture stays the frame it began on, through presses and time (a "round" hold ignores input only for its first frames). */
function expectPictureKept(session: FactorySession, frames: number): void {
  const picture = render(session.state);
  expect(isBlack(session.state)).toBe(false);
  for (let i = 0; i < frames; i += 1) expect(session.tick(i % 2 === 0 ? A : IDLE, 0)).toEqual([]);
  expect(render(session.state)).toEqual(picture);
}

describe("opt1: lobby first-line", () => {
  it("the default has none of its fields", () => {
    expect("lobbyFirstLine" in new FactorySession({ battleScene: "off" }).state).toBe(false);
    expect(new FactorySession({ battleScene: "off", lobby: "first-line" }).state.lobbyFirstLine).toBe(true);
  });

  it("7-win: the Lobby shows, the congratulations press starts the hold, A deals a draft that carries the streak and 3 BP; the trace replays", () => {
    const { session, events, last } = play("first-line", () => undefined);
    expect(events.map((event) => event.type)).toEqual([...Array.from({ length: 7 }, () => "battle-end"), "round-end", "result-screen"]);
    const roundEnd = events[7]!;
    // The Lobby really played: the hold comes a good while after the round's end, out of the attendant's scene.
    expect(session.frame - roundEnd.frame).toBeGreaterThan(200);
    expect(last.factoryTerminal).not.toBeNull();
    expect(session.state.resultHold).toEqual({ kind: "round", age: 0, keepsPicture: true });
    expect(session.battlePoints).toBe(3);
    expectPictureKept(session, 20);
    for (let i = 0; i < 40; i += 1) session.tick(IDLE, 0);
    expect(session.tick(A, 0)).toMatchObject([{ type: "round-continue" }]);
    expect(session.state).toMatchObject({ resultHold: null, factoryTerminal: null, factoryRoundBattleOrchestrator: null, lobbyFirstLine: true });
    expect(session.state.factoryCarry).toMatchObject({ factoryWinStreak: 7, battlePoints: 3 });
    expect(session.state.pendingGeneratedRound!.carry).toBe(session.state.factoryCarry);
    expect(isBlack(session.state)).toBe(false);
    const segments = session.recorder.segmentsFrom() as TraceSegment[];
    const replay = replayChallenge({ battleScene: "off", lobby: "first-line", segments });
    expect(replay).toMatchObject({ digest: session.digest(), streak: 7, battlePoints: 3, ended: null });
  }, 120_000);

  it("a loss: the same events and frames as the walkable Lobby up to the hold; the line is on screen; then nothing more happens", () => {
    const setup = (p: RandomPlayer): void => {
      p.forfeitRate = 1;
    };
    const { session, events } = play("first-line", setup);
    expect(events.map((event) => event.type)).toEqual(["battle-end", "challenge-end", "result-screen"]);
    expect(events[2]).toMatchObject({ reason: "loss", streak: 0 });
    expect(session.state.resultHold).toEqual({ kind: "end", age: 0, keepsPicture: true });
    expect(session.battlePoints).toBe(0);
    const end = events[1] as Extract<FactoryEvent, { type: "challenge-end" }>;
    const segments = session.recorder.segmentsFrom() as TraceSegment[];
    const replay = (lobby: "walk" | "first-line") => replayChallenge({ battleScene: "off", lobby, segments });
    expect(replay("first-line")).toMatchObject({ ended: "loss", streak: 0 });
    expect(replay("walk").battles).toEqual(session.battles);
    expect(end.frame).toBeLessThan(session.frame);
    expectPictureKept(session, 600);
  }, 120_000);

  it("a retire: challenge-end comes with the hold, on the press that leaves the line, and the trace replays to it", () => {
    const { session, events } = play("first-line", (p) => {
      p.retireRate = 1;
    });
    const [end, screen] = events.slice(-2);
    expect(end).toMatchObject({ type: "challenge-end", reason: "retire", frame: session.frame });
    expect(screen).toMatchObject({ type: "result-screen", reason: "retire", frame: session.frame });
    expect(session.state.resultHold).toMatchObject({ kind: "end", keepsPicture: true });
    expect(replayChallenge({ battleScene: "off", lobby: "first-line", segments: session.trace() })).toMatchObject({ ended: "retire", streak: session.streak });
    expectPictureKept(session, 30);
  }, 120_000);

  it("a resume lands in the same hold", () => {
    const { session } = play("first-line", (p) => {
      p.forfeitRate = 1;
    });
    for (let i = 0; i < 12; i += 1) session.tick(IDLE, 0);
    const resumed = new FactorySession({ battleScene: "off", lobby: "first-line" });
    resumed.resume(session.recorder.segmentsFrom() as TraceSegment[]);
    expect(resumed.state.resultHold).toEqual(session.state.resultHold);
    expect(render(resumed.state)).toEqual(render(session.state));
    expect(resumed.digest()).toBe(session.digest());
  }, 120_000);
});
