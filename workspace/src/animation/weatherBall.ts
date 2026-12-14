/**
 * wbl1: Move_WEATHER_BALL (data/battle_anim_scripts.s): the shared prefix (gVerticalDipSpriteTemplate 8 x +1 on the attacker, the gWeatherBallUpSpriteTemplate ball rising off the
 * top of the screen, SE_M_DETECT with a BG + battler white blend y 10 -> 0) and then one of five bodies that AnimTask_GetWeather picks from the battle's weather (the request's `weather`).
 * `age` is the dense window row (age 0 = the first row of the window).
 */
import { linearTranslationDeltaQ8, linearTranslationOffsetAfterCallbacks } from "./animLinearTranslation.ts";
import { shakeMonOffsetAtTick } from "./shakeMon.ts";
import { shakeMon2OffsetAtTick } from "./shakeMon2.ts";
import { ICE_PUNCH_HIT_FIRST_AGE, icePunchHitCrystals, type IcePunchHitCrystal } from "./icePunch.ts";
import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";

/** The weather kinds the adapter implements (the live adapter declines the others). */
export type WeatherBallKind = "none" | "sun" | "rain" | "sandstorm" | "hail";
export const WEATHER_BALL_IMPLEMENTED_KINDS: readonly WeatherBallKind[] = ["none", "sun", "rain", "sandstorm", "hail"];
export const weatherBallImplemented = (kind: WeatherBallKind): boolean => WEATHER_BALL_IMPLEMENTED_KINDS.includes(kind);

const DIP_FIRST_AGE = 1;
const BALL_UP_FIRST_AGE = 10;
/** The white blend starts this many rows after the rising ball's last visible row + 1 (the ROM's own waitforvisualfinish / delay 15 / SE chain). */
const BLEND_AFTER_BALL_GONE = 27;
const BLEND_ROWS = 5;
const DOWN_BIRTH_AFTER_BLEND = 18;
const DOWN_TICKS = 25;
const HIT_AFTER_BLEND = 46;
const WINDOW_AFTER_BLEND = 81;
/** The opponent's script ends one row earlier on the sound clock (the ROM's hit SE follows SE_M_MEGA_KICK2 by 38 rows on both sides). */
const windowAfterBlend = (side: 1 | -1): number => (side === 1 ? WINDOW_AFTER_BLEND : WINDOW_AFTER_BLEND - 1);

export interface WeatherBallPoint { readonly x: number; readonly y: number }
export interface WeatherBallEmber extends WeatherBallPoint { readonly frame: number; readonly step: number }
/** gRockScatterSpriteTemplate sprite: BasicRock cell and the affine-anim tick it is displayed on. */
export interface WeatherBallScatterRock extends WeatherBallPoint { readonly cell: number; readonly step: number }

/**
 * The bodies that drop three AnimWeatherBallDown sprites onto the target (args x, y) and then ShakeMon it: `births` are the rows after the first birth (the script's own delays + 2),
 * `hitAfterLast` the rows from the last birth to the ShakeMon, `window` the rows from the blend start to the end of the window (opponent attacker: `windowOpp`).
 * WeatherBallFire: gWeatherBallFireDownSpriteTemplate embers. WeatherBallWater: gWeatherBallWaterDownSpriteTemplate drops (SMALL_BUBBLES tiles 4..7, affine 0x150).
 */
interface FallBody { readonly offsets: readonly (readonly [number, number])[]; readonly births: readonly number[]; readonly hitAfterLast: number; readonly window: number; readonly windowOpp: number; /** Extra rows before the first birth (the second loadspritegfx of WeatherBallIce). */ readonly lead?: number }
const BIRTH_AFTER_BLEND = 18;
const FALL_BODIES: Readonly<Partial<Record<WeatherBallKind, FallBody>>> = {
  sun: { offsets: [[40, 10], [-40, 20], [0, 0]], births: [0, 12, 24], hitAfterLast: 28, window: 120, windowOpp: 119 },
  rain: { offsets: [[50, 10], [-20, 20], [0, 0]], births: [0, 10, 25], hitAfterLast: 28, window: 97, windowOpp: 96 },
  sandstorm: { offsets: [[30, 0], [-40, 20], [0, 0]], births: [0, 7, 23], hitAfterLast: 28, window: 95, windowOpp: 94 },
  hail: { offsets: [[-40, 20], [40, 0], [0, 0]], births: [0, 12, 24], hitAfterLast: 28, window: 147, windowOpp: 146, lead: 3 },
};
/** WeatherBallSandstorm: gRockScatterSpriteTemplate args (x, y, amplitude, BasicRock cell) at GetBattlerSpriteCoord(target, BATTLER_COORD_X / _Y) (the battle position, not the pic-offset point). */
const ROCK_SCATTER: readonly (readonly [number, number, number, number])[] = [[-12, 27, 2, 3], [8, 28, 3, 4], [-4, 30, 2, 3], [12, 25, 4, 4]];
const ROCK_SCATTER_LAST_STEP = 16;

/** AnimRockScatter_Step after `n` callbacks: x2 += (data[3] += argX) / 40, y2 -= Sin(data[0] += 8, amplitude). */
function rockScatterOffset(argX: number, amplitude: number, n: number): WeatherBallPoint {
  let x2 = 0, y2 = 0;
  for (let k = 1; k <= n; k += 1) {
    x2 += Math.trunc((argX * k) / 40);
    y2 -= (amplitude * GBA_SINE_TABLE_256[(8 * k) & 0xff]!) >> 8;
  }
  return { x: x2, y: y2 };
}

export interface WeatherBallState {
  readonly attackerY2: number;
  readonly whiteBlend: boolean;
  readonly ballUp: WeatherBallPoint | null;
  readonly ballDown: WeatherBallPoint | null;
  readonly hitsplat: WeatherBallPoint | null;
  readonly targetY2: number | null;
  /** The ShakeMon2 x2 of the Sandstorm / Ice bodies (null otherwise). */
  readonly targetX2: number | null;
  readonly scatter: readonly WeatherBallScatterRock[];
  /** WeatherBallIce: the seven IceCrystalEffectShort sprites after the ShakeMon2. */
  readonly crystals: readonly IcePunchHitCrystal[];
  /** The AnimWeatherBallDown sprites in flight (Fire: ember frame; Water: one frame). */
  readonly fallers: readonly WeatherBallEmber[];
}

function dipY2(age: number): number {
  const tick = age - DIP_FIRST_AGE + 1;
  if (tick < 1) return 0;
  if (tick <= 8) return tick;
  if (tick <= 10) return 8;
  return Math.max(0, 18 - tick);
}

interface BallUpTrack { readonly points: readonly WeatherBallPoint[]; readonly lastVisible: number }

const upCache = new Map<string, BallUpTrack>();
/** AnimWeatherBallUp(_Step): points[k] is the ball center after k steps; destroyed once y + y2 < -32. */
function ballUpTrack(attacker: WeatherBallPoint, side: 1 | -1): BallUpTrack {
  const key = `${attacker.x},${attacker.y},${side}`;
  let track = upCache.get(key);
  if (track) return track;
  const d0 = side === 1 ? 5 : -10;
  let d1 = -40, d2 = 0, d3 = 0;
  const points: WeatherBallPoint[] = [{ x: attacker.x, y: attacker.y }];
  for (;;) {
    d2 += d0;
    d3 += d1;
    const x2 = Math.trunc(d2 / 10), y2 = Math.trunc(d3 / 10);
    if (d1 < -20) d1 += 1;
    points.push({ x: attacker.x + x2, y: attacker.y + y2 });
    if (attacker.y + y2 < -32) break;
  }
  const lastVisible = points.findIndex((p) => p.y + 16 <= 0);
  track = { points, lastVisible: lastVisible < 0 ? points.length : lastVisible };
  upCache.set(key, track);
  return track;
}

/** The first row the white blend is on (the ball's gone row + the script's own clock). */
export function weatherBallBlendAge(attacker: WeatherBallPoint, side: 1 | -1): number {
  return BALL_UP_FIRST_AGE + ballUpTrack(attacker, side).lastVisible + BLEND_AFTER_BALL_GONE;
}

/** The window length (rows [S, E]) of the body for these battlers. */
export function weatherBallWindowRows(attacker: WeatherBallPoint, side: 1 | -1, kind: WeatherBallKind = "none"): number {
  const body = FALL_BODIES[kind];
  return weatherBallBlendAge(attacker, side) + (body ? (side === 1 ? body.window : body.windowOpp) : windowAfterBlend(side));
}

/** AnimWeatherBallDown: the sprite starts (x + args[4] -/+ 30, args[5] - 80/-20) and ends at its spawn point + (args[4], args[5]) after `ticks`. */
function weatherBallDownAt(step: number, target: WeatherBallPoint, side: 1 | -1, argX: number, argY: number): WeatherBallPoint {
  const targetIsPlayer = side === -1;
  const startX = target.x + argX + (targetIsPlayer ? 30 : -30);
  const startY = argY + (targetIsPlayer ? -20 : -80);
  const endX = target.x + argX, endY = target.y + argY;
  const at = Math.min(step, DOWN_TICKS);
  return {
    x: startX + linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(endX - startX, DOWN_TICKS), at, DOWN_TICKS),
    y: startY + linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(endY - startY, DOWN_TICKS), at, DOWN_TICKS),
  };
}

export function weatherBallAtAge(
  age: number,
  attacker: WeatherBallPoint,
  target: WeatherBallPoint,
  side: 1 | -1,
  kind: WeatherBallKind = "none",
  targetCoord: WeatherBallPoint = target,
): WeatherBallState {
  const body = FALL_BODIES[kind];
  const up = ballUpTrack(attacker, side);
  const upStep = age - BALL_UP_FIRST_AGE;
  const ballUp = upStep >= 1 && upStep < up.lastVisible ? up.points[upStep]! : null;
  const blend = weatherBallBlendAge(attacker, side);
  const whiteBlend = age >= blend && age < blend + BLEND_ROWS;
  const birth = blend + DOWN_BIRTH_AFTER_BLEND;
  let ballDown: WeatherBallPoint | null = null;
  const downStep = age - birth;
  if (!body && downStep >= 0 && downStep <= DOWN_TICKS + 1) {
    // AnimWeatherBallDown: from the off-screen start (x -/+30 of the target, y -80 / -20) to the target point.
    const targetIsPlayer = side === -1;
    const startX = target.x + (targetIsPlayer ? 30 : -30);
    const startY = targetIsPlayer ? -20 : -80;
    ballDown = {
      x: startX + linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(target.x - startX, DOWN_TICKS), Math.min(downStep, DOWN_TICKS), DOWN_TICKS),
      y: startY + linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(target.y - startY, DOWN_TICKS), Math.min(downStep, DOWN_TICKS), DOWN_TICKS),
    };
  }
  const fallers: WeatherBallEmber[] = [];
  if (body) {
    body.offsets.forEach(([argX, argY], i) => {
      const step = age - (blend + BIRTH_AFTER_BLEND + (body.lead ?? 0) + body.births[i]!);
      if (step >= 1 && step <= DOWN_TICKS + 1) fallers.push({ ...weatherBallDownAt(step, target, side, argX, argY), frame: Math.floor(step / 4) % 5, step });
    });
  }
  const hitAge = body ? blend + BIRTH_AFTER_BLEND + (body.lead ?? 0) + body.births[2]! + body.hitAfterLast : blend + HIT_AFTER_BLEND;
  const hitTick = age - hitAge;
  const scatter: WeatherBallScatterRock[] = [];
  if (kind === "sandstorm" && hitTick >= 0 && hitTick <= ROCK_SCATTER_LAST_STEP) {
    // OAM order: the lower-slot (later-drawn, on top) sprite is the one with the larger y; ties keep creation order on top.
    for (const [argX, argY, amplitude, cell] of ROCK_SCATTER) {
      const offset = rockScatterOffset(argX, amplitude, hitTick + 1);
      scatter.push({ x: targetCoord.x + argX + offset.x, y: targetCoord.y + argY + offset.y, cell, step: hitTick + 2 });
    }
    scatter.sort((a, b) => a.y - b.y);
  }
  const shake2 = (kind === "sandstorm" || kind === "hail") && hitTick >= 0 ? shakeMon2OffsetAtTick(2, 0, 8, 1, hitTick) : null;
  return {
    attackerY2: dipY2(age),
    whiteBlend,
    ballUp,
    ballDown,
    fallers,
    hitsplat: !body && hitTick >= 0 && hitTick < 10 ? { x: target.x + (side === 1 ? -10 : 10), y: target.y } : null,
    scatter,
    crystals: kind === "hail" && hitTick >= 0 ? icePunchHitCrystals(hitTick + ICE_PUNCH_HIT_FIRST_AGE, target, side) : [],
    targetX2: shake2 ? shake2.x2 : null,
    targetY2: shake2 ? shake2.y2 : hitTick >= 0 ? shakeMonOffsetAtTick(0, 3, 8, 1, hitTick).y2 : null,
  };
}

/** sAffineAnim_BasicRock_0 (-5 rotation per tick) after `step` ticks, as the Rock Blast player-side matrix. */
export function weatherBallRockMatrix(step: number): readonly [number, number, number, number] {
  const angle = (step * 5) & 0xff;
  const sine = GBA_SINE_TABLE_256[angle]!;
  const cosine = GBA_SINE_TABLE_256[(angle + 64) & 0xff]!;
  return [cosine, sine, -sine, cosine];
}
