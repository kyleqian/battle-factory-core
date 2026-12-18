// snd3: the "<mon> fainted!\p" accept edge (text.c:865 JOY_NEW(A|B) after the last glyph; battle_message.c:74-75) is exact: the engine's first SE_SELECT after SE_FAINT lands on the ROM's frame
// in both scenes, for foe / player faints and an end-turn (Sandstorm) faint, under 1-frame A presses on 17-frame (o) and every-other-frame (q) trains (docs/snd2-sound-residual-ranking.md "snd3").
// These are measurement pins: the engine already matched, so they pass without a src change and fail only if the press gate (GATE_ACCEPT_LEAD_ROWS / promptClear) moves.
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { prepareB4mEngine } from "../tools/integration/b4mEngineRun.ts";

const SE_SELECT = 5;
const SE_FAINT = 16;

// [lab, OFF faint SE, OFF accept SE, ON faint SE, ON accept SE]: ROM frames (labCompare, soundEventProbe)
const ROM: [string, number, number, number, number][] = [
  ["snd3-fz-q0-s1", 344, 382, 401, 440],
  ["snd3-fz-q1-s1", 344, 383, 401, 439],
  ["snd3-fz-o3-s1", 344, 383, 401, 451],
  ["snd3-fz-o9-s1", 344, 389, 401, 440],
  ["snd3-fv-q0-s1", 343, 386, 400, 442],
  ["snd3-fv-q1-s1", 343, 385, 400, 443],
  ["snd3-fv-o5-s1", 343, 385, 400, 453],
  ["snd3-fv-o9-s1", 343, 389, 400, 457],
  ["snd3-pz-q0-s1", 348, 378, 405, 436],
  ["snd3-pz-q1-s1", 348, 379, 405, 435],
  ["snd3-pz-o3-s1", 348, 383, 405, 451],
  ["snd3-pz-o5-s1", 348, 385, 405, 436],
  ["snd3-ps-q0-s1", 260, 294, 317, 350],
  ["snd3-ps-q1-s1", 260, 293, 317, 351],
  ["snd3-lh-q0-s1", 1350, 1380, 1551, 1582],
  ["snd3-lh-q1-s1", 1350, 1381, 1551, 1581],
  ["snd3-sw-q0-s1", 2038, 2076, 2390, 2428],
  ["snd3-sw-q1-s1", 2038, 2077, 2390, 2429],
];

function faintAccept(lab: string, scene: "on" | "off"): [number, number] {
  const se = prepareB4mEngine(lab, { scene }).run(undefined).se as number[][];
  const i = se.findIndex((r) => r[1] === SE_FAINT);
  const accept = se.slice(i + 1).find((r) => r[1] === SE_SELECT);
  return [se[i]![0]!, accept![0]!];
}

describe("snd3: faint \\p accept edge, ROM = engine", () => {
  for (const [lab, offFaint, offAccept, onFaint, onAccept] of ROM) {
    it(`${lab}`, { timeout: 180_000 }, () => {
      expect(faintAccept(lab, "off")).toEqual([offFaint, offAccept]);
      expect(faintAccept(lab, "on")).toEqual([onFaint, onAccept]);
    });
  }
});
