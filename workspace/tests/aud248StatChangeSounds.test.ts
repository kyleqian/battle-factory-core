// aud248: General_StatsChange's SE (SE_M_STAT_INCREASE 239 / SE_M_STAT_DECREASE 245, pan SOUND_PAN_ATTACKER via BattleAnimAdjustPanning2) in both scenes.
// Fixtures are committed oracle output of tools/audio/soundEventProbe.py (Scene ON move windows that contain a stat change); needs no emulator.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick, type SoundEvent } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

interface FixtureEvent { frame: number; kind: string; id: number | null; pan: number | null; noop?: boolean }
interface Fixture {
  frames: number;
  events: FixtureEvent[];
  trace: { route: "generated-orchestrator" | "canonical-recorded"; battleScene: "on" | "off"; appStage?: { id: string; frame: number }; segments: Array<{ frames: number; buttons?: string[] }> };
}

const dir = new URL("../tools/audio/fixtures/", import.meta.url);
const isStat = (e: FixtureEvent | SoundEvent): boolean => e.kind === "se" && (e.id === 239 || e.id === 245);
const appTracePath = "../tools/compare/appTrace.ts";
const { APP_STAGES } = (await import(/* @vite-ignore */ appTracePath)) as {
  APP_STAGES: Record<string, (state: ReturnType<typeof createInitialState>) => ReturnType<typeof createInitialState>>;
};

function ourStatSes(rom: Fixture, scene: "on" | "off"): SoundEvent[] {
  const { appStage } = rom.trace;
  let state = createInitialState({ appRoute: rom.trace.route, battleScene: scene });
  if (appStage !== undefined && appStage.frame === 0) state = APP_STAGES[appStage.id]!(state);
  const events: SoundEvent[] = [];
  for (const advance of traceAdvances(rom.trace.segments)) {
    if (advance.frame > rom.frames) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    events.push(...result.events);
  }
  return events.filter(isStat);
}

// hcr2b: Scene ON stat SEs lead by 2 ticks once u > 2 (metalsound / superpower / overheat / scaryface / smokescreen -2, sweetscent -1: 0 -> -2, 12 -> 10, 9 -> 7, 14 -> 12, 0 -> -2, -1 -> -2).
// ROM frame minus our frame, per fixture window (null = we emit no stat SE there). The stat-change command starts after the move body, whose
// presentation length is not yet ROM-exact in these windows (the clock K = STATS_CHANGE_SE_AGE is exact in the ROM-aligned census seeds, docs/aud248-s11-scoreboard.md);
// the metalclaw / steelwing / silverwind / ancientpower rows come from a move's secondary effect that our presentation does not run as a stats-change command (named gap).
// ztl1: the S-lead bodies' stat SE age shift (+2: the stats-change command starts 2 rows later than the generic age assumed): agility / swordsdance / metalsound / sweetscent / scaryface / smokescreen -2 -> 0 (ROM rows: the aud242 lab fixtures' StatChangeAnimation SEs).
// A list: one residual per stat SE row (the aud242o five-turn Rollout window and the aud242q five-turn Ice Ball window, whose turn starts drift, docs/aud242-move-anim-sounds.md sections 19.2 and 21.2).
const RESIDUAL: Record<string, number | number[] | null> = {
  "aud242a-agility-player.json": 0, "aud242a-swordsdance-opponent.json": 0, "aud242c-cosmicpower-player.json": 0, "aud242c-flatter-player.json": 0,
// hsw1 + ztl1 (2026-11-23): Superpower joins shape A (body lead) and the stat SE after it moves +2: residual 10 -> 2 (ROM 498, ours 496).
  "aud242c-metalsound-opponent.json": 0, "aud242c-superpower-player.json": 0, /* spw1 (Superpower's AtkDefDown self-drop command, ROM SE 245 at 498 in this fixture): ours 496 -> 498, residual 2 -> 0 (exact) */ "aud242c-sweetscent-player.json": 0, "aud242d-calmmind-player.json": 0,
  "aud242d-metalclaw-player.json": null, "aud242d-steelwing-player.json": null, "aud242e-overheat-player.json": -1, /* lfx1: Overheat joined the lead3 shape-A class (lead 5 + tail 3 = +8): ROM 393, ours 376 -> 384; ark1: Scene ON hit -> own SAtkDown2 drop starts 8 rows later (lab ark1-ohdrop2-on SE 245 -7 -> +1): ours 386 -> 394, residual 7 -> -1 */ "aud242f-growth-player.json": -2, /* hit1: Growth's body now ends with Cmd_end's SE_M_TAKE_DOWN wait (+20, idle94 trail 19 + 1) and the trail -1 post / script-tail rows: ROM 148, ours 125 -> 150, the -2 of the other stat bodies (hcr2b) */ "aud242f-swagger-player.json": 0,
  "aud242j-silverwind-player.json": null,
  "aud242k-ancientpower-player.json": null, "aud242o-rollout5-player.json": [0, 0, 0, -2, -3], "aud242k-scaryface-player.json": 0, /* kse1: the body ends with its SE_M_STRING_SHOT2 wait (+14, ROM 278, ours 280) */ "aud242k-smokescreen-player.json": 0,
  "aud242p-flatter-player.json": 0, /* sta5: Flatter / Swagger 5 / 6 -> 0 (body lead + tail landed) */ "aud242q-iceball5-player.json": [0, 0, 0, -3, -5], // hpd5: Ice Ball audited (was 0 / 13 / 25 / 34 / 44 after hpd4, 2 / 7 / 16 / 34 / 57 before; rows 4-5 are the ROM damage rolls 40 / 89 vs the kernel 41 / 82); hpd2: -8 per chained turn (was 2 / 15 / 32 / 58 / 89); hpd4: rollout5 2/8/15/27/48 -> 0/0/0/-2/-3, iceball5 2/7/16/34/57 -> 0/13/25/34/44 (rows 2-3 away, same unaudited Ice Ball body as aud242q)
};

const names = readdirSync(dir).filter((n) => /^aud242.*\.json$/.test(n));
const fixtures = names.map((n) => [n, JSON.parse(readFileSync(new URL(n, dir), "utf8")) as Fixture] as const).filter(([, f]) => f.events.some(isStat));

describe("stat-change SEs (aud248)", () => {
  it("has fixtures covering rises and falls on both sides", () => {
    const rows = fixtures.flatMap(([, f]) => f.events.filter(isStat));
    expect(rows.some((e) => e.id === 239) && rows.some((e) => e.id === 245)).toBe(true);
    expect(rows.some((e) => e.pan === -64) && rows.some((e) => e.pan === 64)).toBe(true);
  });

  it("every fixture window has a named residual", () => {
    expect(fixtures.map(([n]) => n).sort()).toEqual(Object.keys(RESIDUAL).sort());
  });

  for (const [name, rom] of fixtures) {
    const residual = RESIDUAL[name];
    it(`${name}: ${residual === null ? "no stat SE is emitted (named gap)" : `our stat SE equals the ROM's id and pan at a ${residual} frame residual`}`, () => {
      const ours = ourStatSes(rom, rom.trace.battleScene);
      const theirs = rom.events.filter((e) => e.noop !== true && isStat(e));
      if (residual === null) {
        expect(ours).toEqual([]);
        return;
      }
      expect(ours.map((e, i) => `${e.frame + (Array.isArray(residual) ? residual[i]! : residual)}:${e.id}:${e.pan}`)).toEqual(theirs.map((e) => `${e.frame}:${e.id}:${e.pan}`));
    });
  }

  it("Scene OFF plays the stat SE too (the stat-change animation runs in both scenes)", () => {
    const rom = fixtures.find(([n]) => RESIDUAL[n] !== null)![1];
    expect(ourStatSes(rom, "off").length).toBeGreaterThan(0);
  });
});
