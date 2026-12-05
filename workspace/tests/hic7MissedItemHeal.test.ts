// hic7 (docs/aud251-s11-scoreboard-refresh.md "hic7", T2 s1415): the Leftovers heal of a semi-invulnerable Bounce holder after the foe's MoveMissed print (no HELD_ITEM_EFFECT
// animation) starts 12 rows after MoveEnd (heal glyph ROM 2343 = cmd 2331 + 12), and the foe's Focus Punch pre-pass of the next menu-less turn then sits on the ROM rows (SE 171 2489,
// the tightening print 2609, the Bounce print 2725). ROM labs hic7-fpbounce-on (engine seed 2) and bcm1-bounce-leftovers-plr-on (seed 0: heal glyph 1612, the next print 1757). No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  endsInItemHealAfterMissNoAnimation, FOCUS_PUNCH_PRE_PASS_FORCED_AFTER_ITEM_HEAL_ROWS, FOCUS_PUNCH_SETUP_SCRIPT, forcedTurnPrePassAfterItemHeal,
} from "../src/engine/battleResolutionPresentation.ts";

type Eng = { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, unknown, unknown, Record<string, number>, unknown]> };
const run = (lab: string, seed: string, scene = "on"): Eng => {
  const out = join(mkdtempSync(join(tmpdir(), "hic7-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: seed } });
  return JSON.parse(readFileSync(out, "utf8")) as Eng;
};
const glyph = (data: Eng, frame: number): number => {
  const row = data.cmds.find((cmd) => cmd[0] === frame && cmd[3] === "message")!;
  return row[0] + (row[6].msgLead ?? 0);
};

describe("hic7: screen expiry print after a sleep icon (Scene ON)", () => {
  it("hic7-sleepwo-plr-on: the SideStatusWoreOff glyph sits 1 row after its command (5343), the heal print 5430 - 2", () => {
    const data = run("hic7-sleepwo-plr-on", "0");
    expect(glyph(data, 5342)).toBe(5343);
    const heal = data.cmds.find((cmd) => cmd[0] > 5342 && cmd[3] === "general-animation")!;
    expect(heal[0]).toBe(5430);
  }, 120000);

  it("hic7-sleepwo-plr-off: no lead in Scene OFF (message glyph == command start)", () => {
    const data = run("hic7-sleepwo-plr-off", "0", "off");
    expect(data.cmds.some((cmd) => cmd[3] === "message" && (cmd[6].msgLead ?? 0) === 1)).toBe(false);
  }, 120000);
});

describe("hic7: item heal after a MoveMissed without the item animation (Scene ON)", () => {
  it("hic7-fpbounce-on: heal glyph 2343, SE 171 2489, tightening print 2609, Bounce print 2725", () => {
    const data = run("hic7-fpbounce-on", "2");
    expect(glyph(data, 2331)).toBe(2343);
    expect(data.se.filter(([frame, id]) => id === 171 && frame > 2000).map(([frame]) => frame)).toEqual([2489]);
    expect(glyph(data, 2605)).toBe(2609);
    expect(glyph(data, 2725)).toBe(2725);
  }, 120000);

  it("bcm1-bounce-leftovers-plr-on: heal glyph 1612, the next turn's Bounce print 1757", () => {
    const data = run("bcm1-bounce-leftovers-plr-on", "0");
    expect(glyph(data, 1600)).toBe(1612);
    expect(glyph(data, 1749)).toBe(1757);
  }, 120000);

  it("fpl2's widening stays for a label-only item-heal tail (no MoveMissed before it)", () => {
    const event = (sourceLabel: string, kind = "message") => ({ sequence: 1, provenance: { sourceLabel }, payload: { kind, messageId: "STRINGID_EMPTYSTRING3" } });
    const previous = { events: [event("BattleScript_ItemHealHP_Ret")], beforeRules: { rulesContext: { hitMarker: 0 } } } as never;
    expect(endsInItemHealAfterMissNoAnimation(previous)).toBe(false);
    const segment = {
      beforeRules: { rulesContext: { hitMarker: 0 } }, events: [event(FOCUS_PUNCH_SETUP_SCRIPT)],
      commands: [{ type: "message", eventSequence: 1, timing: Object.freeze({ minimumFrames: 3 }) }],
    } as never;
    expect((forcedTurnPrePassAfterItemHeal(previous, segment) as unknown as { commands: Array<{ timing: { minimumFrames: number } }> }).commands[0]!.timing.minimumFrames).toBe(3 + FOCUS_PUNCH_PRE_PASS_FORCED_AFTER_ITEM_HEAL_ROWS);
  });

  it("only MoveMissed + MoveEnd + heal print qualifies, and never in Scene OFF", () => {
    const message = (sourceLabel: string, sequence: number) => ({ sequence, provenance: { sourceLabel }, payload: { kind: "message", messageId: "STRINGID_PKMNSITEMRESTOREDHEALTH" } });
    const events = [message("BattleScript_MoveMissed", 1), message("BattleScript_MoveEnd", 2), message("BattleScript_ItemHealHP_Ret", 3)];
    expect(endsInItemHealAfterMissNoAnimation({ events, beforeRules: { rulesContext: { hitMarker: 0 } } } as never)).toBe(true);
    expect(endsInItemHealAfterMissNoAnimation({ events, beforeRules: { rulesContext: { hitMarker: 0x80 } } } as never)).toBe(false);
    expect(endsInItemHealAfterMissNoAnimation({ events: [events[2]!], beforeRules: { rulesContext: { hitMarker: 0 } } } as never)).toBe(false);
  });
});
