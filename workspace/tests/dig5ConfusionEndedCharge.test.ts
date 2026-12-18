// dig5 (docs/aud251-s11-scoreboard-refresh.md "dig5"; T2C s3753 d22 Dig SE 175 +10, T2J s9065 d5 Fly SE 132 +10): a charger whose confusion ends on its own turn runs
// BattleScript_MoveUsedIsConfusedNoMore (a separate presented command) and returns to BattleScriptFirstChargingTurn+0; the SE sits 25 rows after that row on the ROM, the engine put it 10 rows later.
// ROM lab dig5-confend-charge-s5-on (Scene ON; Slowpoke Dig vs Rattata Confuse Ray, lab seed 5: confusion-ended print 1180, first charge SE 175 at 1307 / 1341 / 1375, ENGINE_RNG_SEED 3754135867). Engine replay through b4mEngine.ts. No emulator.
import { describe, expect, it } from "vitest";
import { runB4mEngine } from "./helpers/b4mEngine.ts";

type Engine = { se: Array<[number, number, number]> };
function run(lab: string, seed: number): Engine {
  return runB4mEngine(lab, seed, "on") as Engine;
}

describe("dig5: the charge SE after a confusion-ended head", () => {
  it("lab dig5-confend-charge-s5-on: the Dig charge SE 175 rows are within 1 of ROM 1307 / 1341 / 1375 (were 10 late)", () => {
    const rows = run("dig5-confend-charge-s5-on", 3754135867).se.filter(([, id]) => id === 175).map(([frame]) => frame);
    expect(rows.slice(0, 3).map((frame, i) => frame - [1307, 1341, 1375][i]!).map(Math.abs).every((d) => d <= 1)).toBe(true);
  }, 120000);
});
