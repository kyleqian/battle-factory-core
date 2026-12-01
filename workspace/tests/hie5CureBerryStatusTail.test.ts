// hie5 (ISSUES #220): a cure berry's General_HeldItemEffect starts inside the preceding 32-frame status command, so the status command's
// last rows already draw its first ages (battleResolutionPresentationRender.ts); no command, length or row moves.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { createBattleResolutionPresentationRenderView } from "../src/engine/battleResolutionPresentationRender.ts";

type Row = { type: string; index: number; elapsed: number; effect: { type: string; age?: number; battler?: number; battlerX2Input?: unknown } | null; length: number };

async function cureBerryRows(id: string): Promise<{ status: Row[]; held: Row[]; otherStatus: Row[] }> {
  const appTracePath = "../tools/compare/appTrace.ts";
  const { applyTraceStage } = (await import(/* @vite-ignore */ appTracePath)) as { applyTraceStage: (trace: unknown, state: never) => never };
  const trace = JSON.parse(readFileSync(new URL(`../tools/compare/traces/${id}.json`, import.meta.url), "utf8"));
  let state: ReturnType<typeof createInitialState> = createInitialState({ appRoute: trace.appRoute, battleScene: "on" });
  state = applyTraceStage(trace, state as never) as never;
  const out = { status: [] as Row[], held: [] as Row[], otherStatus: [] as Row[] };
  for (const advance of traceAdvances(trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    if (!resolution) continue;
    const commands = resolution.segments[resolution.segmentIndex ?? 0]!.commands;
    const command = commands[resolution.commandIndex];
    if (command === undefined || resolution.lifecycle.phase !== "presenting") continue;
    const next = commands[resolution.commandIndex + 1];
    const heldNext = next?.type === "general-animation" && next.animation === "HELD_ITEM_EFFECT";
    const row = {
      type: command.type, index: resolution.commandIndex, elapsed: resolution.lifecycle.phaseElapsed,
      effect: createBattleResolutionPresentationRenderView(resolution).effect as Row["effect"],
      length: (command as { timing: { minimumFrames: number } }).timing.minimumFrames,
    };
    if (command.type === "status") (heldNext ? out.status : out.otherStatus).push(row);
    else if (command.type === "general-animation" && command.animation === "HELD_ITEM_EFFECT") out.held.push(row);
  }
  return out;
}

describe("hie5: the cure berry animation starts inside the preceding status command", () => {
  for (const [id, battler] of [["hie1-cheri-on", 0], ["cbr1-tw-cheri-on", 1], ["cbr1-tw-lum-f-on", 0]] as const) {
    it(`${id}: the last status rows draw ages 1..13 (the held-item command starts at age 14), earlier rows and other status commands keep the status effect`, async () => {
      const rows = await cureBerryRows(id);
      expect(rows.status.length).toBeGreaterThan(0);
      const length = rows.status[0]!.length;
      expect(length).toBe(32);
      const held = rows.held[0]!;
      const startAge = (held.effect as { age: number }).age;
      expect(startAge).toBe(14);
      for (const row of rows.status) {
        const age = row.elapsed - length + startAge;
        if (age >= 1) {
          expect(row.effect, `${id} status row ${row.elapsed}`).toMatchObject({ type: "general-animation", animation: "HELD_ITEM_EFFECT", battler, age });
        } else {
          expect(row.effect?.type, `${id} status row ${row.elapsed}`).toBe("status");
        }
      }
      expect(rows.status.filter((row) => row.effect?.type === "general-animation").map((row) => (row.effect as { age: number }).age)).toEqual(
        Array.from({ length: startAge - 1 }, (_, index) => index + 1),
      );
      for (const row of rows.otherStatus) expect(row.effect?.type).toBe("status");
      if (battler === 1) expect(rows.status.at(-1)!.effect!.battlerX2Input).toBeDefined();
    }, 120000);
  }
});
