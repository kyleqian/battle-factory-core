// rsp9: the first battle turn's tick runs cold code (V8 lazy compile, first call of the resolution and projection paths). These steps run one scratch
// battle up to its first resolution so the browser library (src/lib.ts) can pay that in the idle of the draft.
//
// Nothing here is shared with a session: the scratch round has its own rngValue, its own parties and its own state objects, all dropped when the
// last step ends, and none of it is installed anywhere. The only module state a resolution reaches is pure memos (frozen results keyed by their
// whole input: the program, the handler table, trainer presentations, frozen-state WeakSets, Shell Bell timings, sprite-order plans) which give the
// same value warm or cold. It never runs inside a sound collector, so no sound scheduler entry is made (tests/rsp9ResolutionWarmUp.test.ts pins this).
import type { GbaButton } from "../input.ts";
import {
  advanceFactoryRoundBattleCommand,
  advanceFactoryRoundPresentation,
  completeFactoryRoundPresentation,
  createFactoryRoundBattleOrchestrator,
  submitFactoryRoundPlayerDecision,
  type FactoryRoundBattleOrchestratorState,
} from "./factoryRoundBattleOrchestrator.ts";

const SCRATCH_RNG_VALUE = 4;
const SCRATCH_PLAYER_TRAINER_ID = 0x89ab_cdef;
const A_EDGE: ReadonlySet<GbaButton> = new Set<GbaButton>(["A"]);
const NO_KEYS: ReadonlySet<GbaButton> = new Set<GbaButton>();
const COMMAND_PHASE_BUDGET = 64;

/** One fresh set of steps per call (the scratch state lives in the closure); run them in order, each as its own task. */
export function createBattleResolutionWarmUpSteps(scene: "on" | "off"): readonly (() => void)[] {
  let state: FactoryRoundBattleOrchestratorState | null = null;
  const current = (): FactoryRoundBattleOrchestratorState => {
    if (state === null) throw new Error("battle resolution warm-up: step order");
    return state;
  };
  const toPhase = (phase: string): void => {
    for (let budget = 0; budget < COMMAND_PHASE_BUDGET && current().battleCommandPresentation?.lifecycle.phase !== phase; budget += 1) {
      state = advanceFactoryRoundBattleCommand(current(), NO_KEYS);
    }
  };
  return Object.freeze([
    () => {
      state = createFactoryRoundBattleOrchestrator({
        id: "rsp9-scratch",
        battleScene: scene,
        rngValue: SCRATCH_RNG_VALUE,
        factoryWinStreak: 0,
        playerTrainerId: SCRATCH_PLAYER_TRAINER_ID,
        battleTowerLevel50WinStreak: 0,
        facilityState: { rentsCount: 0 },
        rentals: { type: "generateInitial", selectedRentalIndexes: [0, 1, 2] },
      });
    },
    () => {
      const created = current();
      const command = created.round.presentation?.command;
      if (command === undefined) throw new Error("battle resolution warm-up: no presentation command");
      state = advanceFactoryRoundPresentation(completeFactoryRoundPresentation(created, { commandId: command.commandId }));
    },
    () => {
      toPhase("action-menu");
      state = advanceFactoryRoundBattleCommand(current(), A_EDGE);
      toPhase("fight-menu");
    },
    () => {
      // The decision the A edge below submits, resolved once to a result nobody keeps: the kernel half of the first turn on its own.
      const boundary = current().battle?.boundary;
      if (boundary?.kind !== "decision-required") throw new Error("battle resolution warm-up: no command boundary");
      const decision = boundary.request.kind === "command" ? boundary.request.legalDecisions.find((entry) => entry.kind === "use-move") : undefined;
      if (decision === undefined) throw new Error("battle resolution warm-up: no move");
      submitFactoryRoundPlayerDecision(current(), decision);
    },
    () => {
      state = advanceFactoryRoundBattleCommand(current(), A_EDGE);
      if (state.battleResolutionPresentation === null) throw new Error("battle resolution warm-up: no resolution");
      state = null;
    },
  ]);
}
