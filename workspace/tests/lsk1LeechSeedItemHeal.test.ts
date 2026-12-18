// lsk1 (docs/aud251-s11-scoreboard-refresh.md "lsk1"): Scene OFF, the Leftovers heal print right after a Leech Seed USE (BattleScript_DoLeechSeed message -> MoveEnd -> ItemHealHP_End2)
// opens on the ROM's row: ROM lab tools/battle-lab/lsk1-leechuse2-foe-on.json (damage-matched engine seed 124482551), BattleScript_ItemHealHP_Ret+0xa = frame 1561, the hp bar 112 rows later.
import { describe, expect, it } from "vitest";
import { runB4mEngine } from "./helpers/b4mEngine.ts";

function cmds(lab: string, seed: number, scene: "on" | "off"): Array<[number, number, number, string]> {
  return runB4mEngine(lab, seed, scene).cmds as Array<[number, number, number, string]>;
}

describe("lsk1: Leftovers print after a Leech Seed use, Scene OFF", () => {
  it("the Leftovers message starts on ROM row 1561 (ItemHealHP_Ret+0xa) and its hp bar on 1673", () => {
    const rows = cmds("lsk1-leechuse2-foe-on", 124482551, "off");
    const seedUse = rows.findIndex((row) => row[3] === "message" && row[0] === 1427);
    expect(seedUse).toBeGreaterThanOrEqual(0);
    const heal = rows.slice(seedUse + 1).find((row) => row[3] === "message");
    expect(heal?.[0]).toBe(1561);
    expect(rows.slice(seedUse + 1).find((row) => row[3] === "hp")?.[0]).toBe(1673);
  });
});
