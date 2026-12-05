// cnf4 (docs/aud251-s11-scoreboard-refresh.md "cnf4", dig2 shape D, T2L 1489 d14 -4): the foe's confusion-ended head ("snapped out of its confusion", BattleScript_MoveUsedIsConfusedNoMore) that opens the turn
// before a locked continuation (a two-turn strike, Rollout / Ice Ball, Thrash) opened 10 rows early in Scene ON (no menu of its own: the engine's first command sits on the press, the ROM's script 6 + 3 + 1 later)
// and the two-turn used print then came 6 rows late; Scene OFF's head was exact and its two-turn used print 7 rows early. ROM rows: labs dig2-confend-dig-on (ROM seed 3, ENGINE_RNG_SEED 2) and its
// cnf4-confend-{fly,bounce,rollout,icebl}-s3-on copies (tools/integration/cnf4/mklab.py). A plain Tackle turn after the same head was already exact (cnf4-confend-tackle-s3-on, not replayed: its damage cannot be aligned). No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TWO_TURN_AFTER_CONFUSION_PRINT_ROWS, TWO_TURN_AFTER_FIRST_CONFUSION_PRINT_ROWS } from "../src/engine/battleResolutionPresentation.ts";

type Engine = { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, ...unknown[]]> };
function run(lab: string, scene: "on" | "off"): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "cnf4-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: "2" } });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}
const turn2Messages = (data: Engine) => data.cmds.filter((row) => row[1] === 1 && row[3] === "message").map((row) => row[0]);

describe("cnf4: confusion-ended head before a locked continuation, first in the turn", () => {
  it("keeps the hih1 gap for a head after a MoveEnd and owes 6 more rows after a head that opens the turn", () => {
    expect(TWO_TURN_AFTER_CONFUSION_PRINT_ROWS).toBe(68);
    expect(TWO_TURN_AFTER_FIRST_CONFUSION_PRINT_ROWS).toBe(74);
  });
  it("Scene ON Dig: head glyph on ROM 1173 (command 1163 + 10 lead), strike SE 141 / 13 / 16 on ROM 1347 / 1385 / 1601", () => {
    const data = run("dig2-confend-dig-on", "on");
    expect(turn2Messages(data).slice(0, 2)).toEqual([1163, 1279]);
    const turn2Se = data.se.filter(([frame]) => frame > 1100).map(([frame, id]) => [frame, id]);
    expect(turn2Se).toEqual(expect.arrayContaining([[1347, 141], [1385, 13], [1601, 16]]));
  }, 120000);
  it("Scene ON Fly / Bounce: the strike's used message command on ROM 1286 / 1287 minus the 13-row message lead", () => {
    for (const lab of ["cnf4-confend-fly-s3-on", "cnf4-confend-bounce-s3-on"]) {
      expect(turn2Messages(run(lab, "on")).slice(0, 2)).toEqual([1163, 1279]);
    }
  }, 240000);
  it("Scene ON Rollout / Ice Ball: the head opens on the ROM's 1172 (command 1163) and the used print follows at 1277 (command 1278)", () => {
    for (const lab of ["cnf4-confend-rollout-s3-on", "cnf4-confend-icebl-s3-on"]) {
      expect(turn2Messages(run(lab, "on")).slice(0, 2)).toEqual([1163, 1278]);
    }
  }, 240000);
  it("Scene OFF: head 1173 (exact before); the Dig / Fly / Bounce strike's move animation opens 7 / 7 / 8 rows later (ROM used glyph 1286 / 1286 / 1287)", () => {
    const moveAnimation = (data: Engine) => data.cmds.find((row) => row[1] === 1 && row[3] === "move-animation")![0];
    const expected: Record<string, number> = { "dig2-confend-dig-on": 1307, "cnf4-confend-fly-s3-on": 1307, "cnf4-confend-bounce-s3-on": 1311 };
    for (const lab of Object.keys(expected)) {
      const data = run(lab, "off");
      expect(turn2Messages(data)[0]).toBe(1173);
      expect(moveAnimation(data)).toBe(expected[lab]);
    }
  }, 360000);
});
