// cnf5 (docs/aud251-s11-scoreboard-refresh.md "cnf5", T2M s4963 d16 +9 / s7918 d7 +4): BattleScript_ThrashConfuses after a faint (its print and the send-in) after the thrasher's last hit (the foe's faint print and send-in, a screen's wore-off print)
// opened its confusion SE 176 and the "became confused due to fatigue" print 8 rows late in Scene ON: rcp2's THRASH_CONFUSES_SE_LEAD_ROWS (8) is fitted to an animation that directly follows the last hit only.
// ROM rows: lab cnf5-thr-s2-on (tools/integration/cnf5/mklab.py: a level-50 Dunsparce Thrashes a foe Level 50 Pidgey party, ROM seed 2 ends the lock on a faint, then the foe's replacement; ENGINE_RNG_SEED 53 reproduces the ROM's hp changes).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, ...unknown[]]> };
function run(lab: string, scene: "on" | "off"): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "cnf5-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: "53" } });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}

describe("cnf5: ThrashConfuses after a faint send-in", () => {
  it("Scene ON: SE 176 x6 on the ROM's 1719 + 14k and the fatigue print on the ROM's 1818", () => {
    const data = run("cnf5-thr-s2-on", "on");
    expect(data.se.filter(([, id]) => id === 176).map(([frame]) => frame)).toEqual([1719, 1733, 1747, 1761, 1775, 1789]);
    const messages = data.cmds.filter((row) => row[3] === "message").map((row) => row[0]);
    expect(messages).toContain(1818);
  }, 180000);
});
