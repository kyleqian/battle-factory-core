// ldt1: whether the state is past the draft, i.e. may run code that reads the deferred JSON (deferredData.ts). The draft is the only phase the
// library runs before that data has arrived; the first tick of anything else (the pre-battle entry, the battle, the swap, the lobby) waits for it.
// Probe-checked (tools/perf/deferredReadProbe.mjs): the tick that leaves the draft reads none of it. Not in the headless graph.
import type { EngineState } from "./core.ts";

const STAGE_FIELDS = [
  "prebattleEntry",
  "prebattleRoom",
  "battleRoom",
  "battleScene",
  "postwin",
  "battleSetup",
  "roundController",
  "stagedBattleTurn",
  "sceneOnPresentation",
  "factorySwap",
  "swapReturn",
  "factoryTerminal",
  "factoryRoundBattleOrchestrator",
  "lobbyFreeRoam",
  "lobbyAttendant",
  "lobbyNpcs",
] as const satisfies readonly (keyof EngineState)[];

export function battleDataNeeded(state: EngineState): boolean {
  for (const field of STAGE_FIELDS) if (state[field] !== null && state[field] !== undefined) return true;
  return false;
}
