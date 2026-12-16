// rsp10: the first use of a move's animation in Scene ON runs cold code (V8 lazy compile and first JIT of the move's render function and timeline
// module, first-use memo builds). These jobs render a few ages of each move the battle's parties know into a scratch framebuffer, with a scratch
// presentation state, so the browser library (src/lib.ts) can pay that in the idle of the battle intro.
//
// Nothing here is shared with the session: the framebuffer, the palette host, the allocator provider, the presentation RNG host and the displayed
// field are fresh per job, built from the party records (read only); no result is installed anywhere. It never runs inside a sound collector,
// never calls the live renderer (so the live* draw flags stay untouched) and never records a contained error or a draw record. The only module
// state it reaches is pure memos (tests/rsp10MoveRenderWarmUp.test.ts pins the frame-by-frame equality; docs/pft2-phone-frame-time.md lists them).
import movesData from "../data/gen/moves.json" with { type: "json" };
import type { EngineState } from "./core.ts";
import { neededMoveIds, type AnimAssetMoveTable } from "./animAssetNeeds.ts";
import { renderSceneOnMovePresentation } from "./battleScene.ts";
import { battleCommandFieldBattlerFromPartyMember } from "./battleCommandPresentation.ts";
import type { BattleMoveAnimationRequest } from "./battleMoveAnimation.ts";
import type { BattleResolutionDisplayedField } from "./battleResolutionPresentation.ts";
import { createKnownEntrySpriteAllocatorProvider } from "./knownEntrySpriteAllocator.ts";
import { liveMoveAnimationDuration, liveMoveAnimationPresentation } from "./liveMoveAnimation.ts";
import { createLiveMovePaletteHost, prepareLiveMovePalette } from "./liveMoveAnimationPalette.ts";
import { activateLiveMovePresentationRng } from "./liveMovePresentationRng.ts";
import { prepareLiveMoveSpriteAllocator } from "./liveMoveSpriteAllocator.ts";
import { createPresentationRngHost, DEFAULT_PRESENTATION_RNG_SEED } from "./presentationRngHost.ts";
import { KNOWN_ENTRY_FIRST_ACTION_FREE_ORDER } from "./spriteOrderProvider.ts";

export type MoveRenderWarmUpJob = Readonly<{
  moveId: number;
  /** The animation asset files the move reads (names without `.json`) that the store knows; load them before `run`. */
  assets: readonly string[];
  run: () => void;
}>;

type Party = readonly Readonly<{ moves: readonly number[] }>[];
type Rules = Readonly<{
  playerKernelParty: Parameters<typeof battleCommandFieldBattlerFromPartyMember>[3][] & Party;
  currentOpponent: Readonly<{ rentalRecords: readonly Readonly<{ member: Parameters<typeof battleCommandFieldBattlerFromPartyMember>[3] & Party[number] }>[] }>;
}>;

const MOVE_ROWS = (movesData as unknown as { moves: readonly Readonly<{ power?: number }>[] }).moves;
const SCRATCH_PRESENTATION_KEY = "move:1:0:0";
const SPARSE_AGE_STEPS = 8;
const FIRST_AGES = [0, 1, 2] as const;

function knows(party: Party, moveId: number): boolean {
  return party.some((member) => member.moves.includes(moveId));
}

function agesOf(duration: number): readonly number[] {
  const ages = new Set<number>();
  for (const age of FIRST_AGES) if (age < duration) ages.add(age);
  for (let step = 1; step < SPARSE_AGE_STEPS; step += 1) ages.add(Math.floor((duration * step) / SPARSE_AGE_STEPS));
  ages.add(duration - 1);
  return [...ages].filter((age) => age >= 0 && age < duration).sort((a, b) => a - b);
}

function scratchRender(request: BattleMoveAnimationRequest, field: BattleResolutionDisplayedField): void {
  const duration = liveMoveAnimationDuration(request, field);
  if (duration === null) return;
  const framebuffer = new Uint8Array(240 * 160 * 4);
  const palette = prepareLiveMovePalette(createLiveMovePaletteHost(), request).input;
  const allocator = prepareLiveMoveSpriteAllocator(createKnownEntrySpriteAllocatorProvider("ordinary-factory").firstMove, request).input;
  const order = Object.freeze({ known: true as const, free: KNOWN_ENTRY_FIRST_ACTION_FREE_ORDER, firstBody: true as const });
  const words = Object.freeze({
    host: activateLiveMovePresentationRng(createPresentationRngHost(DEFAULT_PRESENTATION_RNG_SEED, 0), request, SCRATCH_PRESENTATION_KEY),
    key: SCRATCH_PRESENTATION_KEY,
  });
  for (const age of agesOf(duration)) {
    const presentation = liveMoveAnimationPresentation(request, field, age, palette, allocator, order, words)
      ?? liveMoveAnimationPresentation(request, field, age, undefined, undefined, undefined, words);
    if (presentation !== null) renderSceneOnMovePresentation(framebuffer, presentation, true);
  }
}

/** Renders the sparse ages of `moveId` once per attacker side into scratch state; `field` is only read. */
export function warmUpMoveRender(moveId: number, attackers: readonly (0 | 1)[], field: BattleResolutionDisplayedField): void {
  const power = MOVE_ROWS[moveId]?.power ?? 0;
  for (const attacker of attackers) {
    scratchRender(Object.freeze({ moveId, turn: 0, power, damage: 30, friendship: 70, multihit: 0, attacker, target: attacker === 0 ? 1 : 0 }), field);
  }
}

/**
 * One job per move id the battle's parties know that is not in `done` (a job adds its id to `done` when it starts). Empty outside a Scene ON battle
 * intro (the parties exist, the battle does not yet), so empty once the first command menu or resolution exists. Moves of the leads come first. The leads of both parties form the displayed field.
 */
export function planMoveRenderWarmUp(
  state: EngineState, table: AnimAssetMoveTable, has: (name: string) => boolean, done: Set<number>,
): readonly MoveRenderWarmUpJob[] {
  if (state.battleSceneMode !== "on") return [];
  const orchestrator = state.factoryRoundBattleOrchestrator;
  if (orchestrator === null || orchestrator.battle != null || orchestrator.battleResolutionPresentation != null) return [];
  const rules = orchestrator.round?.rules as unknown as Rules | undefined;
  const playerLead = rules?.playerKernelParty?.[0];
  const opponentLead = rules?.currentOpponent?.rentalRecords?.[0]?.member;
  if (rules === undefined || playerLead === undefined || opponentLead === undefined) return [];
  const playerParty: Party = rules.playerKernelParty;
  const opponentParty: Party = rules.currentOpponent.rentalRecords.map((record) => record.member);
  const jobs: MoveRenderWarmUpJob[] = [];
  let field: BattleResolutionDisplayedField | undefined;
  const displayedField = (): BattleResolutionDisplayedField => {
    field ??= Object.freeze({
      player: battleCommandFieldBattlerFromPartyMember("player", 0, 0, playerLead),
      opponent: battleCommandFieldBattlerFromPartyMember("trainer", 1, 0, opponentLead),
    });
    return field;
  };
  for (const moveId of neededMoveIds(state)) {
    if (done.has(moveId)) continue;
    const row = MOVE_ROWS[moveId];
    if (row === undefined) continue;
    const attackers = ([0, 1] as const).filter((side) => knows(side === 0 ? playerParty : opponentParty, moveId));
    if (attackers.length === 0) continue;
    jobs.push(Object.freeze({
      moveId,
      assets: Object.freeze((table.byMove[moveId] ?? []).filter(has)),
      run: () => {
        done.add(moveId);
        warmUpMoveRender(moveId, attackers, displayedField());
      },
    }));
  }
  const leadMoves = new Set([...playerLead.moves, ...opponentLead.moves]);
  return Object.freeze(jobs.sort((a, b) => Number(!leadMoves.has(a.moveId)) - Number(!leadMoves.has(b.moveId))));
}
