// hit1 (docs/hit1-move-hit-timing.md): the pure half of the move-animation sound table (src/data/gen/anim-sound-timing.json, aud242): the resolved ops
// of a body variant and the sound rows each op makes, split out of moveAnimSounds.ts (no change) so the presentation's body length (Cmd_end's
// IsSEPlaying wait, animEndSeWait.ts) reads it without importing the sound emitters, which import the presentation modules back.
import timingData from "../data/gen/anim-sound-timing.json" with { type: "json" };
import { animSoundPan, animSoundPan2, calculatePanIncrement, keepPanInRange, type AnimPanContext, type SoundEmission } from "../audio/soundEvents.ts";

export interface TimedOp {
  readonly op: "playsewithpan" | "playse" | "waitplaysewithpan" | "loopsewithpan" | "panse" | "panse_adjustnone" | "panse_adjustall" | "setpan" | "soundtask_loopse" | "soundtask_fireblast" | "soundtask_se1" | "soundtask_se2" | "sprite_confuseray_ball" | "task_rollout" | "task_shockwave_bolt" | "sprite_willowisp_orb";
  readonly frame: number;
  readonly id: number | null;
  readonly pan: number | null;
  readonly target?: number;
  readonly inc?: number;
  readonly wait?: number;
  readonly times?: number;
  readonly lateAfterFirst?: number;
  readonly step?: number;
  readonly gap?: number;
  readonly id2?: number;
}
interface TimingTable {
  readonly turns: number;
  readonly sides: number;
  readonly variants: readonly (readonly TimedOp[])[];
  readonly moves: readonly Readonly<{ move: number; variants: readonly number[]; pic?: readonly number[]; counter?: readonly number[]; damage?: readonly number[]; hp?: readonly number[]; flag?: readonly number[]; flagKind?: "power" | "heal"; elevation?: readonly number[]; top?: readonly number[] }>[];
  /** aud242o: per Rollout counter 1..5, the variant index (the walk reads AnimTask_Rollout's length from GetRolloutCounter). */
  readonly counterGrids: readonly (readonly number[])[];
  /** aud258: per Seismic Toss damage level 0..2 (AnimTask_GetSeismicTossDamageLevel: gAnimMoveDmg < 33 / 33..65 / > 65), the variant index. */
  readonly damageGrids: readonly (readonly number[])[];
  /** aud262: per AnimTask_IsHealingMove result (gAnimMoveDmg > 0 -> 0, else 1), the variant index. */
  readonly flagGrids: readonly (readonly number[])[];
  /** aud262: the sorted distinct GetBattlerElevation values (0 = player / unelevated) and, per class, the variant index (Rapid Spin's AnimTask_RapinSpinMonElevation). */
  readonly elevationClasses: readonly number[];
  /** aud262: BATTLER_COORD_ATTR_TOP classes per side and the per-attacker-class variant grids. */
  readonly topYs: readonly (readonly number[])[];
  readonly topGrids: readonly (readonly number[])[];
  readonly elevationGrids: readonly (readonly number[])[];
  /** aud242l: per side, the sorted distinct pic Y (GetBattlerSpriteFinal_Y(..., TRUE)) a battler on that side can have. */
  readonly picYs: readonly (readonly number[])[];
  /** aud242l: grids of variant indices, row = attacker pic Y class, column = target pic Y class (both in picYs order). */
  readonly picGrids: readonly (readonly number[])[];
  /** aud249: gBattleAnims_StatusConditions + gBattleAnims_General, one variant per attacker side. */
  readonly general: readonly Readonly<{ label: string; variants: readonly number[] }>[];
}
export const timing = timingData as unknown as TimingTable;

/** One sound row of an op and its offset (script frames) from the op's own frame. */
export interface OpRow { readonly offset: number; readonly emission: SoundEmission; /** Written by a pan task (RunTasks, after the script step of the same iteration), not by the script command. */ readonly task?: true }

/** loopsewithpan is t0, t0 + wait, then every wait + 1 frames; the status / General launches (ROM T2 windows) play every gap at wait + 1 (`uniform`). */
function loopOffsets(op: TimedOp, uniform: boolean): readonly number[] {
  const wait = op.wait ?? 0;
  const offsets: number[] = [];
  for (let play = 0; play < (op.times ?? 1); play += 1) offsets.push(play === 0 ? 0 : (uniform ? play * (wait + 1) : wait + (play - 1) * (wait + 1)) + (op.lateAfterFirst ?? 0));
  return offsets;
}

/**
 * Cmd_panse / _adjustnone / _adjustall: PlaySE12WithPanning(currentPan) in the script step, then Task_PanFromInitialToTarget (battle_anim.c:1408-1448)
 * runs from the same iteration's RunTasks: it acts when its counter reaches framesToWait (rows at 0, w + 1, 2 (w + 1), ...), adds the increment,
 * and on reaching the target (or at once for a zero increment) writes the target and ends.
 */
function panRows(op: TimedOp, context: AnimPanContext): readonly OpRow[] {
  const arg = (n: number | null | undefined): number => n ?? 0;
  let current: number, target: number, increment: number;
  if (op.op === "panse") {
    current = animSoundPan(arg(op.pan), context);
    target = animSoundPan(arg(op.target), context);
    increment = calculatePanIncrement(current, target, arg(op.inc));
  } else if (op.op === "panse_adjustall") {
    [current, target, increment] = [animSoundPan2(arg(op.pan), context), animSoundPan2(arg(op.target), context), animSoundPan2(arg(op.inc), context)];
  } else {
    [current, target, increment] = [arg(op.pan), arg(op.target), arg(op.inc)];
  }
  const wait = arg(op.wait);
  const rows: OpRow[] = [{ offset: 0, emission: { kind: "se", id: op.id, pan: current } }];
  const initial = current;
  let pan = current;
  for (let step = 0; step < 512; step += 1) {
    pan += increment;
    const done = increment === 0 || (initial < target ? pan >= target : pan <= target);
    rows.push({ offset: wait + step * (wait + 1), emission: { kind: "pan", id: null, pan: done ? target : pan }, task: true });
    if (done) break;
  }
  return rows;
}

/**
 * SoundTask_LoopSEAdjustPanning (battle_anim_sound_tasks.c): Cmd_createsoundtask calls the Step once in the script step, and RunTasks runs it again in the
 * same iteration and every iteration after. It plays when its play counter (starting at r9 = `gap`) reaches r9, then every gap + 1 calls, with the pan
 * as it stood before this call's pan step; the pan steps by the increment every step + 1 calls (the call that plays its last SE ends the task first).
 * Call 0 is the script step (offset 0); call n >= 1 is RunTasks of iteration n - 1.
 */
function loopSeRows(op: TimedOp, context: AnimPanContext): readonly OpRow[] {
  const arg = (n: number | null | undefined): number => n ?? 0;
  const source = animSoundPan(arg(op.pan), context);
  const target = animSoundPan(arg(op.target), context);
  const increment = calculatePanIncrement(source, target, arg(op.inc));
  const step = arg(op.step);
  const gap = arg(op.gap);
  let playsLeft = arg(op.times);
  let playCounter = gap;
  let panCounter = 0;
  let pan = source;
  const rows: OpRow[] = [];
  for (let call = 0; playsLeft > 0 && call < 4096; call += 1) {
    const offset = call === 0 ? 0 : call - 1;
    if (playCounter++ === gap) {
      playCounter = 0;
      rows.push(call === 0 ? { offset, emission: { kind: "se", id: op.id, pan } } : { offset, emission: { kind: "se", id: op.id, pan }, task: true });
      playsLeft -= 1;
      if (playsLeft === 0) break;
    }
    if (panCounter++ === step) {
      panCounter = 0;
      pan = keepPanInRange(pan + increment);
    }
  }
  return rows;
}

/**
 * AnimConfuseRayBallBounce (battle_anim_ghost.c:220-311, aud242o): the sprite plays the SE itself. Sprite call 0 is the init (script step), call k >= 1 is AnimateSprites of iteration
 * k - 1 (before the same iteration's RunTasks); `times` = D Step1 translate calls (calls 1..D), call D + 1 installs Step2 and plays nothing, Step2 runs calls D + 2..n (`gap`).
 * data[5] (the phase) steps by 5 (mod 256) on every call that does not return early; a call plays when its old phase is 0 or above 196 and the new one is above 0: Step1 with
 * PlaySE12WithPanning(gAnimCustomPanning), Step2 with PlaySE. gAnimCustomPanning is the pan task's data[11] after its calls 0..k - 1 (SoundTask_AdjustPanningVar: call 0 is the
 * creating step, call j >= 1 RunTasks of iteration j - 1, sprites run first); once the task ends it keeps its last value.
 */
function confuseRayBallRows(op: TimedOp, context: AnimPanContext): readonly OpRow[] {
  const arg = (n: number | null | undefined): number => n ?? 0;
  const source = animSoundPan(arg(op.pan), context);
  const target = animSoundPan(arg(op.target), context);
  const increment = calculatePanIncrement(source, target, arg(op.inc));
  const wait = arg(op.wait);
  const [duration, last] = [arg(op.times), arg(op.gap)];
  let [pan, counter, taskDone] = [source, 0, false];
  const stepPanTask = (): void => {
    if (taskDone) return;
    if (counter++ === wait) { counter = 0; pan = keepPanInRange(pan + increment); }
    if (pan === target) taskDone = true;
  };
  stepPanTask();
  const rows: OpRow[] = [];
  let phase = 0;
  for (let call = 1; call <= last; call += 1) {
    if (call !== duration + 1) {
      const [old, next] = [phase, (phase + 5) & 0xff];
      phase = next;
      if ((old === 0 || old > 196) && next > 0) rows.push({ offset: call - 1, emission: { kind: "se", id: op.id, pan: call <= duration ? pan : null } });
    }
    stepPanTask();
  }
  return rows;
}

/**
 * AnimTask_Rollout (battle_anim_rock.c:584-715, aud242o): the entry only sets `func`, so call n >= 1 is RunTasks of iteration n - 1 (offset n - 1). Case 0 plays `id` (SE_M_HEADBUTT) at the
 * start pan on calls 1..10; case 3 (calls 41..40 + D, D = `times`) plays `id2` (SE_M_DIG) every p = max(D / 8 - 1, 1) calls after adding (pan2 - pan1) / D (C division) to the pan.
 */
function rolloutRows(op: TimedOp, context: AnimPanContext): readonly OpRow[] {
  const length = op.times ?? 32;
  const first = animSoundPan(op.pan ?? 0, context);
  const last = animSoundPan(op.target ?? 0, context);
  const increment = Math.trunc((last - first) / length);
  const period = Math.max(Math.trunc(length / 8) - 1, 1);
  const rows: OpRow[] = [];
  for (let call = 1; call <= 10; call += 1) rows.push({ offset: call - 1, emission: { kind: "se", id: op.id, pan: first }, task: true });
  let pan = first;
  for (let step = 1; step <= length; step += 1) {
    if (step % period !== 0) continue;
    pan += increment;
    rows.push({ offset: 40 + step - 1, emission: { kind: "se", id: op.id2 ?? null, pan }, task: true });
  }
  return rows;
}

/**
 * SoundTask_FireBlast: no immediate call, so call n runs in RunTasks of iteration n. Step1 (calls 0..109) plays the loop SE when its counter wraps (call 0,
 * then every 11) with the current pan and then adds the increment (2, signed toward the target); call 110 switches to Step2, which plays the ending SE
 * at the target pan twice, 6 calls apart (calls 111 and 117), and ends.
 */
function fireBlastRows(op: TimedOp, context: AnimPanContext): readonly OpRow[] {
  const source = animSoundPan(-64, context);
  const target = animSoundPan(63, context);
  const increment = calculatePanIncrement(source, target, 2);
  const rows: OpRow[] = [];
  let pan = source;
  let counter = 10;
  for (let call = 0; call < 110; call += 1) {
    if (++counter === 11) {
      counter = 0;
      rows.push({ offset: call, emission: { kind: "se", id: op.id, pan }, task: true });
    }
    pan = keepPanInRange(pan + increment);
  }
  for (const call of [111, 117]) rows.push({ offset: call, emission: { kind: "se", id: op.id2 ?? null, pan: target }, task: true });
  return rows;
}

/**
 * AnimTask_ShockWaveProgressingBolt (battle_anim_electric.c:1153-1266): data[14] starts at BattleAnimAdjustPanning(SOUND_PAN_ATTACKER) and gains data[15] =
 * (BattleAnimAdjustPanning(SOUND_PAN_TARGET) - data[14]) / 3 (C integer division) before each SE_M_THUNDERBOLT; `times` is the ordinal of the SE (1 or 2). The call
 * the SE plays on is in the table (it depends on the attacker's pic Y).
 */
function shockWaveBoltRows(op: TimedOp, context: AnimPanContext): readonly OpRow[] {
  const source = animSoundPan(-64, context);
  const increment = Math.trunc((animSoundPan(63, context) - source) / 3);
  return [{ offset: 0, emission: { kind: "se", id: op.id, pan: source + increment * (op.times ?? 1) }, task: true }];
}

/**
 * mvs1 (docs/mvs1-called-move-sounds.md): AnimWillOWispOrb_Step (battle_anim_fire.c:1166-1186) plays SE_M_FLAME_WHEEL with gAnimCustomPanning. `times` = 0: the
 * orb's own constant pan task (SOUND_PAN_ATTACKER -> SOUND_PAN_ATTACKER) wrote it; else the later SoundTask_AdjustPanningVar (pan / target / inc / wait as written,
 * battle_anim_sound_tasks.c:370-407) has run `times` calls: each call whose counter reaches `wait` adds the increment (KeepPanInRange), and it ends on the target.
 * ROM (frame catcher fcm1, an opponent attacker): pans 63 at script frame 41, then 11, 9, ..., -13 at 91..103 and -17 at 105.
 */
function willOWispOrbRows(op: TimedOp, context: AnimPanContext): readonly OpRow[] {
  let pan = animSoundPan(op.pan ?? 0, context);
  const calls = op.times ?? 0;
  if (calls > 0) {
    const target = animSoundPan(op.target ?? 0, context);
    const increment = calculatePanIncrement(pan, target, op.inc ?? 0);
    let counter = 0;
    for (let call = 0; call < calls && pan !== target; call += 1) {
      if (counter++ === (op.wait ?? 0)) { counter = 0; pan = keepPanInRange(pan + increment); }
    }
  }
  return [{ offset: 0, emission: { kind: "se", id: op.id, pan } }];
}

/** Exported for tests/aud242cMoveAnimSounds.test.ts (the panse_adjustnone / _adjustall / framesToWait arithmetic has no ROM window). */
export function moveAnimOpRows(op: TimedOp, context: AnimPanContext, uniformLoop = false): readonly OpRow[] {
  switch (op.op) {
    case "loopsewithpan": return loopOffsets(op, uniformLoop).map((offset) => ({ offset, emission: { kind: "se", id: op.id, pan: animSoundPan(op.pan ?? 0, context) } }));
    case "playse": return [{ offset: 0, emission: { kind: "se", id: op.id, pan: null } }];
    case "setpan": return [{ offset: 0, emission: { kind: "pan", id: null, pan: animSoundPan(op.pan ?? 0, context) } }];
    case "panse": case "panse_adjustnone": case "panse_adjustall": return panRows(op, context);
    case "soundtask_se1": case "soundtask_se2": return [{ offset: 0, emission: { kind: "se", id: op.id, pan: animSoundPan(op.pan ?? 0, context), player: op.op === "soundtask_se1" ? "SE1" : "SE2" } }];
    case "soundtask_loopse": return loopSeRows(op, context);
    case "soundtask_fireblast": return fireBlastRows(op, context);
    case "sprite_confuseray_ball": return confuseRayBallRows(op, context);
    case "task_rollout": return rolloutRows(op, context);
    case "task_shockwave_bolt": return shockWaveBoltRows(op, context);
    case "sprite_willowisp_orb": return willOWispOrbRows(op, context);
    default: return [{ offset: uniformLoop && op.op === "waitplaysewithpan" ? 1 : 0, emission: { kind: "se", id: op.id, pan: animSoundPan(op.pan ?? 0, context) } }];
  }
}

/** AnimTask_GetSeismicTossDamageLevel (battle_anim_rock.c:836-846): gAnimMoveDmg < 33 -> 0, 33..65 -> 1, > 65 -> 2 (signed compares; a negative value is level 0). */
function seismicTossDamageLevel(damage: number): 0 | 1 | 2 {
  if (damage > 65) return 2;
  return damage < 33 ? 0 : 1;
}

/**
 * The resolved ops of the move's (turn, attacker side) walk: variant index = turn * sides + side (the side-dependent jumpret* branches resolve from the request).
 * A move whose sprite lifetimes depend on the two battlers' pic Y (Blizzard, aud242l) carries a grid per slot; `picY` reads the live values and an unknown class keeps
 * the reference walk.
 */
/**
 * mtr6: Sharpen (159) has no script SE: AnimSharpenSphere_Step plays SE_M_SWAGGER2 (at the attacker's pan) on every second visible toggle of its blink
 * (toggle intervals 2, 2, 3, 3 ...: sprite ticks 10, 28, 54, 88, 130, 180, 238; ROM labs mvs1-sharpen-{player,opp}-on: 7 rows).
 */
const MOVE_SHARPEN = 159;
const SHARPEN_OPS: readonly TimedOp[] = [10, 28, 54, 88, 130, 180, 238].map((tick): TimedOp => ({ op: "playsewithpan", frame: tick, id: 194, pan: -64 }));
/**
 * mtr6: Slack Off (303): the table walk stops at the squish task's waitforvisualfinish, so HealingEffect's SE_M_ABSORB_2 is hand-written: SE_M_YAWN at
 * the table's frame 3, the squish task's 56 ticks plus the script's one-row hand-off later the heal SE (ROM labs mvs1-slackoff-{player,opp}-on: 436 / 493 on both sides).
 */
const MOVE_SLACK_OFF = 303;
const SLACK_OFF_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 3, id: 237, pan: -64 },
  { op: "playsewithpan", frame: 60, id: 179, pan: -64 },
];
/**
 * mtr8: Arm Thrust (292): the table walk stops at the jab's waitforvisualfinish, so the second script SE (SE_M_DOUBLE_SLAP, with the hitsplat) is hand-written 15 rows
 * after SE_M_SWAGGER's table frame 20 (ROM labs mvs1-armthrust-{player,opp}-on: 93 / 108 and 97 / 112).
 */
const MOVE_ARM_THRUST = 292;
const ARM_THRUST_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 20, id: 193, pan: 63 },
  { op: "playsewithpan", frame: 35, id: 134, pan: 63 },
];
/**
 * mtr9: Poison Gas (139): the table's six attacker-pan SE_M_MIST rows are the ROM's; its looped SE_M_MIST (wait 28, 6 plays) is ROM 152 / 180 / 209 / 238 / 267 / 298
 * (labs mvs1-poisongas-{player,opp}-on): the sixth play is 2 rows later than the loop's own 29-row spacing, so it is written as its own row.
 */
const MOVE_POISON_GAS = 139;
const POISON_GAS_OPS: readonly TimedOp[] = [
  ...[13, 19, 25, 31, 37, 43].map((frame): TimedOp => ({ op: "playsewithpan", frame, id: 168, pan: -64 })),
  { op: "loopsewithpan", frame: 85, id: 168, pan: 63, wait: 28, times: 5 },
  { op: "playsewithpan", frame: 231, id: 168, pan: 63 },
];
/**
 * mtr10: Splash (150): the table's one row (the attacker-pan SE_M_TAIL_WHIP loop, frame 10, wait 38, 3 plays) sits 6 rows after the ROM's (labs mvs1-splash-{player,opp}-on:
 * 64 / 102 / 141 and 68 / 106 / 145), so the loop is written at frame 4 through the live adapter.
 */
const MOVE_SPLASH = 150;
const SPLASH_OPS: readonly TimedOp[] = [{ op: "loopsewithpan", frame: 4, id: 167, pan: -64, wait: 38, times: 3 }];
/**
 * mtr12: Fury Attack (31): the table walk is gated at choosetwoturnanim, so the horn's SE_M_HORN_ATTACK (after the Horn Hit sprite's waitforvisualfinish, with the hitsplat) is
 * hand-written at table frame 16 (ROM labs mvs1-furyattack-{player,opp}-on: 90 and 94, the Arm Thrust frame-20 offsets).
 */
const MOVE_FURY_ATTACK = 31;
const FURY_ATTACK_OPS: readonly TimedOp[] = [{ op: "playsewithpan", frame: 16, id: 166, pan: 63 }];
/**
 * mtr13: String Shot (81): the table walk is gated at its waitforvisualfinish after the 18 threads, so SE_M_STRING_SHOT2 (playsewithpan, SOUND_PAN_TARGET) is
 * hand-written 94 rows after the loop's first SE (ROM labs mvs1-stringshot-{player,opp}-on: SE 129 at 103 / 107, SE 130 at 197 / 201).
 */
const MOVE_STRING_SHOT = 81;
const STRING_SHOT_OPS: readonly TimedOp[] = [{ op: "loopsewithpan", frame: 38, id: 129, pan: -64, wait: 9, times: 6 }, { op: "playsewithpan", frame: 132, id: 130, pan: 63 }];
/**
 * mtr14: Imprison (286): the table walk is gated at the orbs' waitforvisualfinish, so the X's SE_M_HYPER_BEAM (attacker pan, after delay 4 and the red X sprite) is
 * hand-written 75 rows after the orbs' first SE_M_HORN_ATTACK (ROM labs mvs1-imprison-{player,opp}-on: 114 .. 149 and 189, 118 .. 153 and 193).
 */
const MOVE_IMPRISON = 286;
const IMPRISON_OPS: readonly TimedOp[] = [{ op: "loopsewithpan", frame: 57, id: 166, pan: -64, wait: 8, times: 5 }, { op: "playsewithpan", frame: 132, id: 215, pan: -64 }];
/**
 * mtr15: Psycho Boost (354): the table walk is gated at the orb's waitforvisualfinish, so the whole script is hand-written from the ROM labs mvs1-psychoboost-{player,opp}-on
 * (SE 200 loops at 134 / 138 and 246 / 250, SE 203 at the attacker's pan 332 / 336, SE 192 at the target's pan 373 / 377); the frames are the ROM's script frames calibrated with SOUND_EXTRA_LAG_ROWS -5 (moveAnimSounds.ts).
 */
const MOVE_PSYCHO_BOOST = 354;
const PSYCHO_BOOST_OPS: readonly TimedOp[] = [
  { op: "loopsewithpan", frame: 71, id: 200, pan: -64, wait: 14, times: 10 },
  { op: "loopsewithpan", frame: 183, id: 200, pan: -64, wait: 7, times: 10 },
  { op: "playsewithpan", frame: 269, id: 203, pan: -64 },
  { op: "playsewithpan", frame: 310, id: 192, pan: 63 },
];
/**
 * mtr15: Mind Reader (170): the table walk is gated at the alerts' waitforvisualfinish, so SE_M_CONFUSE_RAY (target pan) and, after delay 40 and the eye / halo sprites, SE_M_LEER
 * (target pan) are hand-written from the ROM labs mvs1-mindreader-{player,opp}-on (74 / 116 and 78 / 120).
 */
const MOVE_MIND_READER = 170;
const MIND_READER_OPS: readonly TimedOp[] = [{ op: "playsewithpan", frame: 12, id: 196, pan: 63 }, { op: "playsewithpan", frame: 54, id: 192, pan: 63 }];
/**
 * mtr15: Lock-On (199): the reticle and the four corners each play SE_M_LOCK_ON (target pan) on every hop (five identical rows on 27 / 41 / 55 / 69 after the ROM labs
 * mvs1-lockon-{player,opp}-on's 85 / 99 / 113 / 127, opp 89 ..), then the reticle's SE_M_LEER once at its white peak (159, opp 163; engine 101).
 */
const MOVE_LOCK_ON = 199;
const LOCK_ON_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 27, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 27, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 27, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 27, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 27, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 41, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 41, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 41, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 41, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 41, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 55, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 55, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 55, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 55, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 55, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 69, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 69, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 69, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 69, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 69, id: 210, pan: 63 },
  { op: "playsewithpan", frame: 101, id: 192, pan: 63 },
];
/**
 * mtr16: Sacred Fire (221): the five plume SEs 149 (attacker pan), then the three large flames' SE 150 (target pan, every 12 rows) and the closing scatter SE 145 (target pan), hand-written from the ROM labs
 * mvs1-sacredfire-{player,opp}-on (73 / 80 / 88 / 96 / 104, 147 / 159 / 171 and 254; opp 77 ..), calibrated 9 rows earlier than the ROM frame minus the lock-on offset.
 */
const MOVE_SACRED_FIRE = 221;
const SACRED_FIRE_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 6, id: 149, pan: -64 },
  { op: "playsewithpan", frame: 13, id: 149, pan: -64 },
  { op: "playsewithpan", frame: 21, id: 149, pan: -64 },
  { op: "playsewithpan", frame: 29, id: 149, pan: -64 },
  { op: "playsewithpan", frame: 37, id: 149, pan: -64 },
  { op: "playsewithpan", frame: 80, id: 150, pan: 63 },
  { op: "playsewithpan", frame: 92, id: 150, pan: 63 },
  { op: "playsewithpan", frame: 104, id: 150, pan: 63 },
  { op: "playsewithpan", frame: 187, id: 145, pan: 63 },
];
/**
 * mtr16: Blast Burn (307): SE 149 at the start, then SE 145 at each of the two later plume groups (28 rows apart; all attacker pan), hand-written from the ROM labs mvs1-blastburn-{player,opp}-on
 * (74 / 102 / 130; opp 78 / 106 / 134), calibrated against the ROM frame minus 65.
 */
const MOVE_BLAST_BURN = 307;
const BLAST_BURN_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 9, id: 149, pan: -64 },
  { op: "playsewithpan", frame: 37, id: 145, pan: -64 },
  { op: "playsewithpan", frame: 65, id: 145, pan: -64 },
];
/**
 * mtr17: Hydro Cannon (308): SE_M_SURF at the start, then SE_M_HYDRO_PUMP swept from the attacker to the target pan (panse +2), hand-written from the ROM labs mvs1-hydrocannon-{player,opp}-on
 * (76 / 120; opp 80 / 124), calibrated against the ROM frame minus 67.
 */
const MOVE_HYDRO_CANNON = 308;
const HYDRO_CANNON_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 9, id: 163, pan: -64 },
  { op: "panse", frame: 53, id: 164, pan: -64, target: 63, inc: 2, wait: 0 },
];
/**
 * mtr17: Frenzy Plant (338): nine SE_M_SCRATCH roots (7-row pitch, pan swept attacker -> target) then six SE_M_DOUBLE_SLAP hit splats on the target pan (63 / 68 / 73 / 78 / 82 / 86 rows after the first root),
 * hand-written from the ROM labs mvs1-frenzyplant-{player,opp}-on (95 .. 181; opp 99 .. 185), calibrated against the ROM frame minus 67.
 */
const MOVE_FRENZY_PLANT = 338;
const FRENZY_PLANT_OPS: readonly TimedOp[] = [
  ...[-64, -43, -22, 0, 21, 42, 63, 63, 63].map((pan, index): TimedOp => ({ op: "playsewithpan", frame: 28 + 7 * index, id: 155, pan })),
  ...[63, 68, 73, 78, 82, 86].map((offset): TimedOp => ({ op: "playsewithpan", frame: 28 + offset, id: 134, pan: 63 })),
];
/**
 * mtr17: Leech Life (141): SE_M_ABSORB at the hitsplat, eight SE_M_CRABHAMMER absorption orbs (6-row pitch) and SE_M_ABSORB_2 at the healing stars; the generic table row
 * is one row late through the live adapter, so the ROM labs mvs1-leechlife-{player,opp}-on (98 / 130 .. 172 / 225, opp +4) are matched by the table minus one.
 */
const MOVE_LEECH_LIFE = 141;
const LEECH_LIFE_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 35, id: 180, pan: 63 },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((index): TimedOp => ({ op: "playsewithpan", frame: 67 + 6 * index, id: 142, pan: 63 })),
  { op: "playsewithpan", frame: 162, id: 179, pan: -64 },
];
/**
 * mtr17: Skull Bash (130): the charge turn's two head-down blocks (56 rows apart) each play SE_M_TAKE_DOWN on the attacker pan, hand-written from the ROM labs
 * mvs1-skullbash-{player,opp}-on (39 / 95 in both), calibrated against the ROM frame minus 39.
 */
const MOVE_SKULL_BASH = 130;
const SKULL_BASH_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 0, id: 152, pan: -64 },
  { op: "playsewithpan", frame: 56, id: 152, pan: -64 },
];
/**
 * sbs3: Skull Bash's strike turn (SkullBashAttack): SE_M_TAKE_DOWN on the attacker pan two rows after the generic clock's row 0 (the strike's script start), then at the impact (52 rows later) SE_BANG and three SE_M_MEGA_KICK2
 * (loopsewithpan 8, 3) on the target pan, hand-written from the ROM labs mvs1-skullbash-player-on (825 / 877 / 877, 885, 894) and mtr17-skullbash-next-player-on (625 / 677 / 677, 685, 694).
 */
const SKULL_BASH_STRIKE_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 1, id: 152, pan: -64 },
  { op: "playse", frame: 53, id: 20, pan: null },
  { op: "playsewithpan", frame: 53, id: 141, pan: 63 },
  { op: "playsewithpan", frame: 61, id: 141, pan: 63 },
  { op: "playsewithpan", frame: 70, id: 141, pan: 63 },
];
/**
 * mtr15: Charge (268): the table walk is gated at the charging orbs' waitforvisualfinish, so the six SE_M_CHARGE (delays 30 / 30 / 25 / 20 / 15), the 5-shot loop and, after the two
 * electric puffs, SE_M_THUNDERBOLT2 (all attacker pan) are hand-written from the ROM labs mvs1-charge-{player,opp}-on (82 .. 259 and 324, 86 .. 263 and 328).
 */
const MOVE_CHARGE = 268;
const CHARGE_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 22, id: 213, pan: -64 },
  { op: "playsewithpan", frame: 54, id: 213, pan: -64 },
  { op: "playsewithpan", frame: 86, id: 213, pan: -64 },
  { op: "playsewithpan", frame: 113, id: 213, pan: -64 },
  { op: "playsewithpan", frame: 135, id: 213, pan: -64 },
  { op: "playsewithpan", frame: 152, id: 213, pan: -64 },
  { op: "loopsewithpan", frame: 172, id: 213, pan: -64, wait: 6, times: 5 },
  { op: "playsewithpan", frame: 264, id: 119, pan: -64 },
];
/**
 * mtr18: Volt Tackle (344): the table walk is gated at the orb's waitforvisualfinish, so SE_M_THUNDERBOLT for each of the five bolt sweeps (pan attacker / target alternating), SE_M_SELF_DESTRUCT
 * (target) with the target shake and SE_M_THUNDERBOLT2 (attacker) with the attacker shake are hand-written from the ROM labs mvs1-volttackle-{player,opp}-on (87 CHARGE, 156 / 175 / 197 / 219 / 241 /
 * 251 / 316; opp 91, 161 / 180 / 202 / 224 / 246 / 256 / 321); on the opponent every SE after the CHARGE is one row later than the 4-row lead difference.
 */
const MOVE_VOLT_TACKLE = 344;
const volttackleOps = (late: number): readonly TimedOp[] => [
  { op: "playsewithpan", frame: 20, id: 213, pan: -64 },
  ...[[89, -64], [108, 63], [130, -64], [152, 63], [174, -64]].map(([frame, pan]): TimedOp => ({ op: "playsewithpan", frame: frame! + late, id: 118, pan: pan! })),
  { op: "playsewithpan", frame: 184 + late, id: 177, pan: 63 },
  { op: "playsewithpan", frame: 249 + late, id: 119, pan: -64 },
];
const VOLT_TACKLE_OPS: readonly (readonly TimedOp[])[] = [volttackleOps(0), volttackleOps(1)];
/**
 * mtr18: Powder Snow (181): SE_M_GUST swept attacker -> target (panse +2) at the start, SE_M_GUST2 on the target after the second snowball volley, then one SE_M_ICY_WIND on the target for each of the
 * eleven ice crystal hits, hand-written from the ROM labs mvs1-powdersnow-{player,opp}-on and mtr18-powdersnow-next-{player,opp}-on. The crystals follow the last snowball's death row, which the pic Y of
 * the attacker and target move (powderSnowLastParticleAge; ICY_WIND of the first crystal = GUST + last - 11 on both orientations): Rattata -> Rattata 230 / opp 233, Rattata -> Snorlax 227 / opp 233.
 */
const MOVE_POWDER_SNOW = 181;
const POWDER_SNOW_ICY_WIND_AFTER_LAST = 8;
const powderSnowOps = (last: number): readonly TimedOp[] => [
  { op: "panse", frame: 19, id: 132, pan: -64, target: 63, inc: 2, wait: 0 },
  { op: "playsewithpan", frame: 89, id: 133, pan: 63 },
  ...Array.from({ length: 11 }, (_, k): TimedOp => ({ op: "playsewithpan", frame: last + POWDER_SNOW_ICY_WIND_AFTER_LAST + 6 * k, id: 137, pan: 63 })),
];
const powderSnowOpsFor = (attackerSide: 0 | 1, last: number | undefined): readonly TimedOp[] => powderSnowOps(last ?? (attackerSide === 0 ? 152 : 154));
/**
 * wbl1: Weather Ball (311), Normal body: SE_M_SWAGGER (attacker) with the dip, SE_M_DETECT with the white blend (the rising ball's death row + the script's own clock, `weatherBallBlend`), and SE_M_MEGA_KICK2 on the
 * target with the hitsplat 46 rows after the blend, hand-written from the ROM labs mvs1-weatherballnormal-{player,opp}-on (lab rows 81 / 155 / 201 player; 85 / 136 / 182 opp). `lead` is the opponent's extra idle rows.
 */
const MOVE_WEATHER_BALL = 311;
const WEATHER_BALL_HIT_AFTER_BLEND = 46;
const WEATHER_BALL_FALL_FIRST_AFTER_DETECT = 19;
/** The bodies that drop three sprites: the sound per drop, the rows between the drops (the script's delays + 2) and the hit sound / its row after SE_M_DETECT. */
const WEATHER_BALL_FALL_SOUNDS: Readonly<Record<string, { readonly drop: number; readonly births: readonly number[]; readonly hit: number; readonly hitAfterDetect: number; readonly crystalSounds?: number; readonly lead?: number }>> = {
  sun: { drop: 144, births: [0, 12, 24], hit: 145, hitAfterDetect: 70 },
  rain: { drop: 142, births: [0, 10, 25], hit: 199, hitAfterDetect: 71 },
  sandstorm: { drop: 131, births: [0, 7, 23], hit: 214, hitAfterDetect: 69 },
  hail: { drop: 242, births: [0, 12, 24], hit: 137, hitAfterDetect: 73, crystalSounds: 7, lead: 3 },
};
const weatherBallOps = (attackerSide: 0 | 1, blend: number | undefined, kind: string | undefined): readonly TimedOp[] => {
  const lead = attackerSide === 0 ? 2 : 1;
  const at = (blend ?? (attackerSide === 0 ? 84 : 62)) + lead;
  const fall = WEATHER_BALL_FALL_SOUNDS[kind ?? ""];
  if (fall) {
    return [
      { op: "playsewithpan", frame: 13, id: 193, pan: -64 },
      { op: "playsewithpan", frame: at, id: 209, pan: 0 },
      ...fall.births.map((b) => ({ op: "playsewithpan" as const, frame: at + WEATHER_BALL_FALL_FIRST_AFTER_DETECT + (fall.lead ?? 0) + b, id: fall.drop, pan: 63 })),
      { op: "playsewithpan", frame: at + fall.hitAfterDetect, id: fall.hit, pan: 63 },
      // IceCrystalEffectShort: one SE_M_ICY_WIND per crystal, delay 4 (= 6 rows) apart.
      ...Array.from({ length: fall.crystalSounds ?? 0 }, (_, k): TimedOp => ({ op: "playsewithpan", frame: at + fall.hitAfterDetect + 6 * k, id: fall.hit, pan: 63 })),
    ];
  }
  return [
    { op: "playsewithpan", frame: 13, id: 193, pan: -64 },
    { op: "playsewithpan", frame: at, id: 209, pan: 0 },
    { op: "playsewithpan", frame: at + WEATHER_BALL_HIT_AFTER_BLEND, id: 141, pan: 63 },
  ];
};
/** mtr19: Bullet Seed (331): the script's SE_M_HORN_ATTACK on the target, one per seed, every 7 rows (the seeds' creation period), from the ROM labs mvs1-bulletseed-{player,opp}-on. */
const MOVE_BULLET_SEED = 331;
const bulletSeedOps = (first: number): readonly TimedOp[] => Array.from({ length: 10 }, (_, k): TimedOp => ({ op: "playsewithpan", frame: first + 7 * k, id: 166, pan: 63 }));
const BULLET_SEED_OPS: readonly (readonly TimedOp[])[] = [bulletSeedOps(33), bulletSeedOps(33)];
/** mtr19: Water Sport (346): three SE_M_SURF on the attacker's pan 46 rows apart, then the fourth swept attacker -> target (panse +2), from the ROM labs mvs1-watersport-{player,opp}-on (73 / 119 / 165 / 211; opp +4), the same frames for both sides (engine frame = ROM frame - 65). */
const MOVE_WATER_SPORT = 346;
const WATER_SPORT_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 8, id: 163, pan: -64 },
  { op: "playsewithpan", frame: 54, id: 163, pan: -64 },
  { op: "playsewithpan", frame: 100, id: 163, pan: -64 },
  { op: "panse", frame: 146, id: 163, pan: -64, target: 63, inc: 2, wait: 0 },
];
/** mtr20: Waterfall (127): eight SE_M_CRABHAMMER on the attacker's pan six rows apart, then SE_M_WATERFALL on the target's pan, from the ROM labs mvs1-waterfall-{player,opp}-on (82 + 6k / 170; opp +4), the same frames for both sides (engine frame = ROM frame - 63). */
const MOVE_WATERFALL = 127;
const WATERFALL_OPS: readonly TimedOp[] = [
  ...Array.from({ length: 8 }, (_, k): TimedOp => ({ op: "playsewithpan", frame: 19 + 6 * k, id: 142, pan: -64 })),
  { op: "playsewithpan", frame: 107, id: 216, pan: 63 },
];
/** mtr20: Twister (239): SE_M_TWISTER on the target's pan as the first leaf spawns, then SE_M_COMET_PUNCH on the target's pan with each of the four hit splats, from the ROM labs mvs1-twister-{player,opp}-on (76 / 218 / 224 / 230 / 236; opp +4), the same engine frames for both sides. */
const MOVE_TWISTER = 239;
const TWISTER_OPS: readonly TimedOp[] = [
  { op: "playsewithpan", frame: 12, id: 235, pan: 63 },
  ...[154, 160, 166, 172].map((frame): TimedOp => ({ op: "playsewithpan", frame, id: 139, pan: 63 })),
];
export interface VariantInputs {
  readonly picY?: (battler: 0 | 1) => number;
  /** powderSnowLastParticleAge of the live attacker / target (computed where the animation modules may be read: battleResolutionPresentationRender.ts). */
  readonly powderSnowLast?: number;
  /** weatherBallBlendAge of the live attacker (computed where the animation modules may be read: battleResolutionPresentationRender.ts). */
  readonly weatherBallBlend?: number;
  /** The weather kind AnimTask_GetWeather picks (battleAnimWeatherOf of the request), which chooses the Weather Ball body. */
  readonly weatherBallKind?: string;
  readonly topY?: (battler: 0 | 1) => number;
  readonly rolloutCounter?: number;
  readonly damage?: number;
  /** GetBattlerElevation of the attacker (gEnemyMonElevation / sCastformElevations; 0 for the player). */
  readonly attackerElevation?: number;
  /** GetWaterSpoutPowerForAnim of the attacker (0..3): which quarter of max HP its current HP is in. */
  readonly attackerHpQuarter?: number;
}
export function variantOf(move: number, turn: number, attackerSide: 0 | 1, { picY, topY, rolloutCounter, damage, attackerElevation, attackerHpQuarter, powderSnowLast, weatherBallBlend, weatherBallKind }: VariantInputs = {}): readonly TimedOp[] {
  if (move === MOVE_SHARPEN) return SHARPEN_OPS;
  if (move === MOVE_SLACK_OFF) return SLACK_OFF_OPS;
  if (move === MOVE_ARM_THRUST) return ARM_THRUST_OPS;
  if (move === MOVE_POISON_GAS) return POISON_GAS_OPS;
  if (move === MOVE_SPLASH) return SPLASH_OPS;
  if (move === MOVE_FURY_ATTACK) return FURY_ATTACK_OPS;
  if (move === MOVE_STRING_SHOT) return STRING_SHOT_OPS;
  if (move === MOVE_IMPRISON) return IMPRISON_OPS;
  if (move === MOVE_PSYCHO_BOOST) return PSYCHO_BOOST_OPS;
  if (move === MOVE_MIND_READER) return MIND_READER_OPS;
  if (move === MOVE_CHARGE) return CHARGE_OPS;
  if (move === MOVE_VOLT_TACKLE) return VOLT_TACKLE_OPS[attackerSide]!;
  if (move === MOVE_BULLET_SEED) return BULLET_SEED_OPS[attackerSide]!;
  if (move === MOVE_WATER_SPORT) return WATER_SPORT_OPS;
  if (move === MOVE_WATERFALL) return WATERFALL_OPS;
  if (move === MOVE_TWISTER) return TWISTER_OPS;
  if (move === MOVE_POWDER_SNOW) return powderSnowOpsFor(attackerSide, powderSnowLast);
  if (move === MOVE_WEATHER_BALL) return weatherBallOps(attackerSide, weatherBallBlend, weatherBallKind);
  if (move === MOVE_LOCK_ON) return LOCK_ON_OPS;
  if (move === MOVE_SACRED_FIRE) return SACRED_FIRE_OPS;
  if (move === MOVE_BLAST_BURN) return BLAST_BURN_OPS;
  if (move === MOVE_HYDRO_CANNON) return HYDRO_CANNON_OPS;
  if (move === MOVE_FRENZY_PLANT) return FRENZY_PLANT_OPS;
  if (move === MOVE_LEECH_LIFE) return LEECH_LIFE_OPS;
  if (move === MOVE_SKULL_BASH) return (turn & 1) === 1 ? SKULL_BASH_STRIKE_OPS : SKULL_BASH_OPS;
  const entry = timing.moves[move];
  if (entry === undefined) return [];
  const turnIndex = turn < timing.turns ? turn : timing.turns - 2 + (turn & 1);
  const slot = turnIndex * timing.sides + attackerSide;
  const counterGrid = entry.counter === undefined ? undefined : timing.counterGrids[entry.counter[slot]!];
  if (counterGrid !== undefined) return timing.variants[counterGrid[rolloutCounter !== undefined && rolloutCounter >= 1 && rolloutCounter <= 5 ? rolloutCounter - 1 : 0]!]!;
  const damageGrid = entry.damage === undefined ? undefined : timing.damageGrids[entry.damage[slot]!];
  if (damageGrid !== undefined && damage !== undefined) return timing.variants[damageGrid[seismicTossDamageLevel(damage)]!]!;
  const flagGrid = entry.flag === undefined || entry.flagKind !== "heal" || damage === undefined ? undefined : timing.flagGrids[entry.flag[slot]!];
  if (flagGrid !== undefined && damage !== undefined) return timing.variants[flagGrid[damage > 0 ? 0 : 1]!]!;
  const elevationGrid = entry.elevation === undefined || attackerElevation === undefined ? undefined : timing.elevationGrids[entry.elevation[slot]!];
  const elevationClass = timing.elevationClasses.indexOf(attackerElevation ?? -1);
  if (elevationGrid !== undefined && elevationClass >= 0) return timing.variants[elevationGrid[elevationClass]!]!;
  const topGrid = entry.top === undefined || topY === undefined ? undefined : timing.topGrids[entry.top[slot]!];
  if (topGrid !== undefined && topY !== undefined) {
    const row = timing.topYs[attackerSide]!.indexOf(topY(attackerSide));
    if (row >= 0) return timing.variants[topGrid[row]!]!;
  }
  const grid = entry.pic === undefined || picY === undefined ? undefined : timing.picGrids[entry.pic[slot]!];
  if (grid !== undefined) {
    const row = timing.picYs[attackerSide]!.indexOf(picY!(attackerSide));
    const column = timing.picYs[1 - attackerSide]!.indexOf(picY!(attackerSide === 0 ? 1 : 0));
    const quarterBase = entry.hp?.[slot] === 1 && attackerHpQuarter !== undefined ? attackerHpQuarter * timing.picYs[attackerSide]!.length * timing.picYs[1 - attackerSide]!.length : 0;
    if (row >= 0 && column >= 0) return timing.variants[grid[quarterBase + row * timing.picYs[1 - attackerSide]!.length + column]!]!;
  }
  return timing.variants[entry.variants[slot]!]!;
}
