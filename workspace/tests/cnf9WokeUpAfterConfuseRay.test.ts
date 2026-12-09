// cnf9 (rule 3; docs/aud251-s11-scoreboard-refresh.md "cnf9"): Confuse Ray's "became confused" message followed by the sleeping foe's wake-up (T2M s7918 d31, T2J s5641 d3 / d11: the woke-up confusion head's SE 176 +3).
// confuseResultMessageTailRows' script rows (setmoveeffect .. goto MoveEnd) are spent in the message hold unless the next action's print counts them as the action transition's own rows; a wake-up print (behind the attackcanceler's
// sleep-clearing status write) is that print too. ROM lab cnf9-wok-1-on (the player Spores, Confuse Rays the sleeping foe, which wakes and is confused): ROM SE 176 on 1887 + 14k, wake-up print 1706, confusion head print 1796; ENGINE_RNG_SEED 5 reproduces the wake turn.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Engine = { se: Array<[number, number, number]>; cmds: Array<[number, number, number, string, ...unknown[]]> };
function run(lab: string, scene: "on" | "off"): Engine {
  const out = join(mkdtempSync(join(tmpdir(), "cnf9-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe", env: { ...process.env, ENGINE_RNG_SEED: "5" } });
  return JSON.parse(readFileSync(out, "utf8")) as Engine;
}

describe("cnf9: the woke-up confusion head after Confuse Ray", () => {
  it("Scene ON: wake-up print on the ROM row 1706, confusion head SE 176 x6 on the ROM's 1887 + 14k", () => {
    const data = run("cnf9-wok-1-on", "on");
    const messages = data.cmds.filter((row) => row[3] === "message").map((row) => row[0]);
    expect(messages).toContain(1706);
    expect(messages).toContain(1796);
    expect(data.se.filter(([, id]) => id === 176).map(([frame]) => frame).slice(-6)).toEqual([1887, 1901, 1915, 1929, 1943, 1957]);
  }, 180000);
});
