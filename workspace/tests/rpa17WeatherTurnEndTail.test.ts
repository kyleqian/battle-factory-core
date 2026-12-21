// rpa17: weather turn ends (ROM round replays, battle-script pointer traced per frame). A turn ending on the weather END print (BattleScript_SandStormHailEnds / SunlightFaded: printfromtable|printstring;
// waitmessage; end2) reaches the next menu 5 rows sooner than the generic 8 + 6 turn end (rain's RainContinuesOrEnds has one more jumpifbyte row: 4); a damaging-weather continues turn with no hit runs two undamaged
// loop iterations after the print, so its turn end is 10 rows later in Scene OFF (5 in ON, where the engine's animation command is already 4 rows long over the ROM's).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function weatherTurnEnds(name: string, scene: "on" | "off"): string[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const out: string[] = [];
  let lastSegment: unknown;
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const segment = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex] : undefined;
    if (segment === undefined || segment === lastSegment) continue;
    lastSegment = segment;
    const labels: string[] = [];
    for (const event of segment.events) {
      const label = event.provenance?.sourceLabel;
      if (label !== undefined && labels[labels.length - 1] !== label) labels.push(label);
    }
    const end = segment.commands[segment.commands.length - 1];
    if (end?.type === "turn-end") {
      const prev = segment.commands[segment.commands.length - 2];
      const ev = segment.events.find((e: any) => e.sequence === prev?.eventSequence);
      out.push(`${prev?.type}@${ev?.provenance?.sourceLabel}=${end.timing.minimumFrames}`);
    }
  }
  return out;
}

describe("rpa17: weather turn ends", () => {
  const ends = (all: string[]) => all.filter((e) => /SandStormHailEnds|SunlightFaded|RainContinuesOrEnds|DamagingWeatherContinues/.test(e)).slice(-1)[0];
  it("etp1-sandstorm5-off: the sandstorm-subsided turn's turn end is 8 - 5", { timeout: 240_000 }, () => {
    expect(ends(weatherTurnEnds("etp1-sandstorm5-off", "off"))).toBe("message@BattleScript_SandStormHailEnds=3");
  });
  it("etp1-hail5-off: the hail-subsided turn's turn end is 8 - 5", { timeout: 240_000 }, () => {
    expect(ends(weatherTurnEnds("etp1-hail5-off", "off"))).toBe("message@BattleScript_SandStormHailEnds=3");
  });
  it("etp1-sun5-off / on: the sunlight-faded turn's turn end is 8 - 5 in both scenes", { timeout: 240_000 }, () => {
    expect(ends(weatherTurnEnds("etp1-sun5-off", "off"))).toBe("message@BattleScript_SunlightFaded=3");
    expect(ends(weatherTurnEnds("etp1-sun5-on", "on"))).toBe("message@BattleScript_SunlightFaded=3");
  });
  it("etp1-rain5-off / on: the rain-stopped turn's turn end is 8 - 4 (one more jumpifbyte row), continues turns keep 8", { timeout: 240_000 }, () => {
    const off = weatherTurnEnds("etp1-rain5-off", "off");
    expect(off.slice(0, 4)).toEqual(Array(4).fill("message@BattleScript_RainContinuesOrEnds=8"));
    expect(off[4]).toBe("message@BattleScript_RainContinuesOrEnds=4");
    expect(ends(weatherTurnEnds("etp1-rain5-on", "on"))).toBe("message@BattleScript_RainContinuesOrEnds=4");
  });
  it("sdt1-digsandimm: a sandstorm-continues turn with no hit (both mons immune) ends 10 rows (OFF) / 5 rows (ON) later than the generic 8", { timeout: 240_000 }, () => {
    expect(ends(weatherTurnEnds("sdt1-digsandimm-off", "off"))).toBe("message@BattleScript_DamagingWeatherContinues=18");
    expect(ends(weatherTurnEnds("sdt1-digsandimm-on", "on"))).toBe("general-animation@BattleScript_DamagingWeatherContinues=13");
  });
});
