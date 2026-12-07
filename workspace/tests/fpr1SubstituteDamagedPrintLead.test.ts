// fpr1 (docs/aud251-s11-scoreboard-refresh.md "fpr1"; t2g1 lead 3, T2Q s5977 d8 / T2N s3143 d26): the hit's "The SUBSTITUTE took damage" print comes from Cmd_healthbarupdate, so its first glyph
// (and the `\p` accept that follows it) is one row after the engine's old message start. ROM labs hpf4m-subhit-off (print 383, A accept 420) and fpr1-subeq-n0-on (print 568, accept 605).
// Engine replay through b4mEngine.ts. No emulator.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Row = [number, number, number, string, unknown, unknown, { msgLead?: number } | null, unknown];
function messages(lab: string, scene: "on" | "off"): Row[] {
  const out = join(mkdtempSync(join(tmpdir(), "fpr1-")), "eng.json");
  execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene], { stdio: "pipe" });
  return (JSON.parse(readFileSync(out, "utf8")) as { cmds: Row[] }).cmds.filter((row) => row[1] === 0 && row[3] === "message");
}

describe("fpr1: the Substitute-damaged print starts one row after the hp-bar start (ROM labs)", () => {
  it("Scene OFF: hpf4m-subhit message at 382 carries a 1-row lead, so the first glyph is the ROM's 383", () => {
    const damaged = messages("hpf4m-subhit-off", "off").find((row) => row[2] === 9)!;
    expect(damaged[0]).toBe(382);
    expect(damaged[6]?.msgLead).toBe(1);
  }, 120000);
  it("Scene ON: fpr1-subeq-n0 message at 567 carries a 1-row lead, so the first glyph is the ROM's 568", () => {
    const damaged = messages("fpr1-subeq-n0-on", "on").find((row) => row[2] === 9)!;
    expect(damaged[0]).toBe(567);
    expect(damaged[6]?.msgLead).toBe(1);
  }, 120000);
  it("other messages carry no lead", () => {
    expect(messages("hpf4m-subhit-off", "off").filter((row) => row[6]?.msgLead !== undefined).map((row) => row[2])).toEqual([9]);
  }, 120000);
});
