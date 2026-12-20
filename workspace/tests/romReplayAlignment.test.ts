// rht3 (docs/parity-mac/round-hunt-20261204.md): the round replay's RNG alignment must tell two adjacent ROM states with the same 16-bit turn number apart.
// Round 2011240 (power-v1 random c5): the ROM chain 4071034146 -> 23942125 -> 23941724 -> 4190927263 has turn number 365 on both middle states; the old check
// ("four consecutive sims appear among the forward draws") accepted k=17, the engine's AI then ran one draw late. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { chooseAlignment, simsLookVerified, strictSims } from "../tools/integration/romReplayAlignment.ts";
import { advanceRngValue } from "../src/engine/rng.ts";

const simsFrom = (start: number, count = 4) => {
  const out: number[] = []; for (let i = 0, x = start; i < count; i += 1) { x = advanceRngValue(x); out.push(100 - ((x >>> 16) % 16)); }
  return out;
};

describe("romReplayAlignment pure helpers", () => {
  // The ROM's state before its sims in 2011240 (the HasSuper draw's result): the next four draws are 92, 96, 94, 96 = setup.opponentAiSimulatedRng.
  const ROM_SIMS = [92, 96, 94, 96];
  it("the 2011240 chain: the ROM sims follow 4190927263, and the two 365 states are adjacent", () => {
    expect(simsFrom(4190927263)).toEqual(ROM_SIMS);
    expect(advanceRngValue(23942125)).toBe(23941724);
    expect(advanceRngValue(23941724)).toBe(4190927263);
    expect(23942125 >>> 16).toBe(365);
    expect(23941724 >>> 16).toBe(365);
  });
  it("strictSims is exact and ordered; null without a ROM reference", () => {
    expect(strictSims(ROM_SIMS, [92, 96, 94, 96])).toBe(true);
    expect(strictSims(ROM_SIMS, [96, 94, 96, 85])).toBe(false);
    expect(strictSims(ROM_SIMS, [96, 94, 96, 92])).toBe(false);
    expect(strictSims(ROM_SIMS, null)).toBe(false);
    expect(strictSims(null, [92, 96, 94, 96])).toBeNull();
  });
  it("the old check cannot tell the two states apart (what rht3 fixes)", () => {
    // From the ROM's absorber state (one draw earlier) the sims sit one draw later; both menu starts see them inside their forward draws.
    expect(simsLookVerified(ROM_SIMS, 23942125, 15)).toBe(true);
    expect(simsLookVerified(ROM_SIMS, 23941724, 14)).toBe(true);
    expect(simsLookVerified(null, 23942125, 15)).toBe(false);
  });
  it("chooseAlignment prefers the first strict candidate over an earlier loosely verified one", () => {
    const k17 = { k: 17, verified: true, strict: false }; const k18 = { k: 18, verified: true, strict: true };
    expect(chooseAlignment([k17, k18], true)).toEqual({ chosen: k18, path: "strict" });
    expect(chooseAlignment([k18, k17], true)).toEqual({ chosen: k18, path: "strict" });
  });
  it("falls back to the old rule, and says so", () => {
    const a = { k: 3, verified: false, strict: false }; const b = { k: 9, verified: true, strict: false };
    expect(chooseAlignment([a, b], true)).toEqual({ chosen: b, path: "fallback-verified" });
    expect(chooseAlignment([a], true)).toEqual({ chosen: a, path: "fallback-first" });
    expect(chooseAlignment([{ k: 5, verified: false, strict: null }, { k: 7, verified: false, strict: null }], false)).toEqual({ chosen: { k: 5, verified: false, strict: null }, path: "no-reference" });
    expect(chooseAlignment([], true)).toBeNull();
  });
});

// hnt20a (round 2171548-ai-v1-weakest-c6-r3, battle 3): the ROM's snapshot came right after its two AI switch draws, its move choice had not run (no ROM sims), and the
// turn number 37015 sits on two adjacent ROM states. The first candidate (k=3) put the engine's AI one draw late (Fake Out rolled 24, the ROM 52).
describe("hnt20a: no ROM sims, adjacent turn-number states", () => {
  const TURN_DRAW = 435282868; const ABSORBER = 2425826327; const HAS_SUPER = 2425825342; const SNAPSHOT = 2090034905;
  it("the ROM chain: turn number draw, absorber draw, super-effective draw, snapshot; the sims follow the snapshot", () => {
    expect(advanceRngValue(TURN_DRAW)).toBe(ABSORBER);
    expect(advanceRngValue(ABSORBER)).toBe(HAS_SUPER);
    expect(advanceRngValue(HAS_SUPER)).toBe(SNAPSHOT);
    expect(ABSORBER >>> 16).toBe(37015);
    expect(HAS_SUPER >>> 16).toBe(37015);
    expect(simsFrom(SNAPSHOT)).toEqual([85, 96, 95, 94]);
  });
  it("without sims the candidate whose switch evaluation ends at the snapshot wins, and the path says so", () => {
    const k3 = { k: 3, verified: false, strict: null, afterSwitchRng: advanceRngValue(SNAPSHOT) };
    const k4 = { k: 4, verified: false, strict: null, afterSwitchRng: SNAPSHOT };
    expect(chooseAlignment([k3, k4], false, SNAPSHOT)).toEqual({ chosen: k4, path: "no-reference-switch-end" });
  });
  it("keeps the first candidate when none ends at the snapshot, with one candidate, or without a target", () => {
    const a = { k: 3, verified: false, strict: null, afterSwitchRng: 1 }; const b = { k: 4, verified: false, strict: null, afterSwitchRng: null };
    expect(chooseAlignment([a, b], false, SNAPSHOT)).toEqual({ chosen: a, path: "no-reference" });
    expect(chooseAlignment([{ ...b, afterSwitchRng: SNAPSHOT }], false, SNAPSHOT)).toEqual({ chosen: { ...b, afterSwitchRng: SNAPSHOT }, path: "no-reference" });
    expect(chooseAlignment([a, { ...b, afterSwitchRng: SNAPSHOT }], false)).toEqual({ chosen: a, path: "no-reference" });
  });
});

// The recorded round (tests/fixtures/round-replay/alignment-adjacent-turn-number-2011240.json.gz): the engine's own search (no --known-k) must reject k=17 and pick k=18.
describe("2011240 round fixture: the search itself", () => {
  const f = JSON.parse(gunzipSync(readFileSync(new URL("./fixtures/round-replay/alignment-adjacent-turn-number-2011240.json.gz", import.meta.url))).toString("utf8"));
  it("lists k=17 as loosely verified but not strict, and chooses k=18 on the strict path", () => {
    const dir = mkdtempSync(join(tmpdir(), "align-fixture-"));
    const setup = join(dir, "setup-0.json"); writeFileSync(setup, JSON.stringify(f.setups[0]));
    const o = f.options;
    const script = new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url).pathname;
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", script, "round", `--seed=${o.seed}`, `--scene=${o.scene}`, "--round=1", `--setups=${setup}`,
      `--swap=${o.swap}`, `--policy=${o.policy}`, "--frame-budget=2500", `--out=${join(dir, "engine.json")}`],
    { stdio: "pipe", maxBuffer: 1 << 28, env: { ...process.env, ROM_REPLAY_ROUND: "1", ROM_REPLAY_CHALLENGE: String(o.challenge), ROM_REPLAY_SYMBOLS: String(o.symbols), ROM_REPLAY_DRAFT: o.draft, ROM_REPLAY_ALIGN_SCAN: "1", ROM_REPLAY_SWAP_OVERRIDE: "", ROM_REPLAY_HEARD: "" } });
    const b = JSON.parse(readFileSync(join(dir, "engine.json"), "utf8")).battles[0];
    const byK = Object.fromEntries(b.alignment.candidates.map((c: any) => [c.k, c]));
    expect(byK[17]).toMatchObject({ verified: true, strict: false, engineSims: [96, 94, 96, 85] });
    expect(byK[18]).toMatchObject({ verified: true, strict: true, engineSims: [92, 96, 94, 96] });
    expect(b.alignment.path).toBe("strict");
    expect(b.engineDrawsBeforeActionMenu).toBe(18);
  });
});

// hnt20c: the hnt20a scan (two more k after the first hit when there are no ROM sims) on whole ROM-recorded rounds, engine side only. 2179005 (c6, three rounds on the ROM:
// 11 battles over two rounds) was reported as failing at its sixth engine run ("no draw count gives the ROM's gRandomTurnNumber 59889", battle 0); it could not be reproduced on
// any committed tree (the batch ran while the shared tree's src was being edited), and the ROM re-drive of both rounds matched. These pin the alignment of every battle
// of the two rounds, with the full search (no --known-k) and with the driver's known-k feed-back.
describe("hnt20c: recorded rounds 2179005 and 2171548, the whole round on the engine", () => {
  const f = JSON.parse(gunzipSync(readFileSync(new URL("./fixtures/round-replay/alignment-no-sims-rounds-2179005-2171548.json.gz", import.meta.url))).toString("utf8"));
  const script = new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url).pathname;
  const runRound = (r: any, count: number, knownK: number[] | null) => {
    const dir = mkdtempSync(join(tmpdir(), "align-hnt20c-"));
    const paths = r.setups.slice(0, count).map((s: unknown, i: number) => { const p = join(dir, `setup-${i}.json`); writeFileSync(p, JSON.stringify(s)); return p; });
    const o = r.options;
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", script, "round", `--seed=${o.seed}`, `--scene=${o.scene}`, "--round=1", `--setups=${paths.join(",")}`,
      `--swap=${o.swap}`, `--policy=${o.policy}`, `--out=${join(dir, "engine.json")}`, "--events=1", ...(knownK === null ? [] : [`--known-k=${knownK.join(",")}`])],
    { stdio: "pipe", maxBuffer: 1 << 28, env: { ...process.env, ROM_REPLAY_ROUND: "1", ROM_REPLAY_CHALLENGE: String(o.challenge), ROM_REPLAY_SYMBOLS: String(o.symbols), ROM_REPLAY_DRAFT: o.draft, ROM_REPLAY_SWAP_OVERRIDE: "", ROM_REPLAY_HEARD: "", ROM_REPLAY_ALIGN_SCAN: "" } });
    return JSON.parse(readFileSync(join(dir, "engine.json"), "utf8"));
  };
  it("2179005: all 11 battles align by the full search, and again with the known k of the earlier runs", () => {
    const r = f.rounds[0];
    const full = runRound(r, 11, null);
    expect(full.roundError).toBeNull();
    expect(full.battles.map((b: any) => b.engineDrawsBeforeActionMenu)).toEqual(r.ks);
    expect(full.battles.map((b: any) => b.alignment.path)).toEqual(["strict", ...Array(10).fill("no-reference")]);
    const known = runRound(r, 11, r.ks.slice(0, 10));
    expect(known.roundError).toBeNull();
    expect(known.battles.map((b: any) => b.engineDrawsBeforeActionMenu)).toEqual(r.ks);
  }, 240000);
  it("2171548: battle 3 takes k=4 by the switch-end rule", () => {
    const r = f.rounds[1];
    const full = runRound(r, 4, null);
    expect(full.roundError).toBeNull();
    expect(full.battles.map((b: any) => b.engineDrawsBeforeActionMenu)).toEqual(r.ks);
    expect(full.battles[3].alignment.path).toBe("no-reference-switch-end");
    expect(full.battles[3].alignment.candidates.map((c: any) => c.k)).toEqual([3, 4]);
  }, 120000);
});
