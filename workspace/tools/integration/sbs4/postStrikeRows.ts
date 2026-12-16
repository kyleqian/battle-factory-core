import "../../../src/engine/monPicPixelsInstall.ts";
import { createHash } from "node:crypto";
import { createBattleResolutionPresentationRenderView } from "../../../src/engine/battleResolutionPresentationRender.ts";
import { renderBattleResolutionLiveView } from "../../../src/engine/battleScene.ts";
import { applyLiveBattlerX2Event, LIVE_BATTLER_X2_IDLE, type LiveBattlerX2History } from "../../../src/engine/liveBattlerX2History.ts";
import speciesStats from "../../../src/data/gen/species-stats.json" with { type: "json" };

// sbs4: the rows AFTER the Skull Bash strike body, up to the next body: production's ordinary / hit-blink rows (the rows the live
// renderer draws once the strike body has ended) against the ROM frames. Only the battler x2 history (liveBattlerX2History.ts) differs.
export type PostStrikeSpec = Readonly<{
  name: string;
  player: Readonly<{ species: string; name: string; hp: number; maxHp: number }>;
  opponent: Readonly<{ species: string; name: string; hp: number; maxHp: number }>;
  lines: readonly [string, string];
  /** The events before the strike: [moveId, attacker side, turn] bodies, in order (the production tracker derives the state). */
  bodies: readonly (readonly [number, "player" | "opponent", number])[];
  /** The ROM frame of the first row after the strike body, the last row before the next body, the first hit-blink row (d = 0). */
  firstFrame: number;
  lastFrame: number;
  blinkStart: number;
  /** The hit-animation's target battler (0 player, 1 opponent). */
  hitSide: 0 | 1;
  /** Rows up to here (inclusive) also compare the full frame (before the target's HP drain starts). */
  fullFrameThrough: number;
}>;

const PRE = [[130, "player", 0], [33, "opponent", 0], [130, "player", 1]] as const;
const PRE_OPP = [[130, "opponent", 0], [33, "player", 0], [130, "opponent", 1]] as const;
export const POST_STRIKE_SPECS: readonly PostStrikeSpec[] = Object.freeze([
  { name: "player-surskit-opponent-onix", player: { species: "SURSKIT", name: "SURSKIT", hp: 103, maxHp: 115 }, opponent: { species: "ONIX", name: "ONIX", hp: 110, maxHp: 110 },
    lines: ["SURSKIT used", "SKULL BASH!"], bodies: PRE, firstFrame: 775, lastFrame: 956, blinkStart: 780, hitSide: 1, fullFrameThrough: 814 },
  { name: "opponent-surskit-player-onix", player: { species: "ONIX", name: "ONIX", hp: 110, maxHp: 110 }, opponent: { species: "SURSKIT", name: "SURSKIT", hp: 103, maxHp: 115 },
    lines: ["Foe SURSKIT used", "SKULL BASH!"], bodies: PRE_OPP, firstFrame: 1248, lastFrame: 1426, blinkStart: 1254, hitSide: 0, fullFrameThrough: 0 },
  { name: "opponent-onix-player-onix", player: { species: "ONIX", name: "ONIX", hp: 110, maxHp: 110 }, opponent: { species: "ONIX", name: "ONIX", hp: 110, maxHp: 110 },
    lines: ["Foe ONIX used", "SKULL BASH!"], bodies: PRE_OPP, firstFrame: 1246, lastFrame: 1425, blinkStart: 1251, hitSide: 0, fullFrameThrough: 0 },
]);

const id = (n: string): number => {
  const row = (speciesStats as { species: { name: string; id: number }[] }).species.find((s) => s.name === `SPECIES_${n}`);
  if (row === undefined) throw new Error(`unknown species ${n}`);
  return row.id;
};
const make = (b: 0 | 1, m: PostStrikeSpec["player"], hp: number) => Object.freeze({
  species: id(m.species), name: m.name, side: b === 0 ? "player" as const : "trainer" as const, battler: b, partyIndex: 0 as const,
  level: 50, hp, maxHP: m.maxHp, gender: "male" as const, status: "none" as const,
  moveIds: [0, 0, 0, 0] as const, currentPP: [0, 0, 0, 0] as const, ppBonuses: 0,
});

/** The production tracker's history after the strike (the spec's bodies, then the strike itself). */
export function historyAfterStrike(spec: PostStrikeSpec, attackerSide: "player" | "opponent"): LiveBattlerX2History {
  let history = LIVE_BATTLER_X2_IDLE;
  for (const [moveId, side, turn] of spec.bodies) history = applyLiveBattlerX2Event(history, { kind: "move-body", moveId, attackerSide: side, turn });
  return history;
}

/** d = the hit-blink row (null: an ordinary message row). */
export function renderPostStrikeRow(spec: PostStrikeSpec, history: LiveBattlerX2History | undefined, d: number | null): Uint8Array {
  const field = Object.freeze({ player: make(0, spec.player, spec.player.hp), opponent: make(1, spec.opponent, spec.opponent.hp) });
  const commands: unknown[] = [Object.freeze({ type: "message", eventSequence: 1, lines: spec.lines, advance: "automatic", noCursor: false, timing: { minimumFrames: 1, holdFrames: 0 } })];
  if (d !== null) commands.push(Object.freeze({ type: "hit-animation", eventSequence: 2, battler: spec.hitSide, timing: { firstDisplayedAge: 0 } }));
  const state = {
    field, segments: [{ field, beforeRules: null, afterRules: null, events: [], commands }], segmentIndex: 0, commandIndex: d === null ? 0 : 1,
    lifecycle: { phase: "presenting", phaseElapsed: d === null ? 40 : d }, confirmHandoff: null, opponentTrainer: null,
    sourceDecision: { kind: "use-move" }, fadeTick: 0, ...(history === undefined ? {} : { liveOrdinaryBattlerX2History: history }),
  };
  const fb = new Uint8Array(240 * 160 * 4);
  renderBattleResolutionLiveView(fb, createBattleResolutionPresentationRenderView(state as never));
  return fb;
}

export const RECTS = Object.freeze({ opponent: [136, 0, 216, 76], player: [24, 56, 120, 112] } as const);
export type RectName = keyof typeof RECTS;
const px = (rgb: Uint8Array, stride: number, x: number, y: number): [number, number, number] => [rgb[(y * 240 + x) * stride], rgb[(y * 240 + x) * stride + 1], rgb[(y * 240 + x) * stride + 2]];

/** sha256 of the rect's RGB triples (ROM frame: stride 3; live framebuffer: stride 4). */
export function rectHash(rgb: Uint8Array, stride: 3 | 4, rect: readonly [number, number, number, number]): string {
  const h = createHash("sha256");
  for (let y = rect[1]; y < rect[3]; y++) for (let x = rect[0]; x < rect[2]; x++) h.update(Uint8Array.from(px(rgb, stride, x, y)));
  return h.digest("hex");
}
export function diffPixels(rom: Uint8Array, live: Uint8Array, rect: readonly [number, number, number, number] = [0, 0, 240, 160]): number {
  let n = 0;
  for (let y = rect[1]; y < rect[3]; y++) for (let x = rect[0]; x < rect[2]; x++) {
    const a = px(rom, 3, x, y), b = px(live, 4, x, y);
    if (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2]) n++;
  }
  return n;
}
export const blinkAge = (spec: PostStrikeSpec, frame: number): number | null => frame >= spec.blinkStart && frame - spec.blinkStart <= 33 ? frame - spec.blinkStart : null;
