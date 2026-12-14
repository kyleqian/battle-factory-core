// Shared by tests/parityMacRoundReplayFixtures.test.ts and tests/romRoundFixtureCut.test.ts: load a round-replay fixture and replay it through the
// engine's round orchestrator (soundCensusRomReplay.ts `round` + `round-compare`) without an emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

export type Fixture = {
  name: string; note: string;
  options: { seed: number; scene: string; policy: string; swap: string; challenge: number; symbols: number; heard?: string; draft: string; swapOverride: string };
  knownK: number[]; playerVariants: number[]; expect: { battles: number; knownDifferences: number };
  setups: any[]; rom: any[];
};
const script = new URL("../../tools/integration/soundCensusRomReplay.ts", import.meta.url).pathname;
export const loadFixtureFile = (path: string | URL): Fixture => JSON.parse(gunzipSync(readFileSync(path)).toString("utf8"));
export const loadFixture = (name: string): Fixture => loadFixtureFile(new URL(`../fixtures/round-replay/${name}.json.gz`, import.meta.url));

export function replay(f: Fixture) {
  const dir = mkdtempSync(join(tmpdir(), "round-fixture-"));
  const setups = f.setups.map((s, n) => { const p = join(dir, `setup-${n}.json`); writeFileSync(p, JSON.stringify(s)); return p; });
  const o = f.options;
  const env = { ...process.env, ROM_REPLAY_ROUND: "1", ROM_REPLAY_CHALLENGE: String(o.challenge), ROM_REPLAY_SYMBOLS: String(o.symbols), ROM_REPLAY_DRAFT: o.draft,
    ROM_REPLAY_SWAP_OVERRIDE: o.swapOverride, ROM_REPLAY_POLICY: o.policy, ROM_REPLAY_SWAP: o.swap, ROM_REPLAY_HEARD: o.heard ?? "" };
  const node = (args: string[]) => execFileSync("node", ["--experimental-strip-types", "--no-warnings", script, ...args], { stdio: "pipe", maxBuffer: 1 << 28, env });
  node(["round", `--seed=${o.seed}`, `--scene=${o.scene}`, "--round=1", `--setups=${setups.join(",")}`, `--swap=${o.swap}`, `--policy=${o.policy}`,
    `--known-k=${f.knownK.join(",")}`, `--player-variants=${f.playerVariants.join(",")}`, `--out=${join(dir, "engine.json")}`]);
  writeFileSync(join(dir, "drive.json"), JSON.stringify({ error: null, battles: f.rom }));
  node(["round-compare", `--seed=${o.seed}`, `--engine=${join(dir, "engine.json")}`, `--drive=${join(dir, "drive.json")}`, `--out=${join(dir, "cmp.json")}`]);
  return { engine: JSON.parse(readFileSync(join(dir, "engine.json"), "utf8")), cmp: JSON.parse(readFileSync(join(dir, "cmp.json"), "utf8")) };
}
