// Round replay, the Lobby at a round's end (rwr1, docs/parity-mac/round-replay.md "The Lobby and the GO ON menu"). Each fixture is a run recorded on the real ROM
// with REPLAY_LOBBY=1 (tools/audio/romRoundReplay.sh, kept by tools/audio/romRoundFixture.py --lobby 1): besides the battles, the Frontier record the ROM's
// result script left (Battle Points, symbols, streak, rents, active flag) read where the player has control again, and the text lines it showed. The test
// replays it through the engine's round orchestrator and `round-compare` and checks what the tool checks about the round's end. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";

type Fixture = {
  name: string; note: string;
  options: { seed: number; scene: string; policy: string; swap: string; challenge: number; symbols: number; heard?: string; draft: string; swapOverride: string; lobby?: number; goon?: string };
  knownK: number[]; playerVariants: number[]; expect: { battles: number }; setups: any[]; rom: any[];
};
const script = new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url).pathname;
const load = (name: string): Fixture => JSON.parse(gunzipSync(readFileSync(new URL(`./fixtures/round-replay/${name}.json.gz`, import.meta.url))).toString("utf8"));

function replay(f: Fixture, edit?: (rom: any[]) => void) {
  const dir = mkdtempSync(join(tmpdir(), "round-lobby-fixture-"));
  const setups = f.setups.map((s, n) => { const p = join(dir, `setup-${n}.json`); writeFileSync(p, JSON.stringify(s)); return p; });
  const o = f.options;
  const env = { ...process.env, ROM_REPLAY_ROUND: "1", ROM_REPLAY_CHALLENGE: String(o.challenge), ROM_REPLAY_SYMBOLS: String(o.symbols), ROM_REPLAY_DRAFT: o.draft,
    ROM_REPLAY_SWAP_OVERRIDE: o.swapOverride, ROM_REPLAY_POLICY: o.policy, ROM_REPLAY_SWAP: o.swap, ROM_REPLAY_HEARD: o.heard ?? "" };
  const node = (args: string[]) => execFileSync("node", ["--experimental-strip-types", "--no-warnings", script, ...args], { stdio: "pipe", maxBuffer: 1 << 28, env });
  node(["round", `--seed=${o.seed}`, `--scene=${o.scene}`, "--round=1", `--setups=${setups.join(",")}`, `--swap=${o.swap}`, `--policy=${o.policy}`,
    `--known-k=${f.knownK.join(",")}`, `--player-variants=${f.playerVariants.join(",")}`, ...(o.lobby ? ["--lobby=1"] : []), ...(o.goon ? [`--goon=${o.goon}`] : []),
    `--out=${join(dir, "engine.json")}`]);
  const rom = structuredClone(f.rom); edit?.(rom);
  writeFileSync(join(dir, "drive.json"), JSON.stringify({ error: null, battles: rom }));
  node(["round-compare", `--seed=${o.seed}`, `--engine=${join(dir, "engine.json")}`, `--drive=${join(dir, "drive.json")}`, `--out=${join(dir, "cmp.json")}`]);
  return { engine: JSON.parse(readFileSync(join(dir, "engine.json"), "utf8")), cmp: JSON.parse(readFileSync(join(dir, "cmp.json"), "utf8")) };
}

const LOSS_TEXTS = ["ReturnMonsSaveResults", "RecordLastMatch", "LookForwardToNextVisit"];
const WIN_TEXTS = (head: string) => [head, "AwardBattlePoints", "ObtainedXBattlePoints", "ExchangeMonsAndSave", "RecordLastMatch", "LookForwardToNextVisit"];
const lobbies = (cmp: any) => cmp.battles.filter((b: any) => b.lobby !== undefined);

const CASES: Array<{ name: string; covers: (f: Fixture, engine: any, cmp: any) => void }> = [
  { name: "lobby-loss-battle-2", covers: (_f, engine, cmp) => {
    const [l] = lobbies(cmp);
    expect(l).toMatchObject({ battleIndex: 1 });
    expect(l.lobby).toMatchObject({ checked: true, match: true, kind: { engine: "lost", rom: 2 }, bpAwarded: { engine: 0, rom: 0 }, cardBattlePointsAwarded: { engine: 0, rom: 0 },
      symbols: { engine: 0, rom: 0 }, winStreakActive: { engine: 0, rom: 0 }, winStreak: { engine: 0, rom: 0, romRaw: 36 }, rentsCount: { engine: 0, rom: 0, romRaw: 1 } });
    expect(l.lobby.texts).toEqual({ engine: LOSS_TEXTS, rom: LOSS_TEXTS, match: true });
    // not modelled: the ROM's record streak takes the lost challenge's streak (frontier_checkairshow, frontier_util.c:1611-1614), the engine has none
    expect(l.lobby.notModelled.factoryRecordWinStreak).toEqual({ before: 0, after: 36 });
    expect(engine.battles[1].roundEnd.lobby.notModelled).toContain("factoryRecordWinStreak");
  } },
  { name: "lobby-seven-wins", covers: (_f, _engine, cmp) => {
    const [l] = lobbies(cmp);
    expect(l.battleIndex).toBe(6);
    expect(l.lobby).toMatchObject({ checked: true, match: true, kind: { engine: "won", rom: 1 }, bpAwarded: { engine: 3 }, cardBattlePointsAwarded: { engine: 3, rom: 3 },
      winStreakActive: { engine: 1, rom: 1 }, winStreak: { engine: 14, rom: 14 }, rentsCount: { engine: 1, rom: 1 } });
    expect(l.lobby.texts.rom).toEqual(WIN_TEXTS("CongratsSevenWins"));
    // the staged save sits at the 9999 point cap: the total cannot show the award, the card's total does
    expect(l.lobby.battlePointsTotal).toMatchObject({ saturated: true, match: true });
    // DefeatedNoland-less regular win: the ROM counts seven battles
    expect(l.lobby.notModelled.curChallengeBattleNum).toEqual({ before: 6, after: 7 });
  } },
  { name: "lobby-noland-gold", covers: (_f, _engine, cmp) => {
    const [l] = lobbies(cmp);
    expect(l.lobby).toMatchObject({ checked: true, match: true, kind: { engine: "won" }, bpAwarded: { engine: 15 }, cardBattlePointsAwarded: { engine: 15, rom: 15 }, symbols: { engine: 2, rom: 2 } });
    expect(l.lobby.texts.rom).toEqual(WIN_TEXTS("CongratsForDefeatingHead"));
    // the Noland script does not set curChallengeBattleNum (DefeatedNoland): it stays 6 where a regular seventh win makes it 7
    expect(l.lobby.notModelled.curChallengeBattleNum).toEqual({ before: 6, after: 6 });
  } },
  { name: "goon-retire-battle-2", covers: (_f, engine, cmp) => {
    // RETIRE after battle 2: the ROM ends the round at the GO ON menu; the engine ends it as a loss-equivalent (no GO ON menu of its own)
    expect(cmp.battles).toHaveLength(2);
    expect(cmp.battles[1].goon).toMatchObject({ checked: true, match: true, item: "retire", applies: true, answered: { engine: "yes", rom: "yes" }, cursor: { target: 3, rom: 3 },
      texts: { engine: ["RetireFromChallenge"], rom: ["RetireFromChallenge"] } });
    const [l] = lobbies(cmp);
    expect(l.battleIndex).toBe(1);
    expect(l.lobby).toMatchObject({ checked: true, match: true, kind: { engine: "retired", rom: 1 }, bpAwarded: { engine: 0, rom: 0 }, winStreak: { engine: 0, rom: 0 }, rentsCount: { engine: 0, rom: 0 } });
    expect(l.lobby.texts.rom).toEqual(LOSS_TEXTS);
    expect(engine.battles[1].roundEnd.retired).toBe(true);
  } },
  { name: "goon-record-battle-1", covers: (_f, _engine, cmp) => {
    expect(cmp.battles[0].goon).toMatchObject({ checked: true, match: true, item: "record", answered: { engine: "no", rom: "no", match: true }, cursor: { target: 1, rom: 1, match: true },
      texts: { engine: ["RecordLatestBattle"], rom: ["RecordLatestBattle"], match: true } });
  } },
  { name: "goon-rest-battle-1", covers: (_f, _engine, cmp) => {
    expect(cmp.battles[0].goon).toMatchObject({ checked: true, match: true, item: "rest", answered: { engine: "yes", rom: "yes", match: true }, cursor: { target: 2, rom: 2, match: true },
      texts: { engine: ["SaveAndQuitGame"], rom: ["SaveAndQuitGame"], match: true } });
  } },
  { name: "lobby-chain-two-rounds", covers: (_f, _engine, cmp) => {
    const ls = lobbies(cmp);
    expect(ls.map((b: any) => [b.battleIndex, b.lobby.match, b.lobby.kind.engine])).toEqual([[0, true, "lost"], [2, true, "lost"]]);
  } },
];

describe("round replay fixtures with the Lobby compared (REPLAY_LOBBY)", () => {
  for (const c of CASES) {
    it(`${c.name}: the round's end in the Lobby matches the ROM`, { timeout: 120_000 }, () => {
      const f = load(c.name);
      const { engine, cmp } = replay(f);
      expect(cmp.roundError).toBeNull();
      expect(cmp.battles).toHaveLength(f.expect.battles);
      expect(cmp.match).toBe(true);
      for (const b of cmp.battles) expect({ battle: b.battleIndex, screensMatch: b.screensMatch }).toEqual({ battle: b.battleIndex, screensMatch: true });
      c.covers(f, engine, cmp);
    });
  }

  it("a changed Lobby fact or text line on the ROM side is reported", { timeout: 120_000 }, () => {
    const f = load("lobby-seven-wins");
    const last = f.rom.length - 1;
    const wrongAward = replay(f, (rom) => { rom[last].between.lobby.freeControl.facts.cardBattlePoints += 1; }).cmp;
    expect(wrongAward.match).toBe(false);
    expect(lobbies(wrongAward)[0].lobby.cardBattlePointsAwarded.match).toBe(false);
    const wrongText = replay(f, (rom) => { rom[last].between.lobby.texts = rom[last].between.lobby.texts.filter((t: string) => t !== "ExchangeMonsAndSave"); }).cmp;
    expect(wrongText.match).toBe(false);
    expect(lobbies(wrongText)[0].lobby.texts.match).toBe(false);
    const noControl = replay(f, (rom) => { rom[last].between.lobby.freeControl = null; }).cmp;
    expect(lobbies(noControl)[0].lobby).toMatchObject({ checked: false, match: false });
  });

  it("a GO ON item the ROM did not take is reported", { timeout: 120_000 }, () => {
    const f = load("goon-record-battle-1");
    const wrongAnswer = replay(f, (rom) => { rom[0].between.goon.answered = "yes"; }).cmp;
    expect(wrongAnswer.match).toBe(false);
    expect(wrongAnswer.battles[0].goon.answered.match).toBe(false);
    const wrongCursor = replay(f, (rom) => { rom[0].between.goon.menuCursor = 0; }).cmp;
    expect(wrongCursor.match).toBe(false);
    expect(wrongCursor.battles[0].goon.cursor.match).toBe(false);
    const wrongText = replay(f, (rom) => { rom[0].between.goon.texts = []; }).cmp;
    expect(wrongText.match).toBe(false);
  });

  it("without the option nothing of it is in the compare (the default shape)", { timeout: 120_000 }, () => {
    const f = load("gold-noland"); // (never-swap fails at the base commit: its battle 5 turns drifted from the fixture)
    const { cmp } = replay(f);
    expect(cmp.match).toBe(true);
    for (const b of cmp.battles) expect(Object.keys(b)).not.toEqual(expect.arrayContaining(["lobby"]));
    for (const b of cmp.battles) expect(Object.keys(b)).not.toContain("goon");
  });
});
