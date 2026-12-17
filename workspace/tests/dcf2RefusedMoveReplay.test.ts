// dcf2 part A: the engine side of the ROM replay presses a move-refused probe through the fight menu (the orchestrator's rejection-message path runs
// refuseFactoryCommandMove, dcf1 D5), so a plain switch after a refused Baton Pass carries the stages as the ROM does. The fixture is the ROM's own drive
// (Scene OFF) of the staged battle; without the replay tool applying the refusal the engine's Pikachu comes in at [6,6,6,6] and the ROM's at [6,8,6,7].
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

const script = new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url).pathname;
const stagePath = new URL("../docs/parity-mac/stages/dcf2-refused-baton-pass-then-switch.json", import.meta.url).pathname;
const fixture = JSON.parse(readFileSync(new URL("./fixtures/dcf2-refused-baton-pass-rom.json", import.meta.url), "utf8")) as {
  setup: unknown; rom: Array<Array<{ partyIndex: number; species: number; hp: number; statStages: number[] }>>;
};

describe("dcf2: a move-refused probe in the engine replay", () => {
  let engine: any;
  beforeAll(() => {
    const dir = mkdtempSync(join(tmpdir(), "dcf2-"));
    writeFileSync(join(dir, "setup.json"), JSON.stringify(fixture.setup));
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", script, "replay", `--stage=${stagePath}`, "--scene=off", `--setup=${join(dir, "setup.json")}`, `--out=${join(dir, "e.json")}`],
      { stdio: "pipe", maxBuffer: 1 << 28, env: { ...process.env, ROM_REPLAY_POLICY: "script", ROM_REPLAY_SYMBOLS: "0" } });
    engine = JSON.parse(readFileSync(join(dir, "e.json"), "utf8"));
  }, 120_000);

  it("the decision list is the move, the refusal, then the switch", () => {
    expect(engine.error).toBeNull();
    expect(engine.decisions.slice(0, 3).map((d: any) => [d.kind, d.slot ?? d.partyIndex])).toEqual([["move", 0], ["move-refused", 1], ["switch", 1]]);
    // the refusal is pressed in the fight menu: it commits after the action menu opened, not on its frame
    expect(engine.decisions[1].commitFrame).toBeGreaterThan(engine.decisions[1].menuOpenFrame);
  });

  it("Pikachu comes in with Ninjask's stages after the refused Baton Pass (the ROM's [6,8,6,7])", () => {
    const pikachu = engine.wide[3].battlers[0];
    expect([pikachu.species, pikachu.statStages.slice(0, 4)]).toEqual([25, [6, 8, 6, 7]]);
  });

  it("every decision point's battlers equal the ROM's (species, party index, HP, stat stages)", () => {
    const pick = (bs: any[]) => bs.map((b) => ({ partyIndex: b.partyIndex, species: b.species, hp: b.hp, statStages: b.statStages }));
    expect(engine.wide.length).toBe(fixture.rom.length);
    engine.wide.forEach((w: any, i: number) => expect(pick(w.battlers), `decision point ${i}`).toEqual(fixture.rom[i]));
  });
});
