// etk1 (A1 refinement): a Wish heal behind a hit's trap print (`BattleScript_MoveEffectWrap` straight after the hit's hp-change) keeps the plain 201-row command.
// The +4 of a stat-up / Leech Seed tail (etk1-wsf) pushed T2U seed 2865's later SE 155 / 170 from +2 to +6 rows (score9 etk1 before this fix). Engine side: a live soundCensusRomReplay on the T2U 2865 setup.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const script = new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url).pathname;
const setup = new URL("./fixtures/etk1-t2u-2865-wrap-wish-setup.json", import.meta.url).pathname;

describe("etk1 (A1 refinement): Wish heal after a hit's Wrap print", () => {
  it("T2U 2865 Scene ON: the first WISH_HEAL command (after Bind's Wrap print) is 201 rows", () => {
    const dir = mkdtempSync(join(tmpdir(), "etk1c-"));
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", script, "replay", "--seed=2865", "--scene=on", `--setup=${setup}`, "--cmdtrace=1", `--out=${join(dir, "engine.json")}`], { stdio: "pipe", maxBuffer: 1 << 28 });
    const cmds = (JSON.parse(readFileSync(join(dir, "engine.json"), "utf8")) as { cmds: unknown[][] }).cmds;
    const wish = cmds.filter((row) => row[3] === "general-animation" && JSON.stringify(row).includes("WISH_HEAL"));
    expect(wish.length).toBeGreaterThanOrEqual(1);
    expect(wish[0]![10]).toBe(201);
  }, 120_000);
});
