// rht3 (docs/parity-mac/round-hunt-20261204.md): the pure half of the round replay's RNG alignment (soundCensusRomReplay.ts `alignedPlay`).
// No emulator and no CLI: tests/romReplayAlignment.test.ts imports it.
import { evaluateFactoryAiSwitchPolicy } from "../../src/engine/factoryAiSwitchPolicy.ts";
import { battlerMoveSelectionIsForced } from "../../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { advanceRngValue } from "../../src/engine/rng.ts";

export type AlignCandidate = {
  k: number; j: number; fresh: number;
  // the old check: four consecutive values of the sims appear somewhere among the j forward draws from the engine's menu rng
  verified: boolean;
  // the strict check: the engine's own turn-1 sims equal the ROM's exactly; null = not assessable (no ROM sims, or the engine's AI makes no move choice)
  strict: boolean | null;
  engineSims: number[] | null;
};
export type AlignPath = "known" | "strict" | "fallback-verified" | "fallback-first" | "no-reference";

// The engine's turn-1 `100 - Random() % 16` draws (BattleAI_SetupAIData, battle_ai_script_commands.c:341) from its action-menu state: the opponent controller's
// AI_TrySwitchOrUseItem draws first (the engine's own switch policy, the same function the live driver runs), then the four sims, with the turn number
// already drawn at the turn boundary. null when the engine's AI switches or has a forced move (no sims drawn).
export function engineTurn1AiSims(rules: any, rng: { value: number; calls: number }): number[] | null {
  const policy = evaluateFactoryAiSwitchPolicy({ rules, rng });
  if (policy.selectedPartyIndex !== null || battlerMoveSelectionIsForced(rules, 1)) return null;
  const sims: number[] = [];
  for (let i = 0, x = policy.rng.value; i < 4; i += 1) { x = advanceRngValue(x); sims.push(100 - ((x >>> 16) % 16)); }
  return sims;
}

export function simsLookVerified(sim: readonly number[] | null, menuRng: number, draws: number): boolean {
  if (sim === null) return false;
  const values: number[] = []; for (let i = 0, x = menuRng; i < draws; i += 1) { x = advanceRngValue(x); values.push(100 - ((x >>> 16) % 16)); }
  for (let at = 0; at + 4 <= values.length; at += 1) if (sim.every((v, i) => values[at + i] === v)) return true;
  return false;
}

export function strictSims(sim: readonly number[] | null, engineSims: readonly number[] | null): boolean | null {
  if (sim === null) return null;
  return engineSims !== null && engineSims.length === sim.length && sim.every((v, i) => engineSims[i] === v);
}

// Which candidate the replay plays. `candidates` are in k order. A strict candidate wins (the first in k order); without one (older setups, a turn-1 AI switch,
// or no k whose sims agree) the old rule: the first loosely verified, else the first turn-number hit. `path` says which rule decided.
export function chooseAlignment<C extends { strict: boolean | null; verified: boolean }>(candidates: readonly C[], hasReference: boolean): { chosen: C; path: AlignPath } | null {
  if (candidates.length === 0) return null;
  const strict = candidates.find((c) => c.strict === true);
  if (strict !== undefined) return { chosen: strict, path: "strict" };
  if (!hasReference) return { chosen: candidates[0]!, path: "no-reference" };
  const verified = candidates.find((c) => c.verified);
  return verified !== undefined ? { chosen: verified, path: "fallback-verified" } : { chosen: candidates[0]!, path: "fallback-first" };
}
