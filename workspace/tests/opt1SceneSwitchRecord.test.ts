// opt1 (Kyle, 2026-12-24): the battle animations switch in the middle of a challenge (src/engine/hostCommand.ts), the challenge's Battle
// Points and the readable battle record of a replay (src/battleRecord.ts).
import { describe, expect, it } from "vitest";
import { createInitialState, tick, upcomingBattleScene } from "../src/engine/core.ts";
import { BATTLE_SCENE_CHORDS, hostBattleSceneCommand } from "../src/engine/hostCommand.ts";
import type { TraceSegment } from "../src/factoryContract.ts";
import { FactorySession } from "../src/factorySession.ts";
import { replayChallenge } from "../src/headless.ts";
import type { GbaButton } from "../src/input.ts";
import { ActionLog, RandomPlayer, Rng } from "../tools/soak/randomRoundSoakDriver.ts";

const IDLE: ReadonlySet<GbaButton> = new Set();

/** Plays until `battles` battles have ended; `command(session)` may return a chord to tick instead of the player's buttons. */
function play(battles: number, command: (session: FactorySession) => ReadonlySet<GbaButton> | null, scene: "on" | "off" = "on"): FactorySession {
  const session = new FactorySession({ battleScene: scene, gameplaySeed: 77 });
  const player = new RandomPlayer(new Rng(28), new ActionLog(false), "winning");
  player.newChallengeFromLobby = false;
  for (let frame = 1; frame <= 80_000 && session.battles.length < battles; frame += 1) {
    const chord = command(session);
    session.tick(chord ?? player.decide(session.state), 0);
  }
  expect(session.battles.length).toBe(battles);
  return session;
}

describe("opt1: the host's battle scene command", () => {
  it("is exactly the seven-button chord", () => {
    expect(hostBattleSceneCommand(BATTLE_SCENE_CHORDS.on)).toBe("on");
    expect(hostBattleSceneCommand(BATTLE_SCENE_CHORDS.off)).toBe("off");
    expect(hostBattleSceneCommand(IDLE)).toBeNull();
    expect(hostBattleSceneCommand(new Set<GbaButton>([...BATTLE_SCENE_CHORDS.off, "A"]))).toBeNull();
    expect(hostBattleSceneCommand(new Set<GbaButton>([...BATTLE_SCENE_CHORDS.off, "SELECT"]))).toBeNull();
    expect(hostBattleSceneCommand(new Set<GbaButton>(["A", "B", "UP", "DOWN", "LEFT", "RIGHT", "L"]))).toBeNull();
  });

  it("is no input: the frame is the one the held buttons would have made, but for the option", () => {
    let state = createInitialState({ battleScene: "on" });
    for (let i = 0; i < 40; i += 1) state = tick(state, i > 30 ? new Set<GbaButton>(["RIGHT"]) : IDLE);
    const held = tick(state, new Set<GbaButton>(["RIGHT"]));
    const commanded = tick(state, BATTLE_SCENE_CHORDS.off);
    expect(commanded).toEqual({ ...held, battleSceneMode: "off" });
  });

  it("in a battle it waits for the next one; the trace replays, and a resume agrees", () => {
    let sent = false;
    const session = play(2, (s) => {
      if (sent || s.state.factoryRoundBattleOrchestrator?.battle == null) return null;
      sent = true;
      return BATTLE_SCENE_CHORDS.off;
    });
    expect(sent).toBe(true);
    expect(session.state.battleSceneMode).toBe("off");
    expect(upcomingBattleScene(session.state)).toBe("off");
    const segments = session.recorder.segmentsFrom() as TraceSegment[];
    const replay = replayChallenge({ battleScene: "on", gameplaySeed: 77, segments, record: true });
    expect(replay.digest).toBe(session.digest());
    expect(replay.battles).toEqual(session.battles);
    expect(replay.record!.battles.map((battle) => battle.animations)).toEqual(["on", "off"]);
    const resumed = new FactorySession({ battleScene: "on", gameplaySeed: 77 });
    resumed.resume(segments);
    expect(resumed.digest()).toBe(session.digest());
    expect(resumed.state.battleSceneMode).toBe("off");
  }, 120_000);

  it("before the first battle it applies at once: from there the game is the one that began with that scene", () => {
    let first = true;
    const switched = play(1, () => {
      if (!first) return null;
      first = false;
      return BATTLE_SCENE_CHORDS.off;
    });
    first = true;
    const began = play(1, () => {
      if (!first) return null;
      first = false;
      return IDLE;
    }, "off");
    expect(switched.battles).toEqual(began.battles);
  }, 120_000);

  it("on and back off again before the battle ends changes nothing", () => {
    let n = 0;
    const session = play(1, (s) => {
      if (n > 1 || s.state.factoryRoundBattleOrchestrator?.battle == null) return null;
      n += 1;
      return n === 1 ? BATTLE_SCENE_CHORDS.off : BATTLE_SCENE_CHORDS.on;
    });
    expect(session.state.battleSceneMode).toBe("on");
    expect("nextBattleScene" in session.state).toBe(false);
  }, 120_000);
});

describe("opt1: the battle record", () => {
  const session = play(3, () => null, "off");
  const segments = session.recorder.segmentsFrom() as TraceSegment[];
  const options = { battleScene: "off" as const, gameplaySeed: 77, segments };
  const replay = replayChallenge({ ...options, record: true });
  const record = replay.record!;

  it("changes nothing else in the result, and is absent without the option", () => {
    const plain = replayChallenge(options);
    expect("record" in plain).toBe(false);
    const { record: _record, ...rest } = replay;
    expect(rest).toEqual(plain);
    expect(JSON.parse(JSON.stringify(record))).toEqual(record);
  });

  it("has the draft, both teams, the results and the swaps", () => {
    expect(record.version).toBe(1);
    expect(record.drafts).toHaveLength(1);
    const [draft] = record.drafts;
    expect(draft!.offered).toHaveLength(6);
    expect(draft!.picked).toHaveLength(3);
    expect(record.battles.map((battle) => battle.result)).toEqual(session.battles.map((battle) => battle.result));
    expect(record.battles.map((battle) => battle.endFrame)).toEqual(session.battles.map((battle) => battle.frame));
    expect(record.battles[0]!.player).toEqual(draft!.picked.map((slot) => draft!.offered[slot]));
    for (const battle of record.battles) {
      expect(battle.foe).toHaveLength(3);
      for (const mon of [...battle.player, ...battle.foe]) {
        expect(mon.moves).toHaveLength(4);
        expect(mon.species).not.toMatch(/_|^$/);
      }
    }
    expect(record.battles.map((battle) => battle.startStreak)).toEqual([0, 1, 2]);
    expect(record.swaps).toHaveLength(2);
  });

  it("every choice was one of the options, and the HP adds up from turn to turn", () => {
    const kinds = new Set<string>();
    for (const battle of record.battles) {
      for (const [index, turn] of battle.turns.entries()) {
        kinds.add(turn.kind);
        if (turn.kind === "command") {
          expect(turn.options).toContain(turn.choice);
          expect(turn.options!.every((option) => option.startsWith("switch:") || battle.player[turn.player.active]!.moves.includes(option))).toBe(true);
        }
        if (turn.kind === "replacement") expect(turn.choice).toMatch(/^switch:\d$/);
        const hp = { player: turn.player.party[turn.player.active]!.hp, foe: turn.foe.party[turn.foe.active]!.hp };
        for (const event of turn.events) {
          if (event.type === "hp" && event.side !== null) {
            expect(event.from).toBe(hp[event.side]);
            hp[event.side] = event.to;
          }
          if (event.type === "switch") hp[event.side] = turn[event.side].party[event.to]!.hp;
        }
        const next = battle.turns[index + 1];
        if (next) expect({ player: next.player.party[next.player.active]!.hp, foe: next.foe.party[next.foe.active]!.hp }).toEqual(hp);
      }
    }
    expect([...kinds].sort()).toEqual(["command", "locked", "replacement"]);
  });

  it("a battle given up before any move is there, marked; a battle lost in play is not marked", () => {
    const session = new FactorySession({ battleScene: "off", gameplaySeed: 77 });
    const player = new RandomPlayer(new Rng(28), new ActionLog(false), "winning");
    player.newChallengeFromLobby = false;
    player.forfeitRate = 1;
    while (session.ended === null) session.tick(player.decide(session.state), 0);
    const given = replayChallenge({ ...options, segments: session.recorder.segmentsFrom() as TraceSegment[], record: true }).record!;
    expect(given.battles).toHaveLength(1);
    expect(given.battles[0]).toMatchObject({ result: "loss", forfeited: true, turns: [] });
    expect(given.battles[0]!.foe).toHaveLength(3);
    expect(record.battles[2]!.result).toBe("loss");
    expect(record.battles.some((battle) => "forfeited" in battle)).toBe(false);
  });

  it("is small", () => {
    expect(JSON.stringify(record).length).toBeLessThan(120_000);
  });
});
