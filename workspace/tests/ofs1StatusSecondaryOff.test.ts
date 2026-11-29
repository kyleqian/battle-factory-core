// ofs1 (docs/aud251-s11-scoreboard-refresh.md "ofs1" (a)): Scene OFF, a hit's Burn / Paralysis secondary print starts on the ROM row, as the Poison one (psn3) did.
// ROM: hp bar done (`HitFromAtkAnimation+0x8`) -> critmessage, waitmessage, resultmessage, waitmessage, seteffectwithchance (5 rows) -> `MoveEffect{Burn,Paralysis}+0x0` (statusanimation, skipped in OFF) -> printfromtable -> print
// (+3): 9 rows (shb2-*-off 357 -> 366, cbr1-flame-rawst-off / bslam-cheri-off the same chain). The engine had a 2-row status command and no seteffectwithchance tail: the print was 7 rows early.
// Engine seeds reproduce the ROM's damage and status roll (shb2 seekPar.sh, cbr1 seekEng.sh).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function messageStarts(lab: string, seed: number): number[] {
  const out = join(mkdtempSync(join(tmpdir(), "ofs1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "off"], {
    env: { ...process.env, ENGINE_RNG_SEED: String(seed) }, stdio: "pipe",
  });
  return (JSON.parse(readFileSync(out, "utf8")) as { cmds: unknown[][] }).cmds.filter((cmd) => cmd[3] === "message").map((cmd) => cmd[0] as number);
}

function statusMessageStart(lab: string, seed: number): number {
  const out = join(mkdtempSync(join(tmpdir(), "ofs1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", "off"], {
    env: { ...process.env, ENGINE_RNG_SEED: String(seed) }, stdio: "pipe",
  });
  const cmds = (JSON.parse(readFileSync(out, "utf8")) as { cmds: unknown[][] }).cmds;
  const status = cmds.findIndex((cmd) => cmd[3] === "status");
  return cmds.slice(status).find((cmd) => cmd[3] === "message")![0] as number;
}

describe("ofs1 (a): Scene OFF hit -> Burn / Paralysis secondary print", () => {
  it.each([
    ["shb2-bslf-s7-off", 33, 366],
    ["shb2-bslf-s8-off", 19, 365],
    ["shb2-dbrf-s7-off", 42, 359],
    ["cbr1-bslam-cheri-off", 24, 338],
    ["cbr1-flame-rawst-off", 13, 176],
  ])("%s (seed %i): the status message first glyph is ROM row %i", (lab, seed, row) => {
    expect(statusMessageStart(lab, seed)).toBe(row);
  });
});

// ofs1 (b): the cure berry after a status application. ROM `playanimation` Pausex20 ends 3 rows early (Toxic 1), the `updatestatusicon` holds 13 rows before the next action's print (psn4's Poison shape, now Burn / Paralysis / Will-O-Wisp too).
describe("ofs1 (b): Scene OFF cure berry after Burn / Paralysis / Will-O-Wisp / Toxic", () => {
  it.each([
    ["cbr1-flame-rawst-off", 13, [309, 427]],
    ["cbr1-flame-lum-off", 13, [309, 432]],
    ["cbr1-bslam-cheri-off", 24, [498, 616]],
    ["cbr1-wow-rawst-off", 1, [237, 355]],
    ["cbr1-tw-cheri-off", 0, [268, 386]],
    ["cbr1-tox-pecha-off", 1, [241, 356]],
    ["cbr1-tox-lum-off", 1, [241, 366]],
    ["ofs1-tox-lum-surf-off", 5, [241, 368]],
  ])("%s (seed %i): berry print and the next action's print on ROM rows %j", (lab, seed, rows) => {
    const starts = messageStarts(lab, seed);
    const berry = starts.indexOf(rows[0]!);
    expect(berry).toBeGreaterThanOrEqual(0);
    expect(starts[berry + 1]).toBe(rows[1]);
  });
});

// ofs1 (c): Scene OFF "is in love" print (BattleScript_MoveUsedIsInLove+0x3) first glyph: 5 rows after the ROM's EffectDefenseUp row; no -2 on the first print (gsp3's ON-fitted constant, pmk1 zeroed it for ON)
// and the Heal Bell tail (4 - the icon's second row) after the party heal. ROM lab hbt1-inlove-foe-off: 192 after the Attract turn, 1323 after the first Heal Bell.
describe("ofs1 (c): Scene OFF is in love after Attract / Heal Bell", () => {
  it("hbt1-inlove-foe-off: the in-love prints start on ROM rows 192 and 1323", () => {
    const starts = messageStarts("hbt1-inlove-foe-off", 0);
    expect(starts).toContain(192);
    expect(starts).toContain(1323);
  });
});
