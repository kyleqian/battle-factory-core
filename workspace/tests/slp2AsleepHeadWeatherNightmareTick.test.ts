import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// slp2 (docs/aud251-s11-scoreboard-refresh.md "slp2", ISSUES #219 t2i1 leads 6 / 8): (1) Scene ON, the asleep head after a weather move's message (Hail / Sandstorm, `BattleScript_MoveWeatherChange`)
// opened 9 rows early (SE 197); (2) the end-turn Nightmare tick after the sleeper's asleep head opened 10 rows early ON (SE 121) / 8 OFF (print). ROM rows: labCompare --match-damage on
// tools/battle-lab/slp2-{wxhead,nmtick}-{on,off}.json (tools/integration/slp2/mklabs.py), engine seeds 1 (wxhead) / 31 (nmtick).
function engine(lab: string, seed: number, scene: "on" | "off"): { sounds: Array<readonly [number, number]>; hps: number[] } {
  const dir = mkdtempSync(join(tmpdir(), "slp2-"));
  try {
    const out = join(dir, "eng.json");
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene],
      { stdio: "ignore", env: { ...process.env, ENGINE_RNG_SEED: String(seed) } });
    const json = JSON.parse(readFileSync(out, "utf8")) as { sounds: Array<[number, string, number]>; hps: Array<[number, number, number, number]> };
    return { sounds: json.sounds.filter(([, kind, id]) => kind === "se" && id !== 5).map(([row, , id]) => [row, id] as const), hps: json.hps.map(([row]) => row) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("slp2 asleep head after a weather move (Scene ON)", () => {
  it("the head's SE 197 after Hail on ROM row 1569 and after Sandstorm on 2742", () => {
    const sounds = engine("slp2-wxhead-on", 1, "on").sounds.filter(([, id]) => id === 197);
    expect(sounds.slice(-2)).toEqual([[1569, 197], [2742, 197]]);
  });
});

describe("slp2 end-turn Nightmare tick after the asleep head", () => {
  it("Scene ON: the first tick's SE 121 on ROM row 1806 (the cast's SE 121 on 1260, the head's SE 197 on 1594)", () => {
    const sounds = engine("slp2-nmtick-on", 31, "on").sounds;
    expect(sounds.filter(([, id]) => id === 121).slice(0, 2)).toEqual([[1260, 121], [1806, 121]]);
    expect(sounds.find(([row, id]) => id === 197 && row > 1500)).toEqual([1594, 197]);
  });
  it("Scene OFF: the first tick's bar (print ROM 1464 + 102) on row 1566", () => {
    expect(engine("slp2-nmtick-off", 31, "off").hps[2]).toBe(1566);
  });
});
