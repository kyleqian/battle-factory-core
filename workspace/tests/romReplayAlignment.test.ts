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
