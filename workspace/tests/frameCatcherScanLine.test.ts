// makeTrace.mjs --scan-only's text line (tlp7: held-item columns beside the battle-text ones). Pure: no session is played.
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const { newHeldItems, noteHeldItems, scanLine } = await import(`${root}tools/frame-catcher/scanLines.mjs`);

const mon = (itemName: string, moves: number[] = [], extra: Record<string, unknown> = {}) => ({ itemName, moves, ...extra });

describe("scanLine held-item columns", () => {
  it("no holders: no / no, and the older columns stay put", () => {
    const held = newHeldItems();
    noteHeldItems(held, [mon("ITEM_SILK_SCARF")], [mon("ITEM_FOCUS_BAND")]);
    expect(scanLine(7, [], 100, 2, held)).toBe("seed 7: metronome=no futureSightHit=no futureSightWin=no eotWin=no trapEff=no kingsRock=no shellBell=no leftovers=no ingrain=no earthquake=no diveSky=no restChesto=no frames=100 battles=2 speedBoost=no poison=no skull=no charge=no weather=no matchup=no encore=no magicCoat=no protect=no batonPass=no sgrFly=no aif1=no sandHail=no withdrew=0 encoreTxt=0 coat=0 tick1=0 tick2=0 machOnix=0");
    expect(scanLine(7, [], 100, 2)).toContain("kingsRock=no shellBell=no leftovers=no");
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

  it("tlp8: Leftovers holders, Ingrain / Earthquake / Dive-or-Sky-Attack users and Rest + Chesto holders, per side", () => {
    const held = newHeldItems();
    noteHeldItems(held, [mon("ITEM_LEFTOVERS", [275, 1]), mon("ITEM_CHESTO_BERRY", [89, 156])], [mon("ITEM_SILK_SCARF", [143]), mon("ITEM_CHESTO_BERRY", [1])]);
    const line = scanLine(3, [], 1, 1, held);
    expect(line).toContain("leftovers=player ingrain=player earthquake=player diveSky=foe restChesto=player frames=1");
    noteHeldItems(held, [mon("ITEM_SILK_SCARF", [291])], [mon("ITEM_LEFTOVERS", [89]), mon("ITEM_CHESTO_BERRY", [156])]);
    expect(scanLine(3, [], 1, 1, held)).toContain("leftovers=both ingrain=player earthquake=both diveSky=both restChesto=both frames=1");
  });

  it("tlp9: appends speedBoost / poison / skull / charge / weather after battles=, the older prefix unchanged", () => {
    const held = newHeldItems();
    noteHeldItems(held, [mon("ITEM_SILK_SCARF", [92, 1], { abilityName: "ABILITY_SPEED_BOOST" }), mon("ITEM_SILK_SCARF", [130])], [mon("ITEM_SILK_SCARF", [76, 258]), mon("ITEM_SILK_SCARF", [1], { abilityName: "ABILITY_SAND_STREAM" })]);
    const line = scanLine(4, [], 7, 1, held);
    expect(line).toContain("restChesto=no frames=7 battles=1 speedBoost=player poison=player skull=player charge=both weather=foe matchup=no");
    expect(line).toContain("matchup=no encore=no");
    noteHeldItems(held, [mon("ITEM_SILK_SCARF", [77, 201])], [mon("ITEM_SILK_SCARF", [19])]);
    expect(scanLine(4, [], 7, 1, held)).toContain("poison=player skull=player charge=both weather=both");
  });

  it("tlp9: matchup flags a Poison Fang user against a Poison- or Steel-type Poison Point holder, per battle, naming the Fang side", () => {
    const pp = (speciesName: string) => mon("ITEM_NONE", [1], { speciesName, abilityName: "ABILITY_POISON_POINT" });
    const fang = mon("ITEM_NONE", [305]);
    const check = (player: unknown[], foe: unknown[]) => {
      const held = newHeldItems();
      noteHeldItems(held, player, foe);
      return scanLine(1, [], 1, 1, held).split("matchup=")[1].split(" ")[0];
    };
    expect(check([fang], [pp("SPECIES_NIDOKING")])).toBe("player"); // Poison type
    expect(check([pp("SPECIES_SCIZOR")], [fang])).toBe("foe"); // Steel type, the Fang user on the other side
    expect(check([fang, pp("SPECIES_ARBOK")], [fang, pp("SPECIES_STEELIX")])).toBe("both");
    expect(check([fang], [pp("SPECIES_RATTATA")])).toBe("no"); // Poison Point on a non-Poison, non-Steel mon
    expect(check([fang], [mon("ITEM_NONE", [1], { speciesName: "SPECIES_NIDOKING", abilityName: "ABILITY_RIVALRY" })])).toBe("no");
    expect(check([fang, pp("SPECIES_NIDOKING")], [])).toBe("no"); // both on one side is not a pair
  });

  it("fcs11: AI switch / Encore / Magic Coat / Speed Boost-after-weather-tick text columns and the Fly-Dig / Speed Boost / Mach Punch matchup columns", () => {
    const lines = [
      "10 :: LADY GILLIAN withdrew PLUSLE! | LADY GILLIAN sent out YANMA!",
      "20 :: Foe MINUN used ENCORE! | LUVDISC got an ENCORE!",
      "30 :: Foe SPOINK used MAGIC COAT! | Foe SPOINK shrouded itself in MAGIC COAT! | Foe X bounced the move back!",
      "40 :: Hail continues to fall. | YANMA is pelted by HAIL! | Foe GLOOM is pelted by HAIL! | YANMA\u2019s SPEED BOOST raised its SPEED!",
      "50 :: YANMA is buffeted by the sandstorm! | YANMA\u2019s SPEED BOOST raised its SPEED!",
      "60 :: HITMONCHAN used MACH PUNCH! | Foe ONIX used ROCK THROW!",
    ];
    const line = scanLine(9, lines, 1, 1);
    expect(line).toContain("withdrew=1 encoreTxt=1 coat=");
    expect(line).toContain("tick1=1 tick2=1 machOnix=1");
    const held = newHeldItems();
    noteHeldItems(held, [mon("ITEM_NONE", [227, 277, 182, 226], { abilityName: "ABILITY_SPEED_BOOST" })], [mon("ITEM_NONE", [19], { speciesName: "SPECIES_SKARMORY", abilityName: "ABILITY_STURDY" }), mon("ITEM_NONE", [201], {})]);
    const held2 = scanLine(9, [], 1, 1, held);
    expect(held2).toContain("encore=player magicCoat=player protect=player batonPass=player sgrFly=foe aif1=foe sandHail=player");
  });
});
