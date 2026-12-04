// sub3 (docs/aud251-s11-scoreboard-refresh.md, section "sub3"): the doll composite keeps the S body's kernel lead on the sound clock (ROM labs sub2-sb1/2/3-on):
// Swords Dance / Agility / Amnesia / Iron Defense / Minimize / Harden behind a Substitute had every SE +4.
import { describe, expect, it } from "vitest";
import { runLab as run } from "./helpers/sub3LabRun.ts";

describe("sub3: S-body SE clock behind a doll (Scene ON)", () => {
  it("sub2-sb1-on: Swords Dance SE 191 at 1046, Agility SE 135 at 2918 / 2932", { timeout: 180000 }, () => {
    const { se } = run("sub2-sb1-on", "on");
    expect(se.get(191)?.[0]).toBe(1046);
    expect(se.get(135)?.slice(0, 2)).toEqual([2918, 2932]);
  });

  it("sub2-sb2-on / sub2-sb3-on: Iron Defense SE 102 at 1986 / 2016, Harden SE 120 at 2914", { timeout: 180000 }, () => {
    expect(run("sub2-sb2-on", "on").se.get(102)?.slice(0, 2)).toEqual([1986, 2016]);
    expect(run("sub2-sb3-on", "on").se.get(120)?.[0]).toBe(2914);
  });
});
