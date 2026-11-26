// sac2 (docs/aud251-s11-scoreboard-refresh.md "sac2"): Scene ON, a turn that opens with the asleep head ("is fast asleep!") waits u - 2 rows (u = the print's instructionExecution)
// before the print / SE 197, so the status animation's SE is on the ROM row for every effect script entry. ROM rows = labCompare on tools/integration/sac2/makeLabs.py labs
// (damage-free: Snorlax Spores the faster Jolteon, which then uses Rain Dance u 2 / Double Team u 3 / Swords Dance u 4): the first turn-2 SE 197 at ROM frames 1568 / 1569 / 1570.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine) => Engine };

function firstSeAfter(lab: string, id: number, after: number): number {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }));
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const event of result.events) if (event.kind === "se" && event.id === id && event.frame > after) return event.frame;
  }
  throw new Error(`${lab}: no SE ${id}`);
}

describe("Scene ON asleep head SE 197 (sac2)", () => {
  const pins: Array<[string, number]> = [
    ["sac2-asleep-raindance-on", 1568],
    ["sac2-asleep-doubleteam-on", 1569],
    ["sac2-asleep-swordsdance-on", 1570],
  ];
  for (const [lab, rom] of pins) {
    it(`${lab}: the asleep head's SE 197 on ROM frame ${rom}`, { timeout: 120_000 }, () => {
      expect(firstSeAfter(lab, 197, 1000)).toBe(rom);
    });
  }
});

// sac2 (b): the held-item heal after Confuse Ray. The engine's confusion print command already spends the 3 rows before MoveEnd (mtl1), so the item animation's lead does not count them again:
// ROM sac2-heal-confuseray-foe-on status SE 176 713 -> Leftovers SE 152 922 (209 rows; the engine's own +1 on the confusion head is not this chain's), was 213 (+4).
describe("Scene ON Leftovers heal after Confuse Ray (sac2)", () => {
  it("SE 152 follows the confusion status SE 176 by the ROM's 209 rows", { timeout: 120_000 }, () => {
    const lab = "sac2-heal-confuseray-foe-on";
    expect(firstSeAfter(lab, 152, 800) - firstSeAfter(lab, 176, 700)).toBe(922 - 713);
  });
});

// sac2 (b): a cure berry after Confuse Ray (T2X s3686 d5): the berry's animation script is reached at MoveEnd + 5, not Leftovers' + 11 (ROM labs sac2-berry-{persim,lum}-confuseray-foe-on: SE 176 713 -> SE 152 916 = 203 rows;
// Lum's status command spends one row more in the engine, 204; was 209 / 210).
describe("Scene ON cure berry after Confuse Ray (sac2)", () => {
  for (const [lab, rows] of [["sac2-berry-persim-confuseray-foe-on", 916 - 713], ["sac2-berry-lum-confuseray-foe-on", 916 - 713 + 1]] as const) {
    it(`${lab}: SE 152 follows the confusion status SE 176 by ${rows} rows`, { timeout: 120_000 }, () => {
      expect(firstSeAfter(lab, 152, 800) - firstSeAfter(lab, 176, 700)).toBe(rows);
    });
  }
});
