export const BUDGET_MS: number;
export interface CostSummary {
  frames: number;
  meanMs: number | null;
  p50: number | null;
  p95: number | null;
  p99: number | null;
  max: number | null;
  over: number;
  overShare: number | null;
  overMs: number;
}
export interface StateRank {
  label: string;
  frames: number;
  over: number;
  overMs: number;
  p95: number | null;
  max: number | null;
}
export function percentile(sortedAscending: ArrayLike<number>, p: number): number | null;
export function median(values: readonly (number | null | undefined)[]): number | null;
export function summarizeCosts(costs: ArrayLike<number>, budget?: number): CostSummary;
export function rankStates(frames: readonly { cost: number; label: string }[], budget?: number): StateRank[];
export function medianRanking(rankings: readonly (readonly StateRank[])[]): StateRank[];
export function prettyLabel(label: string, moveNames?: Record<number, string>): string;
export function parseSeeds(text: string): number[];
export function parseScenes(text: string): string[];
export function toSegments(perFrameButtons: readonly (readonly string[])[]): { frames: number; buttons: string[] }[];
export function tracesAgree(input: readonly { frames: number; buttons: readonly string[] }[], played: readonly { frames: number; buttons: readonly string[] }[]): { ok: boolean; [key: string]: unknown };
