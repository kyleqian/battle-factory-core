// @pokebench/factory/headless — no DOM, no canvas, no sprite / tile assets. Mirrors src/factoryContract.ts.
import type { BattleScene, FactoryFrontierRecord, FactoryLobbyMode, TraceSegment } from "./index.js";

export type { BattleScene, FactoryFrontierRecord, FactoryLobbyMode, GbaButton, TraceSegment } from "./index.js";

export interface ReplayBattle {
  result: "win" | "loss";
  streak: number;
  frame: number;
}

export interface ReplayResult {
  frames: number;
  streak: number;
  ended: "loss" | "retire" | null;
  battles: ReplayBattle[];
  /** The kernel-events digest the census computes (sha256 hex, 16 chars). */
  digest: string;
  /** The save's Factory record at the end of the replay (the start record plus what the challenge earned): what the server keeps. */
  frontier: FactoryFrontierRecord;
  /** opt1: the Battle Points this challenge's finished rounds awarded. */
  battlePoints: number;
  /** opt1: only with `record: true`. */
  record?: ChallengeRecord;
}

// opt1: the readable record `replayChallenge({ record: true })` adds to its result (src/battleRecord.ts). Names have no prefix ("THUNDERBOLT").
export type BattleRecordSide = "player" | "foe";

export interface BattleRecordMon {
  /** The rental set number (gBattleFrontierMons). */
  set: number;
  species: string;
  level: number;
  nature: string;
  ability: string;
  item: string;
  /** The one IV all six stats have. */
  ivs: number;
  moves: string[];
}

/** One side of the field before a decision. `pp` and `stages` (changes from 0) are the active Pokémon's. */
export interface BattleRecordField {
  active: number;
  party: { hp: number; maxHp: number; status?: string }[];
  pp: number[];
  stages?: Record<string, number>;
}

export type BattleRecordEvent =
  | { type: "move"; side: BattleRecordSide | null; move: string }
  | { type: "message"; id: string }
  | { type: "hp"; side: BattleRecordSide | null; from: number; to: number }
  | { type: "stage"; side: BattleRecordSide | null; stat: string; from: number; to: number }
  | { type: "status"; side: BattleRecordSide | null; status: string | null }
  | { type: "item-used"; side: BattleRecordSide | null }
  | { type: "faint"; side: BattleRecordSide | null }
  | { type: "switch"; side: BattleRecordSide; from: number; to: number };

export interface BattleRecordTurn {
  /** The frame the choice was made on (trace frame). */
  frame: number;
  /** The battle's own turn counter (0 = the first turn). */
  turn: number;
  /** "command": the player's choice. "replacement": after a faint. "locked": the player had no choice (a charging or locked move). */
  kind: "command" | "replacement" | "locked";
  /** A move's name, or `switch:<party place>`. */
  choice?: string;
  /** Everything the player could have chosen, in the same words. */
  options?: string[];
  player: BattleRecordField;
  foe: BattleRecordField;
  /** The game's weather bits (absent = none). */
  weather?: number;
  events: BattleRecordEvent[];
}

export interface BattleRecord {
  /** The win streak going into the battle. */
  startStreak: number;
  frame: number;
  endFrame: number | null;
  animations: BattleScene;
  opponent: { name: string | null; id: string; factoryHead?: string };
  player: BattleRecordMon[];
  foe: BattleRecordMon[];
  turns: BattleRecordTurn[];
  /** null: the record ends inside this battle. */
  result: "win" | "loss" | null;
  /** The player gave this battle up (RUN); `turns` is empty when that was before any move. */
  forfeited?: true;
}

export interface ChallengeRecord {
  version: 1;
  /** Each draft's six and the three picked, in pick order. */
  drafts: { frame: number; streak: number; offered: BattleRecordMon[]; picked: number[] }[];
  battles: BattleRecord[];
  /** Each swap question's answer: the party places given and taken; without them, declined. `afterBattle` counts battles from 1. */
  swaps: { frame: number; afterBattle: number; gave?: number; took?: number }[];
}

export interface ReplayOptions {
  battleScene: BattleScene;
  gameplaySeed?: number;
  presentationSeed?: number;
  /** Same as `FactoryGameOptions.start`: the trace replays only with the start it was played from. */
  start?: "draft" | "after-save";
  /** Same as `FactoryGameOptions.frontier`: the trace replays only with the record it was played from. */
  frontier?: FactoryFrontierRecord;
  /** Same as `FactoryGameOptions.lobby`: the trace replays only with the Lobby mode it was played with. */
  lobby?: FactoryLobbyMode;
  /** opt1: also return a readable record of the drafts, battles and swaps (`ReplayResult.record`). */
  record?: boolean;
  segments: TraceSegment[];
}

export declare const ENGINE_BUILD: string;
export declare function replayChallenge(options: ReplayOptions): ReplayResult;
