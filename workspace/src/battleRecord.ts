// opt1: a readable record of a whole challenge, made while its trace is replayed (`replayChallenge({ record: true })`): every draft and
// the picks, every battle's teams, every decision with what the player could have chosen and what the field looked like, what the foe did,
// what happened, and every swap. For the website's data (Kyle, 2026-12-24: "a record of moves across an entire gameplay session", to
// analyse later). It only reads the session's states between ticks: nothing in the game knows it is there, and without `record` it does
// not run. Plain JSON, names not numbers, so a reader needs neither the game nor the trace.
import type { EngineState } from "./engine/core.ts";
import type { BattleBoundary, BattleSubmittedDecision } from "./engine/battleDecisionBoundary.ts";
import type { BattleScriptSemanticEventPayload } from "./engine/battleScriptEvents.ts";
import { selectedRentalSlotIndexes } from "./engine/factoryDraftScreen.ts";
import { createFactoryRentalPresentation, factoryMoveName } from "./engine/factoryRentalPresentation.ts";
import type {
  BattleRecord, BattleRecordEvent, BattleRecordField, BattleRecordMon, BattleRecordSide, BattleRecordTurn, ChallengeRecord,
} from "./factoryContract.ts";

type Orchestrator = NonNullable<EngineState["factoryRoundBattleOrchestrator"]>;
type RentalRecord = Parameters<typeof createFactoryRentalPresentation>[0];
type Segment = NonNullable<Orchestrator["battleResolutionPresentation"]>["segments"][number];
type Context = Segment["beforeRules"]["rulesContext"];

const SIDES: readonly BattleRecordSide[] = ["player", "foe"];
const side = (battler: number | null | undefined): BattleRecordSide | null => (battler === 0 || battler === 1 ? SIDES[battler]! : null);

function recordMon(source: RentalRecord): BattleRecordMon {
  const mon = createFactoryRentalPresentation(source);
  return {
    set: source.setId,
    species: mon.species.replace("SPECIES_", ""),
    level: mon.level,
    nature: mon.nature,
    ability: mon.ability.ability.replace("ABILITY_", ""),
    item: mon.item.item.replace("ITEM_", ""),
    ivs: source.fixedIv,
    moves: mon.moves.map((move) => move.move.replace("MOVE_", "")),
  };
}

function statusName(status1: number): string | null {
  if ((status1 & 0x7) !== 0) return "sleep";
  if ((status1 & 0x80) !== 0) return "toxic";
  if ((status1 & 0x8) !== 0) return "poison";
  if ((status1 & 0x10) !== 0) return "burn";
  if ((status1 & 0x20) !== 0) return "freeze";
  if ((status1 & 0x40) !== 0) return "paralysis";
  return null;
}

const STAT_NAMES = ["hp", "attack", "defense", "speed", "special-attack", "special-defense", "accuracy", "evasion"] as const;

/** One side of the field before a decision: the active one's battle state over the party's. */
function recordField(context: Context, battler: 0 | 1): BattleRecordField {
  const active = context.battlers[battler]!;
  const party = battler === 0 ? context.party.player : context.party.opponent;
  const stages: Record<string, number> = {};
  active.statStages.forEach((stage: number, index: number) => {
    if (index > 0 && stage !== 6) stages[STAT_NAMES[index]!] = stage - 6;
  });
  return {
    active: active.partyIndex,
    party: party.filter((mon) => mon.maxHP > 0).map((mon, index) => {
      const live = index === active.partyIndex ? active : mon;
      const status = statusName(live.status1);
      return { hp: live.hp, maxHp: live.maxHP, ...(status === null ? {} : { status }) };
    }),
    pp: [...active.pp],
    ...(Object.keys(stages).length === 0 ? {} : { stages }),
  };
}

/** What a decision means in words: the move of that slot, or the party place switched to. */
function choiceName(decision: BattleSubmittedDecision, moves: readonly number[]): string {
  return decision.kind === "switch" ? `switch:${decision.partyIndex}` : factoryMoveName(moves[decision.moveSlot] ?? 0);
}

function optionsOf(boundary: BattleBoundary | null, moves: readonly number[]): string[] | null {
  if (boundary?.kind !== "decision-required" || boundary.request.side !== "player") return null;
  const { request } = boundary;
  return request.kind === "command"
    ? request.legalDecisions.map((decision) => choiceName(decision, moves))
    : request.legalPartyIndexes.map((index) => `switch:${index}`);
}

/** The events that change the battle or say why; pictures, sounds and data echoes are left out. */
function recordEvent(event: BattleScriptSemanticEventPayload): BattleRecordEvent | null {
  switch (event.kind) {
    case "message":
      if (event.messageId === "STRINGID_USEDMOVE" && event.actionSnapshot !== undefined) {
        return { type: "move", side: side(event.actionSnapshot.attacker), move: factoryMoveName(event.actionSnapshot.currentMove) };
      }
      return { type: "message", id: event.messageId.replace("STRINGID_", "") };
    case "hp-change":
      return { type: "hp", side: side(event.battler), from: event.from, to: event.to };
    case "stat-stage-change":
      return { type: "stage", side: side(event.battler), stat: event.stat, from: event.from - 6, to: event.to - 6 };
    case "set-battler-status-data":
      return { type: "status", side: side(event.battler), status: statusName(event.status1) };
    case "set-battler-item":
      return { type: "item-used", side: side(event.battler) };
    case "faint-animation":
      return { type: "faint", side: side(event.battler) };
    case "switch":
      return { type: "switch", side: event.side === "player" ? "player" : "foe", from: event.fromPartyIndex, to: event.toPartyIndex };
    default:
      return null;
  }
}

export class ChallengeRecorder {
  private readonly record: ChallengeRecord = { version: 1, drafts: [], battles: [], swaps: [] };
  private readonly seen = new WeakSet<object>();
  private open: BattleRecord | null = null;
  private boundary: BattleBoundary | null = null;
  private waiting = false;
  private lastBattle: object | null = null;
  private lastSwap: object | null = null;

  /** Reads the state one tick produced. `drafted`: this tick handed a draft off to the pre-battle room. */
  observe(state: EngineState, drafted: boolean): void {
    if (drafted) {
      this.record.drafts.push({
        frame: state.frame,
        streak: state.factoryCarry.factoryWinStreak,
        offered: state.draftScreen.rentals.map((rental) => recordMon(rental.source)),
        picked: [...selectedRentalSlotIndexes(state.draftScreen)],
      });
    }
    const orchestrator = state.factoryRoundBattleOrchestrator;
    if (orchestrator === null) {
      this.boundary = null;
      this.waiting = false;
      this.lastBattle = null;
      this.lastSwap = null;
      return;
    }
    const { rules } = orchestrator.round;
    // From its first command on, so a battle given up before any move is there too.
    if (this.open === null && orchestrator.battle !== null && rules.phase === "battleActive") {
      this.openBattle(state, orchestrator);
    }
    for (const segment of orchestrator.battleResolutionPresentation?.segments ?? []) {
      if (this.seen.has(segment)) continue;
      this.seen.add(segment);
      this.addTurn(state, orchestrator, segment);
    }
    // A battle that ends while the game waits for the player's command, with no turn playing out, was given up (RUN, then YES).
    const givenUp = this.waiting;
    this.boundary = orchestrator.battle?.boundary ?? null;
    this.waiting = orchestrator.battleResolutionPresentation === null && this.boundary?.kind === "decision-required" && this.boundary.request.side === "player";
    if (rules.lastBattle !== this.lastBattle) {
      this.lastBattle = rules.lastBattle;
      if (rules.lastBattle !== null && this.open !== null) {
        this.open.result = rules.lastBattle.outcome;
        this.open.endFrame = state.frame;
        if (givenUp && rules.lastBattle.outcome === "loss") this.open.forfeited = true;
        this.open = null;
      }
    }
    if (rules.lastSwap !== this.lastSwap) {
      this.lastSwap = rules.lastSwap;
      if (rules.lastSwap !== null) {
        this.record.swaps.push({
          frame: state.frame,
          afterBattle: this.record.battles.length,
          ...(rules.lastSwap.type === "accept" ? { gave: rules.lastSwap.playerPartyIndex!, took: rules.lastSwap.opponentPartyIndex! } : {}),
        });
      }
    }
  }

  private openBattle(state: EngineState, orchestrator: Orchestrator): void {
    const { rules } = orchestrator.round;
    const { currentOpponent, playerRentalRecords } = rules;
    this.open = {
      startStreak: orchestrator.config.factoryWinStreak + rules.battleIndex,
      frame: state.frame,
      endFrame: null,
      animations: state.battleSceneMode,
      opponent: {
        name: currentOpponent.trainerName ?? null,
        id: currentOpponent.id,
        ...(currentOpponent.frontierBrain === undefined ? {} : { factoryHead: currentOpponent.frontierBrain.status }),
      },
      player: (playerRentalRecords ?? []).map(recordMon),
      foe: (currentOpponent.rentalRecords ?? []).map(recordMon),
      turns: [],
      result: null,
    };
    this.record.battles.push(this.open);
  }

  private addTurn(state: EngineState, orchestrator: Orchestrator, segment: Segment): void {
    if (this.open === null) this.openBattle(state, orchestrator);
    const before = segment.beforeRules.rulesContext;
    const moves = before.battlers[0]!.moves;
    const events = segment.events.map((event) => recordEvent(event.payload)).filter((event): event is BattleRecordEvent => event !== null);
    const first = orchestrator.battleResolutionPresentation!.segments[0] === segment;
    const replacement = events.find((event) => event.type === "switch" && event.side === "player");
    // A resolution's first segment answers the player's own command. A later one is the replacement for a fainted Pokémon (the player's
    // choice too, read off the switch it made) or a turn the player had no say in (a charging or locked move going on).
    const kind: BattleRecordTurn["kind"] = first ? "command" : segment.beforeRules.phase === "forced-switch-pending" ? "replacement" : "locked";
    const choice = kind === "command"
      ? choiceName(orchestrator.battleResolutionPresentation!.sourceDecision, moves)
      : kind === "replacement" && replacement?.type === "switch" ? `switch:${replacement.to}` : null;
    const options = kind === "locked" ? null : optionsOf(this.boundary, moves);
    this.open!.turns.push({
      frame: state.frame,
      turn: before.battleTurnCounter,
      kind,
      ...(choice === null ? {} : { choice }),
      ...(options === null ? {} : { options }),
      player: recordField(before, 0),
      foe: recordField(before, 1),
      ...(before.weather === 0 ? {} : { weather: before.weather }),
      events,
    });
  }

  finish(): ChallengeRecord {
    return this.record;
  }
}
