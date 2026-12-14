// makeTrace.mjs --scan-only's text line (tlp7: held-item columns beside the battle-text ones). Pure: no session is played.
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const { newHeldItems, noteHeldItems, scanLine } = await import(`${root}tools/frame-catcher/scanLines.mjs`);

const mon = (itemName: string) => ({ itemName });

describe("scanLine held-item columns", () => {
  it("no holders: no / no, and the older columns stay put", () => {
    const held = newHeldItems();
    noteHeldItems(held, [mon("ITEM_SILK_SCARF")], [mon("ITEM_FOCUS_BAND")]);
    expect(scanLine(7, [], 100, 2, held)).toBe("seed 7: metronome=no futureSightHit=no futureSightWin=no eotWin=no trapEff=no kingsRock=no shellBell=no frames=100 battles=2");
    expect(scanLine(7, [], 100, 2)).toContain("kingsRock=no shellBell=no frames=100");
  });

  it("names the side holding a King's Rock / Shell Bell, and both when each side has one, across battles", () => {
    const held = newHeldItems();
    noteHeldItems(held, [mon("ITEM_KINGS_ROCK"), mon("ITEM_SCOPE_LENS")], [mon("ITEM_SHELL_BELL")]);
    expect(scanLine(1, [], 1, 1, held)).toContain("kingsRock=player shellBell=foe ");
    noteHeldItems(held, undefined, [mon("ITEM_KINGS_ROCK")]);
    noteHeldItems(held, [mon("ITEM_SHELL_BELL")], undefined);
    expect(scanLine(1, [], 1, 1, held)).toContain("kingsRock=both shellBell=both ");
  });

  it("the Future Sight hit column reads the battle text", () => {
    const lines = ["10 :: Foe X took the FUTURE SIGHT attack!"];
    expect(scanLine(2, lines, 1, 1)).toContain("futureSightHit=yes");
  });
});
