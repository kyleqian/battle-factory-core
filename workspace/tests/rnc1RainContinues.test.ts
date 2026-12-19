// rnc1 (docs/rnc1-rain-continues.md; fcs1 finding 1): at the end of a rainy turn the ROM plays B_ANIM_RAIN_CONTINUES = General_Rain
// (battle_anim_scripts.s:10511-10522) under "Rain continues to fall."; ours drew nothing (it asked for Rain Dance's body words under a
// move key the tick seam never activates) and held the command for Rain Dance's 187-row body. General_Rain is now drawn from its own
// reducer (rainDance.ts generalRainAtAge) with the words the tick seam records for the event, and the command is 122 rows.
// ROM values: the frame catcher's seed 19 Scene ON round (makeTrace --seed 19 --scene on --policy winning-swap), battle 2, first rain
// turn, re-run with a per-frame RAM watch (.integration/evidence/fix-rain/probe): ROM frame 13170 = command row 0 (the row the
// `waitmessage` ends), gAnimScriptActive rises at 13172, SE_M_RAIN_DANCE at 13175, the 80 words at 13189 + 3k, the script ends at
// 13292. The engine's frames outside the effect were already pixel-identical to the ROM's (12404 == 13170).
// fop1 (docs/fop1-first-opponent-order.md: a new challenge's first opponent is rolled in the ROM's order) moved seed 19's round: its
// battle 2 no longer has rain. The played-turn test now uses the catcher's seed 12 Scene ON (the only seed of 0..29 with a rain turn in
// its first 20,000 frames: battle 1, LUVDISC's RAIN DANCE), recorded the same way (the same RAM watch over the catcher's ROM run,
// .integration/evidence/fix-first-opponent/rain/): ROM frame 7622 = command row 0, gAnimScriptActive rises at 7624, the 80 words at
// 7641 + 3k, the script ends at 7744; with those words all 122 command rows of both rain turns are pixel-identical to the ROM's. The
// reducer test keeps seed 19's RAM-read words and rows (ROM values of General_Rain itself, whatever battle).
// rpa3d (a battle starts from the live RNG at its inBattle frame: seed 12's battle 1 moved, still LUVDISC's RAIN DANCE and a first rain turn): re-recorded
// from a new frame catcher run of the catcher's trace (makeTrace --seed 12 --scene on --policy winning-swap --battles 1 --max-frames 20000;
// CATCHER_WATCH=1 CATCHER_RNG2=1, .integration/evidence/rpa3d/rain/: 70 / 70 menus followed, 0 sound differences): ROM frame 10380 = command row 0,
// gAnimScriptActive rises at 10382, SE_M_RAIN_DANCE at 10385, the 80 words at 10399 + 3k (each spawn frame steps gRng2Value 5 times: the frame's
// own step, then the four words), the script ends at 10502; the 20 pinned rows with those words are the ROM's frames.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { FactorySession } from "../src/factorySession.ts";
import { render } from "../src/engine/core.ts";
import { createBattleResolutionPresentationRenderView } from "../src/engine/battleResolutionPresentationRender.ts";
import { RAIN_CONTINUES_COMMAND_FRAMES, weatherContinuesCommandFrames } from "../src/engine/battleResolutionPresentation.ts";
import { advancePresentationRngHost, type PresentationRngHost } from "../src/engine/presentationRngHost.ts";
import { generalAnimationPresentationRngKey } from "../src/engine/wordsOrderUnits.ts";
import {
  generalRainAtAge, GENERAL_RAIN_SCRIPT_ROWS, GENERAL_RAIN_SE_AGE, GENERAL_RAIN_SPAWN_AGES,
} from "../src/animation/rainDance.ts";
import type { EngineState } from "../src/engine/core.ts";
import { ActionLog, RandomPlayer, Rng } from "../tools/soak/randomRoundSoakDriver.ts";

/** The ROM's 20 spawn rows of words (x0, y0, x1, y1), gRng2Value read after every frame: draws at 13189 + 3k. */
const ROM_WORDS: readonly (readonly number[])[] = [[26133, 46233, 42852, 30954], [38055, 47081, 25395, 42357], [49155, 4604, 65430, 34184],
  [64669, 34100, 38055, 13318], [3510, 57060, 42611, 32396], [57403, 13568, 41293, 64018], [52698, 33705, 8511, 46035],
  [29996, 4838, 64065, 25656], [48042, 26397, 29877, 42556], [21927, 29367, 22154, 44360], [47659, 48256, 45700, 36818],
  [35780, 31465, 61132, 27860], [44112, 11944, 56423, 35004], [51281, 28675, 26574, 31862], [56802, 64350, 16482, 49308],
  [118, 51188, 26060, 12879], [19777, 59665, 38909, 3426], [51856, 16476, 16847, 40379], [30798, 1654, 28833, 14270],
  [11776, 36137, 18306, 63280]];

/** Seed 12's first rain turn (rpa3d re-record): the ROM's 20 spawn rows of words, gRng2Value read after every frame: draws at 10399 + 3k. */
const ROM_WORDS_SEED12: readonly (readonly number[])[] = [
  [2693, 33365, 51860, 33625], [1011, 45562, 43918, 55950], [12907, 37711, 32261, 9763], [55832, 15603, 732, 26879], [15749, 37827, 38804, 49832],
  [37181, 49406, 11950, 20598], [57906, 40036, 30594, 59141], [64747, 42409, 50121, 30932], [27091, 13998, 6289, 46243],
  [65038, 12904, 23999, 52435], [19670, 23436, 18148, 56065], [4461, 44919, 20581, 41112], [58796, 48588, 37669, 64404],
  [17285, 30896, 45518, 62628], [56755, 8594, 22224, 26283], [33091, 61578, 27858, 44299], [4468, 12114, 25274, 45223], [32851, 25470, 8652, 24837],
  [47559, 39928, 6946, 7138], [35575, 50297, 11797, 39213]
];

/**
 * Seed 12: ROM frame 10380 + row (rpa3d re-record; 7622 + row before it) -> sha256 of the RGB framebuffer (16 hex). 0 / 9 / 97 / 121: the field as it is. (fop1 re-pin; seed
 * 19's before it, ROM frame 13170 + row: 0 81e63a98015946ce, 10 d16059a13cc713c9, 30 131c59b0324ab51e, 96 136f13d2ff17a843, ...)
 */
const ROM_FRAMES: Readonly<Record<number, string>> = {
  0: "264367bb5f58b5b0", 9: "264367bb5f58b5b0", 10: "4776feb8fcc00bfc", 13: "7a28dced57a4bf46", 16: "652eb0e532bf695c", 19: "38c7c7ebc9d44ef3",
  20: "38c7c7ebc9d44ef3", 21: "e8c1c6b61f85ae46", 30: "1f2b4b04f38b8d18", 45: "6cba1fe50ca05fdf", 60: "1e6a0abf754e7460", 78: "c4b4e4f8cd2ad1a9",
  82: "53bc7d3f1280ba34", 83: "376242ebe859bd32", 86: "1d105a0272303d42", 89: "00793d2e3b803282", 92: "144f3b8e26774683", 96: "36a18fca31b7454d",
  97: "264367bb5f58b5b0", 121: "264367bb5f58b5b0",
};

/** The coefficient each ROM frame shows (5 field / battler pixels unblended by BlendPalette's formula), by script row (13172 + row). */
const ROM_SHOWN_COEFFICIENT: readonly (readonly [number, number])[] = [[0, 0], [7, 0], [8, 1], [11, 2], [14, 3], [17, 4], [80, 4],
  [81, 3], [84, 2], [87, 1], [90, 0], [119, 0]];

const sha = (state: EngineState) => {
  const rgba = render(state);
  const rgb = Buffer.alloc(240 * 160 * 3);
  for (let p = 0, q = 0; p < rgba.length; p += 4, q += 3) { rgb[q] = rgba[p]!; rgb[q + 1] = rgba[p + 1]!; rgb[q + 2] = rgba[p + 2]!; }
  return createHash("sha256").update(rgb).digest("hex").slice(0, 16);
};

/** The host with `key`'s recorded words replaced by the ROM's (render-only: nothing else of the host changes). */
const withRomWords = (state: EngineState, key: string): EngineState => {
  const host = state.presentationRng.host!;
  const bodies = host.bodies.map((body) => body.key === key ? { ...body, words: { ...body.words, draws: ROM_WORDS_SEED12 } } : body);
  return { ...state, presentationRng: { ...state.presentationRng, host: { ...host, bodies } as PresentationRngHost } };
};

type Row = { frame: number; state: EngineState; type: string | undefined; animation: unknown };

/** Seed 12 Scene ON (the catcher trace's player): play to battle 1's first RAIN_CONTINUES command and through 125 rows after it. */
function firstRainTurn() {
  const session = new FactorySession({ battleScene: "on", gameplaySeed: 3166254468, presentationSeed: 3997774045, start: "draft",
    challengeRequest: "hold" });
  const sounds: { frame: number; id: number | null; kind: string }[] = [];
  session.attachSoundSink({ push: (event) => sounds.push({ frame: event.frame, id: event.id, kind: event.kind }) });
  const player = new RandomPlayer(new Rng(12), new ActionLog(false), "winning-swap");
  let start: Row | null = null;
  const rows: Row[] = [];
  for (let frame = 0; frame < 20_000 && rows.length < 126; frame += 1) {
    session.tick(player.decide(session.state));
    const r = session.state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = r?.segments[r.segmentIndex]?.commands[r.commandIndex];
    if (start === null && command?.type === "general-animation" && command.animation === "RAIN_CONTINUES"
      && r!.lifecycle.phase === "presenting" && r!.lifecycle.phaseElapsed === 0) {
      start = { frame: session.frame, state: session.state, type: command.type, animation: command.animation };
    }
    if (start !== null) rows.push({ frame: session.frame, state: session.state, type: command?.type, animation: command && "animation" in command ? command.animation : undefined });
  }
  if (start === null) throw new Error("no RAIN_CONTINUES command in seed 12's first 20000 frames");
  const r = start.state.factoryRoundBattleOrchestrator!.battleResolutionPresentation!;
  const command = r.segments[r.segmentIndex]!.commands[r.commandIndex]!;
  if (command.type !== "general-animation") throw new Error("expected the general animation");
  const key = generalAnimationPresentationRngKey(r.resolutionId.requestId, r.segmentIndex, command.eventSequence);
  return { start, rows, key, command, sounds };
}

describe("rnc1: General_Rain at \"Rain continues to fall.\" (Scene ON)", () => {
  it("General_Rain's rows: the ROM's shown blend, drop lifetimes and script end (RAM-read rows)", () => {
    for (const [age, coefficient] of ROM_SHOWN_COEFFICIENT) {
      expect(generalRainAtAge(age, { draws: ROM_WORDS, occupiedSpriteSlots: [] }).hardwareCoefficient, `row ${age}`).toBe(coefficient);
    }
    const shown = (age: number) => generalRainAtAge(age, { draws: ROM_WORDS, occupiedSpriteSlots: [] }).displayedDrops;
    // The pair drawn on row 17 (13189) is first on screen on row 19 (13191: x 213 / 132, y 73 / 74 -> drops at OAM x 205 / 124).
    expect(shown(18)).toEqual([]);
    expect(shown(19).map((drop) => [drop.x, drop.y, drop.attr[1] & 0x1ff, drop.attr[0] & 0xff])).toEqual([[213, 73, 205, 57], [132, 74, 124, 58]]);
    // The last pair (drawn on row 74) is on screen through row 94 (13266); row 95 (13267) is the field as it is.
    expect(shown(94).length).toBeGreaterThan(0);
    expect(shown(95)).toEqual([]);
    expect(GENERAL_RAIN_SPAWN_AGES.at(-1)).toBe(74);
    // gAnimScriptActive: TRUE through row 119, FALSE at 120 (13292): the SE row 3 + the 117 rows IsSEPlaying holds SE_M_RAIN_DANCE.
    expect(GENERAL_RAIN_SE_AGE).toBe(3);
    expect(GENERAL_RAIN_SCRIPT_ROWS).toBe(120);
    expect(generalRainAtAge(119, { draws: ROM_WORDS, occupiedSpriteSlots: [] }).active).toBe(true);
    expect(generalRainAtAge(120, { draws: ROM_WORDS, occupiedSpriteSlots: [] }).active).toBe(false);
    // The command: jumpifbyte + playanimation (2 rows) + the script's 120; `end2` then runs where the rain-stopped branch's runs + 122.
    expect(RAIN_CONTINUES_COMMAND_FRAMES).toBe(122);
    expect(weatherContinuesCommandFrames("RAIN_CONTINUES")).toBe(122);
  });

  it("seed 12 battle 1, first rain turn: the ROM's frames with the ROM's words, the SE on row 5, 122 rows, the shared stream untouched", () => {
    const { start, rows, key, command, sounds } = firstRainTurn();
    expect(command.timing.minimumFrames).toBe(122);
    // The command holds rows 0..121; row 122 is the next command.
    expect(rows.slice(0, 122).every((row) => row.type === "general-animation" && row.animation === "RAIN_CONTINUES")).toBe(true);
    expect(rows[122]!.animation).not.toBe("RAIN_CONTINUES");
    // SE_M_RAIN_DANCE on command row 5 (seed 12's ROM: 10385 = 10380 + 5; seed 19's: 13175 = 13170 + 5), once.
    expect(sounds.filter((s) => s.kind === "se" && s.id === 127 && s.frame >= start.frame).map((s) => s.frame - start.frame)).toEqual([5]);
    // Every pinned row with the ROM's words is the ROM's frame.
    for (const [row, hash] of Object.entries(ROM_FRAMES)) {
      expect(sha(withRomWords(rows[Number(row)]!.state, key)), `row ${row}`).toBe(hash);
    }
    // With the session's own words (faithful random) the rain is drawn too: a live General_Rain body, not the field as it is.
    const r = rows[30]!.state.factoryRoundBattleOrchestrator!.battleResolutionPresentation!;
    const effect = createBattleResolutionPresentationRenderView(r, rows[30]!.state.presentationRng.host).effect;
    expect(effect).toMatchObject({ type: "move", age: 28, request: { moveId: 240, generalRain: true } });
    expect(sha(rows[30]!.state)).not.toBe(ROM_FRAMES[0]);
    // The general animation's words are the sub-stream recorded at row 0; through the command the shared stream only takes its
    // per-frame step (no body is activated, nothing is drawn from it).
    const hostAt = (row: number) => rows[row]!.state.presentationRng.host!;
    expect(hostAt(0).bodies.some((body) => body.key === key)).toBe(true);
    for (let row = 1; row < 122; row += 1) {
      expect(hostAt(row).bodies).toBe(hostAt(row - 1).bodies);
      expect(hostAt(row).state).toEqual(advancePresentationRngHost(hostAt(row - 1)).state);
    }
  });
});
