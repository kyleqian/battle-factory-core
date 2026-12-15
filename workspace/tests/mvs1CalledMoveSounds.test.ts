// mvs1 (docs/mvs1-called-move-sounds.md): the frame catcher's fcm1 findings 5-7 (docs/fcm1-catcher-sweep.md).
//  5. Will-O-Wisp played none of the 15 SE_M_FLAME_WHEELs its first orb plays itself (AnimWillOWispOrb_Step, battle_anim_fire.c:1166-1186).
//  7. Scene OFF: a Substitute (or Transform) played no sound: Cmd_attackanimation animates both under HITMARKER_NO_ANIMATIONS (battle_script_commands.c:1748),
//     and the emitter skipped every body under it. Substitute's AnimTask_MonToSubstituteDoll SE_M_BUBBLE2 rows were missing in both scenes.
// The Substitute, Transform and Will-O-Wisp bodies use the ROM script's clock: script row 0 on command row seGate + lead + 4.
// ROM ground truth: tools/audio/fixtures/aud260-willowisp-*.json, mvs1-{substitute,transform}-*.json (soundEventProbe labs, tools/integration/mvs1Labs.py)
// and the frame catcher's ROM run s36-off-ws (its METRONOME -> SUBSTITUTE is staged below with a kernel seed that calls SUBSTITUTE).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick, type SoundEvent } from "../src/audio/soundEvents.ts";
import { createInitialState, render, tick } from "../src/engine/core.ts";
import { moveAnimOpRows, variantOf } from "../src/engine/moveAnimSounds.ts";
import { installBundledMonPicPixels } from "../src/engine/monPicPixelsInstall.ts";
import { currentCommandField, moveAnimationScriptStartRow } from "../src/engine/battleResolutionPresentationRender.ts";
import { liveMoveAnimationDuration } from "../src/engine/liveMoveAnimation.ts";
import timing from "../src/data/gen/anim-sound-timing.json" with { type: "json" };
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { censusDeal } from "../tools/integration/censusRound.ts";
import {
  advanceFactoryRoundBattleCommand, advanceFactoryRoundBattleResolution, advanceFactoryRoundBattleStartIntro, beginFactoryRoundBattleStartIntro,
  createFactoryRoundBattleOrchestrator, type FactoryRoundBattleOrchestratorState,
} from "../src/engine/factoryRoundBattleOrchestrator.ts";
import { emitMoveAnimSounds } from "../src/engine/moveAnimSounds.ts";
import { PARTY_LIST_INPUT_ELAPSED } from "../src/engine/partySelect.ts";
import { NO_MOVES_MESSAGE_HOLD_AT } from "../src/engine/battleCommandPresentation.ts";
import type { GbaButton } from "../src/input.ts";

installBundledMonPicPixels();

interface FixtureEvent { frame: number; kind: string; id: number | null; pan: number | null; noop?: boolean }
interface Fixture { frames: number; events: FixtureEvent[]; trace: { route: "generated-orchestrator" | "canonical-recorded"; battleScene: "on" | "off"; appStage?: { id: string; frame: number }; segments: Array<{ frames: number; buttons?: string[] }> } }
const fixture = (file: string): Fixture => JSON.parse(readFileSync(new URL(`../tools/audio/fixtures/${file}.json`, import.meta.url), "utf8")) as Fixture;
const appTracePath = "../tools/compare/appTrace.ts";
const { APP_STAGES } = (await import(/* @vite-ignore */ appTracePath)) as { APP_STAGES: Record<string, (state: ReturnType<typeof createInitialState>) => ReturnType<typeof createInitialState>> };

const SE_M_FLAME_WHEEL = 144;
const SE_M_FLAME_WHEEL2 = 145;
const SE_M_EMBER = 151;
const SE_M_ATTRACT = 226;
const SE_M_BUBBLE2 = 125;
const SE_M_TELEPORT = 203;
const SE_M_MINIMIZE = 204;

/** The lab replayed on our engine: the SEs and, per frame, whether the player's battler area (x 40..103, y 56..111) changed. */
function ourLab(rom: Fixture): { events: SoundEvent[]; playerAreaChanged: Set<number> } {
  let state = createInitialState({ appRoute: rom.trace.route, battleScene: rom.trace.battleScene });
  if (rom.trace.appStage !== undefined) state = APP_STAGES[rom.trace.appStage.id]!(state);
  const events: SoundEvent[] = [];
  const playerAreaChanged = new Set<number>();
  let previous: Uint8ClampedArray | null = null;
  for (const advance of traceAdvances(rom.trace.segments)) {
    if (advance.frame > rom.frames) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    events.push(...result.events);
    const pixels = (render(state) as unknown as Uint8ClampedArray).slice();
    if (previous !== null) {
      outer: for (let y = 56; y < 112; y += 1) {
        for (let x = 40; x < 104; x += 1) {
          const i = (y * 240 + x) * 4;
          if (pixels[i] !== previous[i] || pixels[i + 1] !== previous[i + 1] || pixels[i + 2] !== previous[i + 2]) { playerAreaChanged.add(advance.frame); break outer; }
        }
      }
    }
    previous = pixels;
  }
  return { events, playerAreaChanged };
}
const seRows = (events: readonly { frame: number; kind: string; id: number | null; pan: number | null; noop?: boolean }[], ids: readonly number[]) =>
  events.filter((e) => e.noop !== true && e.kind === "se" && ids.includes(e.id as number));
const rowsOf = (events: ReturnType<typeof seRows>) => events.map((e) => `${e.id}:${e.pan}`);

describe("the sound timing table (tools/extract/extract-anim-sound-timing.ts)", () => {
  const tableOf = (move: number, side: 0 | 1) => timing.variants[timing.moves[move]!.variants[side]!]!;
  it("Will-O-Wisp: the first orb's SE_M_FLAME_WHEEL on script rows 41, 91..103 and 105, with gAnimCustomPanning (the ROM's pans, both sides)", () => {
    for (const side of [0, 1] as const) {
      const orbRows = tableOf(261, side).filter((op) => op.op === "sprite_willowisp_orb");
      expect(orbRows.map((op) => op.frame)).toEqual([41, ...Array.from({ length: 13 }, (_, i) => 91 + i), 105]);
      const context = side === 0 ? { attackerSide: "player", targetSide: "opponent" } as const : { attackerSide: "opponent", targetSide: "player" } as const;
      const pans = orbRows.map((op) => moveAnimOpRows(op as Parameters<typeof moveAnimOpRows>[0], context)[0]!.emission.pan);
      // aud260-willowisp-{player,opponent}.json: ROM frames 107, 157..169, 171 (player) / 111, 161..173, 175 (opponent).
      expect(pans).toEqual(side === 0 ? [-64, -12, -10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10, 12, 16] : [63, 11, 9, 7, 5, 3, 1, -1, -3, -5, -7, -9, -11, -13, -17]);
    }
  });
  it("Substitute: SE_M_ATTRACT on row 0, the doll's two SE_M_BUBBLE2 landings on rows 41 and 66 (also General_SubstituteAppear)", () => {
    for (const side of [0, 1] as const) expect(tableOf(164, side).map((op) => `${op.frame}:${op.id}`)).toEqual(["0:226", "41:125", "66:125"]);
    const appear = timing.general.find((g) => g.label === "General_SubstituteAppear")!;
    for (const side of [0, 1] as const) expect(timing.variants[appear.variants[side]!]!.map((op) => `${op.frame}:${op.id}`)).toEqual(["41:125", "66:125"]);
  });
  it("Egg Bomb: SE_M_TAIL_WHIP on row 6, then the egg's five SE_M_SELF_DESTRUCTs on rows 32..52 (gEggThrowSpriteTemplate, AnimThrowProjectile D = 25)", () => {
    expect(variantOf(121, 0, 1).map((op) => `${op.frame}:${op.id}`)).toEqual(["6:167", "32:177", "37:177", "42:177", "47:177", "52:177"]);
  });
  it("Bone Rush: SE_M_BONEMERANG on row 9, then SE_M_HORN_ATTACK 14 rows later (gSpinningBoneSpriteTemplate, AnimBoneHitProjectile D = 15)", () => {
    expect(variantOf(198, 0, 1).map((op) => `${op.frame}:${op.id}`)).toEqual(["9:187", "23:166"]);
  });
  it("Bubble: SE_M_BUBBLE x6 (8 apart), SE_M_BUBBLE2 x6 and SE_M_BUBBLE3 x8 (gWaterBubbleProjectileSpriteTemplate spawns, WaterBubblesEffectLong pops)", () => {
    const rows = variantOf(145, 0, 1).map((op) => `${op.frame}:${op.id}`);
    expect(rows.filter((r) => r.endsWith(":124"))).toHaveLength(6);
    expect(rows.filter((r) => r.endsWith(":125"))).toHaveLength(6);
    expect(rows.filter((r) => r.endsWith(":126"))).toHaveLength(8);
  });
  it("Mud Sport: SE_M_DIG x3 (34 apart, the clods' throws) and SE_M_BUBBLE2 x10 (the falling clods)", () => {
    const rows = variantOf(300, 0, 1).map((op) => `${op.frame}:${op.id}`);
    expect(rows.filter((r) => r.endsWith(":175"))).toHaveLength(3);
    expect(rows.filter((r) => r.endsWith(":125"))).toHaveLength(10);
  });
  it("Bide's set-up turn: SE_M_TAKE_DOWN x2, 9 apart (the unleash turn adds three SE_M_COMET_PUNCH rows)", () => {
    expect(variantOf(117, 0, 1).map((op) => `${op.frame}:${op.id}`)).toEqual(["0:152"]);
  });
  it("Morning Sun: SE_M_MORNING_SUN at 6 / 45 / 85 / 125 and the heal's SE_M_ABSORB_2 at 202, both sides, ungated", () => {
    for (const side of [0, 1] as const) expect(variantOf(234, 0, side).map((op) => `${op.frame}:${op.id}`)).toEqual(["6:228", "45:228", "85:228", "125:228", "202:179"]);
    expect(timing.moves[234]!.gated.every((g) => g === 0)).toBe(true);
  });
  it("Leech Life and Aeroblast (no adapter) keep their full script rows", () => {
    expect(variantOf(141, 0, 1).map((op) => `${op.frame}:${op.id}`)).toEqual(["35:180", "67:142", "73:142", "79:142", "85:142", "91:142", "97:142", "103:142", "109:142", "162:179"]);
    expect(variantOf(177, 0, 1).map((op) => `${op.frame}:${op.id}`)).toEqual([...Array.from({ length: 20 }, (_, i) => `${47 + 5 * i}:143`), "166:136"]);
  });
});

describe("ROM labs: ours equals the ROM's SE rows", () => {
  // egb1: T2Q seed 7342 ON, METRONOME -> EGG BOMB: the ROM plays Egg Bomb's SE_M_TAIL_WHIP and five SE_M_SELF_DESTRUCTs; the live adapter now emits them from the table.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-eggbomb-${side}-on: SE_M_TAIL_WHIP x1 and SE_M_SELF_DESTRUCT x5 (spaced 5) on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-eggbomb-${side}-on`);
      const ids = [167, 177];
      const romRows = seRows(rom.events, ids);
      expect(romRows.map((e) => e.id)).toEqual([167, 177, 177, 177, 177, 177]);
      const ours = seRows(ourLab(rom).events, ids);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // bnr1: Bone Rush (METRONOME -> BONE RUSH in T2M seed 4742): the live adapter now emits the body's SE_M_BONEMERANG and SE_M_HORN_ATTACK; the direct lab's first hit
  // sits on the ROM's SE spacing (14 rows) and pans. The first hit's two SEs are 9 rows early on the multi-hit route's lead (the single-hit Egg Bomb labs are exact).
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-bonerush-${side}-on: hit 1's SE_M_BONEMERANG and SE_M_HORN_ATTACK (14 rows apart) on the ROM's pans`, () => {
      const rom = fixture(`mvs1-bonerush-${side}-on`);
      const ids = [187, 166];
      const romRows = seRows(rom.events, ids);
      expect(romRows.map((e) => e.id)).toEqual([187, 166]);
      const ours = seRows(ourLab(rom).events, ids).slice(0, 2);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours[1]!.frame - ours[0]!.frame).toBe(romRows[1]!.frame - romRows[0]!.frame);
    });
  }
  // mtr2: Bubble (METRONOME -> BUBBLE in T2E seed 9801 d99): the live adapter now emits the body's 20 SEs; the direct lab pins them to the ROM's SE_M_BUBBLE / BUBBLE2 / BUBBLE3 rows and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-bubble-${side}-on: SE_M_BUBBLE x6, SE_M_BUBBLE2 x6 and SE_M_BUBBLE3 x8 on the ROM's pans and spacing`, () => {
      const rom = fixture(`mvs1-bubble-${side}-on`);
      const ids = [124, 125, 126];
      const romRows = seRows(rom.events, ids);
      expect(romRows).toHaveLength(20);
      const ours = seRows(ourLab(rom).events, ids);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame - ours[0]!.frame)).toEqual(romRows.map((e) => e.frame - romRows[0]!.frame));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr2: Mud Sport (METRONOME -> MUD SPORT in T2E seed 9842 d5): the live adapter now emits the body's 13 SEs; the direct lab pins them to the ROM's SE_M_DIG / BUBBLE2 rows and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-mudsport-${side}-on: SE_M_DIG x3 and SE_M_BUBBLE2 x10 on the ROM's pans and spacing`, () => {
      const rom = fixture(`mvs1-mudsport-${side}-on`);
      const ids = [175, 125];
      const romRows = seRows(rom.events, ids);
      expect(romRows).toHaveLength(13);
      const ours = seRows(ourLab(rom).events, ids);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame - ours[0]!.frame)).toEqual(romRows.map((e) => e.frame - romRows[0]!.frame));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr3: Bide's set-up turn (METRONOME -> BIDE in T2E seed 9801 d110): the live adapter emits the body's two SE_M_TAKE_DOWN rows; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-bide-${side}-on: SE_M_TAKE_DOWN x2 on the ROM's pan and spacing`, () => {
      const rom = fixture(`mvs1-bide-${side}-on`);
      const romRows = seRows(rom.events, [152]).slice(0, 2);
      expect(romRows).toHaveLength(2);
      const ours = seRows(ourLab(rom).events, [152]).slice(0, 2);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame - ours[0]!.frame)).toEqual(romRows.map((e) => e.frame - romRows[0]!.frame));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr3: Morning Sun (METRONOME -> MORNING SUN in T2E seed 9801 d90): the live adapter emits SE_M_MORNING_SUN x4 from the beam task and the heal's SE_M_ABSORB_2; the lab's user is damaged first by a faster Lv51 Seismic Toss.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-morningsun-${side}-on: SE_M_MORNING_SUN x4 and SE_M_ABSORB_2 on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-morningsun-${side}-on`);
      const romRows = seRows(rom.events, [228, 179]);
      expect(romRows.map((e) => e.id)).toEqual([228, 228, 228, 228, 179]);
      const ours = seRows(ourLab(rom).events, [228, 179]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr4: Pound (METRONOME -> POUND): the live adapter emits the body's single SE_M_DOUBLE_SLAP row; the direct lab pins it to the ROM's frame and pan.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-pound-${side}-on: SE_M_DOUBLE_SLAP on the ROM's frame and pan`, () => {
      const rom = fixture(`mvs1-pound-${side}-on`);
      const romRows = seRows(rom.events, [134]);
      expect(romRows).toHaveLength(1);
      const ours = seRows(ourLab(rom).events, [134]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr4: Strength: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-strength-${side}-on: SE_M_TAKE_DOWN and SE_M_MEGA_KICK2 x3 on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-strength-${side}-on`);
      const romRows = seRows(rom.events, [152,141]);
      expect(romRows).toHaveLength(4);
      const ours = seRows(ourLab(rom).events, [152,141]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr4: Tackle: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-tackle-${side}-on: SE_M_COMET_PUNCH on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-tackle-${side}-on`);
      const romRows = seRows(rom.events, [139]);
      expect(romRows).toHaveLength(1);
      const ours = seRows(ourLab(rom).events, [139]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr4: Cut: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-cut-${side}-on: SE_M_CUT on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-cut-${side}-on`);
      const romRows = seRows(rom.events, [128]);
      expect(romRows).toHaveLength(1);
      const ours = seRows(ourLab(rom).events, [128]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr4: Boneclub: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-boneclub-${side}-on: SE_M_BONEMERANG and SE_M_VITAL_THROW2 on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-boneclub-${side}-on`);
      const romRows = seRows(rom.events, [187,123]);
      expect(romRows).toHaveLength(2);
      const ours = seRows(ourLab(rom).events, [187,123]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr4: Hornattack: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-hornattack-${side}-on: SE_M_HEADBUTT and SE_M_HORN_ATTACK on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-hornattack-${side}-on`);
      const romRows = seRows(rom.events, [162,166]);
      expect(romRows).toHaveLength(2);
      const ours = seRows(ourLab(rom).events, [162,166]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr4: Poisonsting: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-poisonsting-${side}-on: SE_M_RAZOR_WIND2, SE_M_HORN_ATTACK and six SE_M_TOXIC on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-poisonsting-${side}-on`);
      const romRows = seRows(rom.events, [160,166,148]);
      expect(romRows).toHaveLength(8);
      const ours = seRows(ourLab(rom).events, [160,166,148]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr4: Poisonpowder: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-poisonpowder-${side}-on: SE_M_POISON_POWDER x6 (loopsewithpan) on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-poisonpowder-${side}-on`);
      const romRows = seRows(rom.events, [169]);
      expect(romRows).toHaveLength(6);
      const ours = seRows(ourLab(rom).events, [169]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr9: Poison Gas: six SE_M_MIST at the attacker's pan (one per cloud) then the looped SE_M_MIST x6 at the target's pan, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-poisongas-${side}-on: twelve SE_M_MIST (6 attacker pan, 6 target pan) on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-poisongas-${side}-on`);
      const romRows = seRows(rom.events, [168]);
      expect(romRows).toHaveLength(12);
      const ours = seRows(ourLab(rom).events, [168]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr10: Splash: three SE_M_TAIL_WHIP (the loopsewithpan after the 8-row delay) at the attacker's pan, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-splash-${side}-on: three SE_M_TAIL_WHIP on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-splash-${side}-on`);
      const romRows = seRows(rom.events, [167]);
      expect(romRows).toHaveLength(3);
      const ours = seRows(ourLab(rom).events, [167]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr11: Camouflage: SE_M_FAINT_ATTACK at the attacker's pan after the 16-row blend delay, through the live adapter only (the lab's user is a Surskit: a Normal type fails against the lab's environment).
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-camouflage-${side}-on: one SE_M_FAINT_ATTACK on the ROM's frame and pan`, () => {
      const rom = fixture(`mvs1-camouflage-${side}-on`);
      const romRows = seRows(rom.events, [190]);
      expect(romRows).toHaveLength(1);
      const ours = seRows(ourLab(rom).events, [190]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr11: Mist: the looped SE_M_MIST (wait 20, 15 plays) at the attacker's pan, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-mist-${side}-on: fifteen SE_M_MIST on the ROM's frames and pan`, () => {
      const rom = fixture(`mvs1-mist-${side}-on`);
      const romRows = seRows(rom.events, [168]);
      expect(romRows).toHaveLength(15);
      const ours = seRows(ourLab(rom).events, [168]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr11: Conversion: four SE_M_SWIFT and one SE_M_BARRIER at the attacker's pan, through the live adapter only (the lab's user is a Surskit: a Normal user fails against the lab's environment).
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-conversion-${side}-on: four SE_M_SWIFT and one SE_M_BARRIER on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-conversion-${side}-on`);
      const romRows = seRows(rom.events, [206, 208]);
      expect(romRows).toHaveLength(5);
      const ours = seRows(ourLab(rom).events, [206, 208]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr11: Growl: the double cry (GROWL_1 / GROWL_2 task rows, cry1CryTasks) leads the battle script's SE_M_STAT_DECREASE; through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-growl-${side}-on: the SE_M_STAT_DECREASE after the double cry on the ROM's frame and pan`, () => {
      const rom = fixture(`mvs1-growl-${side}-on`);
      const romRows = seRows(rom.events, [245]);
      expect(romRows).toHaveLength(1);
      const ours = seRows(ourLab(rom).events, [245]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr12: Rage: two SE_M_SWAGGER2 at the attacker's pan (one per anger mark) and SE_M_VITAL_THROW2 at the target's pan, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-rage-${side}-on: two SE_M_SWAGGER2 and one SE_M_VITAL_THROW2 on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-rage-${side}-on`);
      const romRows = seRows(rom.events, [194, 123]);
      expect(romRows).toHaveLength(3);
      const ours = seRows(ourLab(rom).events, [194, 123]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr12: Fury Attack: SE_M_HORN_ATTACK (id 166) at the target's pan once the horn lands, through the live adapter only; the hit SE 13 follows 29 frames later (the shape-A hit tail).
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-furyattack-${side}-on: SE_M_HORN_ATTACK and the hit SE on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-furyattack-${side}-on`);
      const romRows = seRows(rom.events, [166, 13]);
      expect(romRows).toHaveLength(2);
      const ours = seRows(ourLab(rom).events, [166, 13]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr12: Wing Attack: two SE_M_WING_ATTACK at the attacker's pan, two SE_M_DOUBLE_SLAP at the target's pan and the hit SE, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-wingattack-${side}-on: SE_M_WING_ATTACK x2, SE_M_DOUBLE_SLAP x2 and the hit SE on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-wingattack-${side}-on`);
      const romRows = seRows(rom.events, [157, 134, 13]);
      expect(romRows).toHaveLength(5);
      const ours = seRows(ourLab(rom).events, [157, 134, 13]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr12: Icicle Spear: SE_M_ICY_WIND at the attacker's pan, three SE_M_HORN_ATTACK at the target's pan and the hit SE, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-iciclespear-${side}-on: SE_M_ICY_WIND, SE_M_HORN_ATTACK x3 and the hit SE on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-iciclespear-${side}-on`);
      const romRows = seRows(rom.events, [137, 166, 13]);
      expect(romRows).toHaveLength(5);
      const ours = seRows(ourLab(rom).events, [137, 166, 13]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr13: Thundershock: SE_M_THUNDERBOLT at the attacker's pan, SE_M_THUNDERBOLT2 at the target's pan and the hit SE, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-thundershock-${side}-on: SE_M_THUNDERBOLT, SE_M_THUNDERBOLT2 and the hit SE on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-thundershock-${side}-on`);
      const romRows = seRows(rom.events, [118, 119, 13]);
      expect(romRows).toHaveLength(3);
      const ours = seRows(ourLab(rom).events, [118, 119, 13]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }

  // mtr13: String Shot: SE_M_STRING_SHOT at the attacker's pan (six loop repeats), SE_M_STRING_SHOT2 at the target's pan, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-stringshot-${side}-on: SE_M_STRING_SHOT and SE_M_STRING_SHOT2 on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-stringshot-${side}-on`);
      const romRows = seRows(rom.events, [129, 130]);
      expect(romRows).toHaveLength(7);
      const ours = seRows(ourLab(rom).events, [129, 130]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr14: Assist: SE_M_SCRATCH x4 from the script (after the 2nd..5th paw), through the live adapter only; the bench carries the called move (Splash for the player, Seismic Toss for the foe).
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-assist-${side}-on: the Assist script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-assist-${side}-on`);
      const romRows = seRows(rom.events, [155]);
      expect(romRows).toHaveLength(4);
      const ours = seRows(ourLab(rom).events, [155]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr14: Imprison: SE_M_HORN_ATTACK x5 (the orbs) and SE_M_HYPER_BEAM (the X) from the script, through the live adapter only; the user carries Imprison x4 and the other side Seismic Toss x3 + Imprison (Imprison fails without a shared move); only the body's own rows are compared (the other side's later choice is AI-random).
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-imprison-${side}-on: the Imprison script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-imprison-${side}-on`);
      const romRows = seRows(rom.events, [166, 215]);
      expect(romRows).toHaveLength(6);
      const ours = seRows(ourLab(rom).events, [166, 215]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr15: Psycho Boost: SE_M_PSYBEAM2 loops (14 x10, 7 x10), SE 203 and SE_M_LEER on the target from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-psychoboost-${side}-on: the Psycho Boost script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-psychoboost-${side}-on`);
      const romRows = seRows(rom.events, [200, 203, 192]);
      expect(romRows).toHaveLength(22);
      const ours = seRows(ourLab(rom).events, [200, 203, 192]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr15: Mind Reader: SE_M_CONFUSE_RAY and SE_M_LEER on the target from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-mindreader-${side}-on: the Mind Reader script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-mindreader-${side}-on`);
      const romRows = seRows(rom.events, [196, 192]);
      expect(romRows).toHaveLength(2);
      const ours = seRows(ourLab(rom).events, [196, 192]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr15: Lock-On: SE_M_LOCK_ON x20 (five sprites on four hops) and SE_M_LEER on the target pan from the sprites' callbacks, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-lockon-${side}-on: the Lock-On sprite SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-lockon-${side}-on`);
      const romRows = seRows(rom.events, [210, 192]);
      expect(romRows).toHaveLength(21);
      const ours = seRows(ourLab(rom).events, [210, 192]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr16: Sacred Fire: five plume SEs on the attacker pan, then the flames' and the scatter's SEs on the target pan, from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-sacredfire-${side}-on: the Sacred Fire script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-sacredfire-${side}-on`);
      const romRows = seRows(rom.events, [149, 150, 145]);
      expect(romRows).toHaveLength(9);
      const ours = seRows(ourLab(rom).events, [149, 150, 145]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr16: Blast Burn: SE 149 and SE 145 x2 on the attacker pan from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-blastburn-${side}-on: the Blast Burn script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-blastburn-${side}-on`);
      const romRows = seRows(rom.events, [149, 145]);
      expect(romRows).toHaveLength(3);
      const ours = seRows(ourLab(rom).events, [149, 145]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr17: Hydro Cannon: SE_M_SURF, then SE_M_HYDRO_PUMP on the swept pan, from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-hydrocannon-${side}-on: the Hydro Cannon script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-hydrocannon-${side}-on`);
      const romRows = seRows(rom.events, [163, 164]);
      expect(romRows).toHaveLength(2);
      const ours = seRows(ourLab(rom).events, [163, 164]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr20: Waterfall: eight SE_M_CRABHAMMER on the attacker's pan, then SE_M_WATERFALL on the target's, from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-waterfall-${side}-on: the Waterfall script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-waterfall-${side}-on`);
      const romRows = seRows(rom.events, [142, 216]);
      expect(romRows).toHaveLength(9);
      const ours = seRows(ourLab(rom).events, [142, 216]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr20: Twister: SE_M_TWISTER with the first leaf, then SE_M_COMET_PUNCH with each of the four hit splats, on the target's pan, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-twister-${side}-on: the Twister script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-twister-${side}-on`);
      const romRows = seRows(rom.events, [235, 139]);
      expect(romRows).toHaveLength(5);
      const ours = seRows(ourLab(rom).events, [235, 139]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr19: Water Sport: three SE_M_SURF on the attacker's pan, then the swept fourth, from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-watersport-${side}-on: the Water Sport script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-watersport-${side}-on`);
      const romRows = seRows(rom.events, [163]);
      expect(romRows).toHaveLength(4);
      const ours = seRows(ourLab(rom).events, [163]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr17: Frenzy Plant: nine SE_M_SCRATCH roots and six SE_M_DOUBLE_SLAP hit splats from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-frenzyplant-${side}-on: the Frenzy Plant script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-frenzyplant-${side}-on`);
      const romRows = seRows(rom.events, [155, 134]);
      expect(romRows).toHaveLength(15);
      const ours = seRows(ourLab(rom).events, [155, 134]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr17: Leech Life: SE_M_ABSORB, eight SE_M_CRABHAMMER absorption orbs and SE_M_ABSORB_2 from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-leechlife-${side}-on: the Leech Life script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-leechlife-${side}-on`);
      const romRows = seRows(rom.events, [180, 142, 179]);
      expect(romRows).toHaveLength(10);
      const ours = seRows(ourLab(rom).events, [180, 142, 179]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr17: Aeroblast: twenty SE_M_JUMP_KICK (5-row pitch, on the attacker) and SE_M_RAZOR_WIND on the target from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-aeroblast-${side}-on: the Aeroblast script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-aeroblast-${side}-on`);
      const romRows = seRows(rom.events, [143, 136]);
      expect(romRows).toHaveLength(21);
      const ours = seRows(ourLab(rom).events, [143, 136]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr18: Volt Tackle: SE_M_CHARGE, five SE_M_THUNDERBOLT bolt sweeps (pans attacker / target alternating), SE_M_SELF_DESTRUCT on the target and SE_M_THUNDERBOLT2 on the attacker from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-volttackle-${side}-on: the Volt Tackle script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-volttackle-${side}-on`);
      const romRows = seRows(rom.events, [213, 118, 177, 119]);
      expect(romRows).toHaveLength(8);
      const ours = seRows(ourLab(rom).events, [213, 118, 177, 119]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr17: Skull Bash: the charge turn's two SE_M_TAKE_DOWN head-down blocks from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-skullbash-${side}-on: the Skull Bash script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-skullbash-${side}-on`);
      const romRows = seRows(rom.events, [152, 20, 141]);
      expect(romRows).toHaveLength(side === "player" ? 7 : 2); // sbs3: the strike turn's SE 152, SE_BANG and three SE 141 (player lab only; the opp lab ends before turn 2)
      const ours = seRows(ourLab(rom).events, [152, 20, 141]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr18: Powder Snow: SE_M_GUST swept from the attacker to the target, SE_M_GUST2 and eleven SE_M_ICY_WIND on the target from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-powdersnow-${side}-on: the Powder Snow script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-powdersnow-${side}-on`);
      const romRows = seRows(rom.events, [132, 133, 137]).slice(0, 13); // the foe's own Seismic Toss reuses id 137 later in the turn
      expect(romRows).toHaveLength(13);
      const ours = seRows(ourLab(rom).events, [132, 133, 137]).slice(0, 13);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // wbl1: Weather Ball (Normal body): SE_M_SWAGGER with the dip, SE_M_DETECT with the white blend, SE_M_MEGA_KICK2 on the target with the hitsplat, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-weatherballnormal-${side}-on: the Weather Ball script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-weatherballnormal-${side}-on`);
      const romRows = seRows(rom.events, [193, 209, 141]);
      expect(romRows).toHaveLength(3);
      const ours = seRows(ourLab(rom).events, [193, 209, 141]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // wbl1: Weather Ball (Fire body, turn 2 under the sun the other side's Sunny Day set): SE_M_SWAGGER, SE_M_DETECT, three SE_M_FLAME_WHEEL embers and SE_M_FLAME_WHEEL2 on the target, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-weatherballfire-${side}-on: the Weather Ball Fire script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-weatherballfire-${side}-on`);
      const romRows = seRows(rom.events, [193, 209, 144, 145]).slice(-6);
      expect(romRows.map((e) => e.id)).toEqual([193, 209, 144, 144, 144, 145]);
      const ours = seRows(ourLab(rom).events, [193, 209, 144, 145]).slice(-6);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // wbl2: Weather Ball (Water body, turn 2 under the rain a Rain Dance set): SE_M_SWAGGER, SE_M_DETECT, three SE_M_CRABHAMMER drops and SE_M_GIGA_DRAIN on the target, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-weatherballwater-${side}-on: the Weather Ball Water script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-weatherballwater-${side}-on`);
      const romRows = seRows(rom.events, [193, 209, 142, 199]).slice(-6);
      expect(romRows.map((e) => e.id)).toEqual([193, 209, 142, 142, 142, 199]);
      const ours = seRows(ourLab(rom).events, [193, 209, 142, 199]).slice(-6);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // wbl2: Weather Ball (Sandstorm body, turn 2 under the sandstorm the other side's Sandstorm set): SE_M_SWAGGER, SE_M_DETECT, three SE_M_ROCK_THROW rocks and SE_M_STRENGTH on the target, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-weatherballsandstorm-${side}-on: the Weather Ball Sandstorm script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-weatherballsandstorm-${side}-on`);
      const fromSwagger = <T extends { id: number | null }>(rows: readonly T[]) => rows.slice(rows.map((e) => e.id).lastIndexOf(193)).slice(0, 6);
      const romRows = fromSwagger(seRows(rom.events, [193, 209, 131, 214]));
      expect(romRows.map((e) => e.id)).toEqual([193, 209, 131, 131, 131, 214]);
      const ours = fromSwagger(seRows(ourLab(rom).events, [193, 209, 131, 214]));
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // wbl2: Weather Ball (Ice body, turn 2 under the hail the other side's Hail set): SE_M_SWAGGER, SE_M_DETECT, three SE_M_HAIL and the eight SE_M_ICY_WIND (the ShakeMon2 and IceCrystalEffectShort), through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-weatherballice-${side}-on: the Weather Ball Ice script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-weatherballice-${side}-on`);
      const fromSwagger = <T extends { id: number | null }>(rows: readonly T[]) => rows.slice(rows.map((e) => e.id).lastIndexOf(193)).slice(0, 13);
      const romRows = fromSwagger(seRows(rom.events, [193, 209, 242, 137]));
      expect(romRows.map((e) => e.id)).toEqual([193, 209, 242, 242, 242, 137, 137, 137, 137, 137, 137, 137, 137]);
      const ours = fromSwagger(seRows(ourLab(rom).events, [193, 209, 242, 137]));
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr19: Bullet Seed: ten SE_M_HORN_ATTACK on the target, one per seed, from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-bulletseed-${side}-on: the Bullet Seed script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-bulletseed-${side}-on`);
      const romRows = seRows(rom.events, [166]).slice(0, 10);
      expect(romRows).toHaveLength(10);
      const ours = seRows(ourLab(rom).events, [166]).slice(0, 10);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr15: Charge: SE_M_CHARGE x11 and SE_M_THUNDERBOLT2 on the attacker from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-charge-${side}-on: the Charge script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-charge-${side}-on`);
      const romRows = seRows(rom.events, [213, 119]);
      expect(romRows).toHaveLength(12);
      const ours = seRows(ourLab(rom).events, [213, 119]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr13: Kinesis: SE_M_PSYBEAM, SE_M_CONFUSE_RAY x2, SE_M_DIZZY_PUNCH x3 and SE_M_SWAGGER2 from the script, through the live adapter only.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-kinesis-${side}-on: the Kinesis script SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-kinesis-${side}-on`);
      const romRows = seRows(rom.events, [189, 196, 176, 194]);
      expect(romRows).toHaveLength(7);
      const ours = seRows(ourLab(rom).events, [189, 196, 176, 194]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr4: Jumpkick: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-jumpkick-${side}-on: SE_M_JUMP_KICK and SE_M_COMET_PUNCH on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-jumpkick-${side}-on`);
      const romRows = seRows(rom.events, [143,139]);
      expect(romRows).toHaveLength(2);
      const ours = seRows(ourLab(rom).events, [143,139]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr6: Constrict: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-constrict-${side}-on: SE_M_SCRATCH x4 and SE_M_BIND on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-constrict-${side}-on`);
      const romRows = seRows(rom.events, [155,170]);
      expect(romRows).toHaveLength(5);
      const ours = seRows(ourLab(rom).events, [155,170]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr6: Scratch: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-scratch-${side}-on: SE_M_SCRATCH on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-scratch-${side}-on`);
      const romRows = seRows(rom.events, [155]);
      expect(romRows).toHaveLength(1);
      const ours = seRows(ourLab(rom).events, [155]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr6: Vinewhip: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-vinewhip-${side}-on: the script SEs (143, 155) and the hit SE 13 on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-vinewhip-${side}-on`);
      const romRows = seRows(rom.events, [143,155,13]);
      expect(romRows).toHaveLength(3);
      const ours = seRows(ourLab(rom).events, [143,155,13]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr6: Sharpen: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-sharpen-${side}-on: the sprite's SE_M_SWAGGER2 blip on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-sharpen-${side}-on`);
      const romRows = seRows(rom.events, [194]);
      expect(romRows).toHaveLength(7);
      const ours = seRows(ourLab(rom).events, [194]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr6: Meditate: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-meditate-${side}-on: Meditate's own HEADBUTT and TAKE_DOWN SEs on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-meditate-${side}-on`);
      const romRows = seRows(rom.events, [162,152]);
      expect(romRows).toHaveLength(2);
      const ours = seRows(ourLab(rom).events, [162,152]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr6: Slackoff: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-slackoff-${side}-on: SE_M_YAWN and the HealingEffect SE_M_ABSORB_2 on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-slackoff-${side}-on`);
      const romRows = seRows(rom.events, [237,179]);
      expect(romRows).toHaveLength(2);
      const ours = seRows(ourLab(rom).events, [237,179]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr8: Armthrust: the live adapter emits the body's own script SEs; the direct lab pins them to the ROM's frames and pans.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-armthrust-${side}-on: the script SEs (193, 134) and the hit SE 14 on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-armthrust-${side}-on`);
      const romRows = seRows(rom.events, [193,134,14]);
      expect(romRows).toHaveLength(3);
      const ours = seRows(ourLab(rom).events, [193,134,14]);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  // mtr8: Vital Throw: SE_M_VITAL_THROW at the lunge start, SE_M_VITAL_THROW2 with the hitsplat, the super-effective SE 14. The slower foe uses Vital Throw too (priority -1: mvs1-other-side.json derives the same-move foe),
  // so only the first three rows (the user's body) are the move under test.
  for (const side of ["player", "opp"] as const) {
    it(`mvs1-vitalthrow-${side}-on: the script SEs (122, 123) and the hit SE 14 on the ROM's frames and pans`, () => {
      const rom = fixture(`mvs1-vitalthrow-${side}-on`);
      const romRows = seRows(rom.events, [122, 123, 14]).slice(0, 3);
      expect(romRows.map((e) => e.id)).toEqual([122, 123, 14]);
      const ours = seRows(ourLab(rom).events, [122, 123, 14]).slice(0, 3);
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  for (const side of ["player", "opponent"] as const) {
    it(`aud260-willowisp-${side}: the body's 18 SEs (EMBER x2, the orb's FLAME_WHEEL x15, FLAME_WHEEL2) on the ROM's frames and pans`, () => {
      const rom = fixture(`aud260-willowisp-${side}`);
      const ids = [SE_M_EMBER, SE_M_FLAME_WHEEL, SE_M_FLAME_WHEEL2];
      // The body only: the later Status_Burn (its own SE_M_FLAME_WHEEL) is the status animation's clock.
      const body = (events: ReturnType<typeof seRows>) => events.slice(0, 18);
      const romRows = body(seRows(rom.events, ids));
      const ours = body(seRows(ourLab(rom).events, ids));
      expect(rowsOf(ours)).toEqual(rowsOf(romRows));
      expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
    });
  }
  for (const scene of ["on", "off"] as const) {
    for (const side of ["player", "opp"] as const) {
      it(`mvs1-transform-${side}-${scene}: SE_M_TELEPORT / SE_M_MINIMIZE on the ROM's frames and pans`, () => {
        const rom = fixture(`mvs1-transform-${side}-${scene}`);
        const ids = [SE_M_TELEPORT, SE_M_MINIMIZE];
        const romRows = seRows(rom.events, ids);
        expect(romRows.map((e) => e.frame)).toEqual(side === "player" ? [61, 109] : [65, 113]);
        const ours = seRows(ourLab(rom).events, ids);
        expect(rowsOf(ours)).toEqual(rowsOf(romRows));
        expect(ours.map((e) => e.frame)).toEqual(romRows.map((e) => e.frame));
      });
      it(`mvs1-substitute-${side}-${scene}: SE_M_ATTRACT and the two SE_M_BUBBLE2s, 2 rows before the first shrink row as on the ROM`, () => {
        const rom = fixture(`mvs1-substitute-${side}-${scene}`);
        const ids = [SE_M_ATTRACT, SE_M_BUBBLE2];
        const romRows = seRows(rom.events, ids);
        expect(romRows.map((e) => e.frame - romRows[0]!.frame)).toEqual([0, 41, 66]);
        const lab = ourLab(rom);
        const ours = seRows(lab.events, ids);
        expect(rowsOf(ours)).toEqual(rowsOf(romRows));
        // BattleScript_EffectSubstitute runs `ppreduce` before `attackstring`. sbm1: the used-print lead and the action transition now skip that
        // `ppreduce` event (as for Solar Beam in sun), so the ROM's used print and body are no longer one row later than this stage's: Scene OFF's SEs
        // are on the ROM rows (0, 41, 66; they were -1 / 40 / 65), and Scene ON's drawn shrink is on the ROM's first shrink row (64; ours was 63).
        // sws1: Scene ON's SEs were one row early of the ROM's (the hcr2c tick lead min(u - 2, 2) = 2 where the ROM needs 1; labs dlk1-jynx-bodies-player-on and
        // jyx1-jynx-doll-player-on, 15 T2W s2440 rows); the script clock now starts one row later in Scene ON (SUBSTITUTE_SCENE_ON_SOUND_LATE_ROWS): the ROM rows in both scenes.
        expect(ours.map((e) => e.frame - romRows[0]!.frame)).toEqual([0, 41, 66]);
        if (side === "player") {
          // The drawn body: the player's battler first changes 2 rows after SE_M_ATTRACT (the ROM: SE 62, shrink 64).
          const firstShrink = [...lab.playerAreaChanged].filter((f) => f > ours[0]!.frame - 10).sort((a, b) => a - b)[0];
          expect(firstShrink! - ours[0]!.frame).toBe(2);
        }
      });
    }
  }
});

interface BodyRun { readonly moveId: number; readonly start: number; readonly scriptStart: number | null; readonly live: boolean; readonly afterMetronome: boolean; readonly ses: readonly string[]; readonly stampedSes: readonly string[]; readonly shrinkRow: number | null }

/**
 * An app stage's one turn (A, A, then idle frames) on our engine. Returns, for each body of `moveId`, the command's first frame, its script start row, whether
 * METRONOME was used before it in the same resolution, the SEs (`row:id:pan`, row = frame - start) up to `rows` rows after its start, and the first row the
 * player's battler area (x 40..103, y 56..111) changes.
 */
function stageBodies(stageId: string, scene: "on" | "off", moveId: number, rows: number): BodyRun[] {
  let state = APP_STAGES[stageId]!(createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }));
  const segments = [{ frames: 2, buttons: ["A"] }, { frames: 18, buttons: [] }, { frames: 2, buttons: ["A"] }, { frames: rows + 300, buttons: [] }];
  type OpenBody = { -readonly [K in keyof BodyRun]: BodyRun[K] } & { ses: string[]; stampedSes: string[]; lastCommand: unknown; previous: Uint8ClampedArray | null };
  const bodies: OpenBody[] = [];
  let open = null as OpenBody | null;
  for (const advance of traceAdvances(segments)) {
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    const frame = advance.frame;
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation ?? null;
    const segment = resolution?.segments[resolution.segmentIndex];
    const command = segment?.commands[resolution!.commandIndex];
    if (resolution && segment && command?.type === "move-animation" && command.animation?.moveId === moveId && open?.lastCommand !== command) {
      const afterMetronome = segment.events.some((event) => event.sequence < command.eventSequence && event.payload.kind === "message"
        && event.payload.messageId === "STRINGID_USEDMOVE" && (event.payload as { actionSnapshot?: { currentMove?: number } }).actionSnapshot?.currentMove === 118);
      open = {
        moveId, start: frame, scriptStart: moveAnimationScriptStartRow(segment, command.eventSequence),
        live: liveMoveAnimationDuration(command.animation, currentCommandField(resolution)) !== null,
        afterMetronome, ses: [], stampedSes: [], shrinkRow: null, lastCommand: command, previous: null,
      };
      bodies.push(open);
    }
    if (open === null) continue;
    const row = frame - open.start;
    if (row > rows) { open = null; continue; }
    for (const e of result.events) if (e.kind === "se") { open.ses.push(`${row}:${e.id}:${e.pan}`); open.stampedSes.push(`${e.frame - open.start}:${e.id}:${e.pan}`); }
    if (open.shrinkRow === null) {
      const pixels = (render(state) as unknown as Uint8ClampedArray).slice();
      if (open.previous !== null) {
        outer: for (let y = 56; y < 112; y += 1) for (let x = 40; x < 104; x += 1) {
          const i = (y * 240 + x) * 4;
          if (pixels[i] !== open.previous[i] || pixels[i + 1] !== open.previous[i + 1] || pixels[i + 2] !== open.previous[i + 2]) { open.shrinkRow = row; break outer; }
        }
      }
      open.previous = pixels;
    }
  }
  return bodies.map((body) => { const { lastCommand: _c, previous: _p, ...rest } = body as OpenBody; return rest; });
}

describe("METRONOME -> SUBSTITUTE (the frame catcher's s36-off-ws case, staged)", () => {
  // ROM (fcm1 s36-off-ws battle 8, CHANSEY's METRONOME -> SUBSTITUTE in Scene OFF): the used print's last glyph 115388, SE_M_ATTRACT 115397, first shrink
  // row 115399, SE_M_BUBBLE2 115438 / 115463. Our command starts the row after the last glyph (109235 after 109234 in that run), so the ROM's rows are
  // command rows 8, 10, 49 and 74 (ours there after mvs1: 109243 / 109245 / 109284 / 109309). The seeded test player no longer reaches that turn on the
  // combined tree, so the case is staged: a METRONOME Rattata whose kernel seed calls SUBSTITUTE (tools/compare/appTrace.ts mvs1-metronome-substitute-player-*).
  for (const scene of ["off", "on"] as const) {
    it(`Scene ${scene.toUpperCase()}: the called SUBSTITUTE is drawn and plays SE_M_ATTRACT and both SE_M_BUBBLE2s on the ROM's command rows`, () => {
      const [body] = stageBodies(`mvs1-metronome-substitute-player-${scene}`, scene, 164, 80);
      expect(body, "the stage's METRONOME no longer calls SUBSTITUTE: re-pick MVS1_METRONOME_SUBSTITUTE_SEED (tools/compare/appTrace.ts)").toBeDefined();
      expect(body!.afterMetronome).toBe(true);
      expect(body!.live).toBe(true);
      expect(body!.scriptStart).toBe(8);
      const rows = scene === "on" ? [9, 50, 75] : [8, 49, 74]; // sws1: Scene ON's Substitute SEs start one row after the script start
      expect(body!.ses).toEqual(rows.map((r, i) => `${r}:${i === 0 ? 226 : 125}:-64`));
      // The stamped frames too (the sound log's clock): METRONOME's print makes this a ruled turn (u = 2), and the box's hcr1b Scene OFF one-tick lead
      // stamped these SEs on rows 7 / 48 / 73 after the merge; mvs1's script clock is fitted to the ROM's SE rows already (usedMoveBodySoundLeadOf).
      expect(body!.stampedSes).toEqual(rows.map((r, i) => `${r}:${i === 0 ? 226 : 125}:-64`));
      expect(body!.shrinkRow).toBe(10);
    });
  }
});

/**
 * A census battle (tests/sub157SceneOffSubstitute.test.ts's driver: battle i = seed i, streak i * 11 % 49, every legal move in turn) on the orchestrator alone,
 * with emitMoveAnimSounds collected per row: each Transform / Substitute body's script start row, the text before it and its SEs (`row:id:pan`).
 */
function censusBodies(seed: number, scene: "on" | "off"): Array<{ move: number; scriptStart: number | null; text: string; ses: string[] }> {
  let state: FactoryRoundBattleOrchestratorState = beginFactoryRoundBattleStartIntro(createFactoryRoundBattleOrchestrator({
    id: `live-share-census-${seed}-${(seed * 11) % 49}`, battleScene: scene, factoryWinStreak: (seed * 11) % 49, playerTrainerId: 416049562,
    battleTowerLevel50WinStreak: 0, facilityState: { rentsCount: 0 }, ...censusDeal({ seed, factoryWinStreak: (seed * 11) % 49 }),
  }));
  let frame = 0, ended = false;
  const slotUses = [0, 0, 0, 0];
  const bodies: Array<{ move: number; scriptStart: number | null; text: string; ses: string[]; start: number; command: unknown }> = [];
  const owned = () => Boolean(state.battleStartIntro || state.battleResolutionPresentation || state.battleCommandPresentation);
  const step = (buttons: readonly GbaButton[] = []) => {
    if (++frame > 200000) throw new Error("frame budget");
    if (state.battleStartIntro) state = advanceFactoryRoundBattleStartIntro(state, new Set(buttons));
    else if (state.battleResolutionPresentation) state = advanceFactoryRoundBattleResolution(state, new Set(buttons));
    else if (state.battleCommandPresentation) state = advanceFactoryRoundBattleCommand(state, new Set(buttons));
    const r = state.battleResolutionPresentation ?? null;
    const events = collectSoundTick(frame, () => emitMoveAnimSounds(r)).events;
    const segment = r?.segments[r.segmentIndex];
    const command = segment?.commands[r!.commandIndex];
    if (segment && command?.type === "move-animation" && command.animation && [144, 164].includes(command.animation.moveId) && bodies.at(-1)?.command !== command) {
      const text = segment.commands.slice(0, r!.commandIndex).flatMap((c) => (c as { lines?: readonly string[] }).lines ?? []).join(" ");
      bodies.push({ move: command.animation.moveId, scriptStart: moveAnimationScriptStartRow(segment, command.eventSequence), text, ses: [], start: frame, command });
    }
    const open = bodies.at(-1);
    if (open && frame - open.start < 140) for (const e of events) if (e.kind === "se") open.ses.push(`${frame - open.start}:${e.id}:${e.pan}`);
    if (!owned()) ended = true;
  };
  const phase = () => state.battleCommandPresentation?.lifecycle.phase;
  const pulse = (button: GbaButton) => { step(); if (!ended) step([button]); if (!ended) step(); };
  const until = (predicate: () => boolean) => {
    while (!ended && !predicate()) {
      const s = state.battleForcedPartySelect;
      const selector = s && s.sendOutElapsed === null && s.elapsed >= PARTY_LIST_INPUT_ELAPSED ? s : null;
      if (selector) {
        pulse(selector.message !== null ? "A" : (!selector.submenuOpen && (typeof selector.cursor === "number" ? !selector.party[selector.cursor]!.legal : (selector.cursor as string) !== "magby")) ? "DOWN" : "A");
        continue;
      }
      step((state.battleStartIntro && frame % 16 === 0) || (state.battleResolutionPresentation?.lifecycle.phase === "awaiting-message-dismiss" && frame % 2 === 0) ? ["A"] : []);
    }
  };
  until(() => phase() === "action-menu");
  while (!ended) {
    const forcedSlot = state.battleCommandPresentation?.forcedMove?.decision.moveSlot ?? null;
    pulse("A");
    if (forcedSlot !== null) {
      slotUses[forcedSlot]!++;
      if (phase() === "no-moves-message") { until(() => (state.battleCommandPresentation?.lifecycle.phaseElapsed ?? NO_MOVES_MESSAGE_HOLD_AT) >= NO_MOVES_MESSAGE_HOLD_AT); pulse("A"); }
      until(() => !state.battleCommandPresentation);
      until(() => phase() === "action-menu");
      continue;
    }
    until(() => phase() === "fight-menu");
    if (ended) break;
    const menu = state.battleCommandPresentation!;
    const legal = ([0, 1, 2, 3] as const).filter((slot) => menu.legalMoveBySlot[slot] !== null);
    const slot = legal.length === 0 ? 0 : legal.reduce((best, s) => (slotUses[s]! < slotUses[best]! ? s : best), legal[0]!);
    slotUses[slot]!++;
    for (let i = 0; i < 4; i++) {
      const cursor = state.battleCommandPresentation!.fightCursor;
      if (cursor === slot) break;
      pulse((cursor & 1) !== (slot & 1) ? ((slot & 1) ? "RIGHT" : "LEFT") : ((slot & 2) ? "DOWN" : "UP"));
    }
    pulse("A");
    until(() => !state.battleCommandPresentation);
    until(() => phase() === "action-menu");
  }
  return bodies.map(({ start: _s, command: _c, ...body }) => body);
}

describe("METRONOME -> TRANSFORM and the direct Substitute on census battles, both scenes", () => {
  for (const scene of ["on", "off"] as const) {
    it(`census seed 197 (${scene}): CHANSEY's METRONOME -> TRANSFORM plays SE_M_TELEPORT / SE_M_MINIMIZE on command rows 9 / 57 (lead 2: the ROM lab's 61 / 109 after the command's 52)`, () => {
      const [transform] = censusBodies(197, scene).filter((b) => b.move === 144);
      expect(transform, "census seed 197 no longer calls Transform through METRONOME: re-pick the case").toBeDefined();
      expect(transform!.text).toContain("used METRONOME!");
      expect(transform!.scriptStart).toBe(6);
      expect(transform!.ses).toEqual(["9:203:-64", "57:204:-64"]);
    });
    it(`census seed 17 (${scene}): the foe's direct Substitute plays on the same rows as the called one (8 / 49 / 74)`, () => {
      const subs = censusBodies(17, scene).filter((b) => b.move === 164);
      expect(subs.length).toBe(2);
      for (const sub of subs) {
        expect(sub.scriptStart).toBe(8);
        expect(sub.ses).toEqual((scene === "on" ? [9, 50, 75] : [8, 49, 74]).map((r, i) => `${r}:${i === 0 ? 226 : 125}:63`));
      }
    });
  }
});
