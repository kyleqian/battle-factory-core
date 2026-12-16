// tools/perf/decisionBench.mjs (tlp9): the warm-resolution bench records submitBattleDecision calls without a src change, replays them, and prints a stable digest.
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const bench = (...extra: string[]) => execFileSync("node", ["--experimental-strip-types", "--no-warnings", `${root}tools/perf/decisionBench.mjs`, "--seeds", "1", "--battles", "1", "--warm", "1", "--reps", "2", ...extra],
  { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });

describe("tools/perf/decisionBench.mjs", () => {
  it("records real decisions at the module boundary, replays them, and the digest is the same on a second run", { timeout: 120_000 }, () => {
    const a = bench(); const b = bench();
    const recorded = /^recorded (\d+) calls from 1 seeds \((\d+) frames, 1 battles; on, winning-swap\): (\{.*\})$/m.exec(a);
    expect(recorded, a).not.toBeNull();
    expect(Number(recorded![1])).toBeGreaterThan(5);
    expect(Object.keys(JSON.parse(recorded![3]!)).length).toBeGreaterThan(0);
    const replay = /^replay x2 \(after 1 warm passes\): min [\d.]+ median [\d.]+ ms per pass of (\d+) calls \([\d.]+ ms per call\); digest ([0-9a-f]{64}) ok (\d+) thrown (\d+)$/m.exec(a);
    expect(replay, a).not.toBeNull();
    expect([replay![1], replay![3], replay![4]]).toEqual([recorded![1], recorded![1], "0"]);
    expect(/digest ([0-9a-f]{64})/.exec(b)![1]).toBe(replay![2]);
  });
});
