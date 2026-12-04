// sub3 (docs/aud251-s11-scoreboard-refresh.md, section "sub3"): the ROM bodies of Calm Mind / Iron Defense / Defense Curl / Harden / Belly Drum behind a doll put the next print 3 / -1 / +3 / -1 / -2 rows
// from the adapter composite (LIVE_SUBSTITUTE_SWAP_BODY_FRAMING; ROM labs sub2-sb1/2/3-on, sub2-bds-on).
import { describe, expect, it } from "vitest";
import { runLab as run } from "./helpers/sub3LabRun.ts";

describe("sub3: self-stat body framing behind a doll (Scene ON)", () => {
  it("sub2-sb1-on: the Swords Dance / Calm Mind / Agility prints on ROM 1156 / 2137 / 2228 / 3048", { timeout: 180000 }, () => {
    expect(run("sub2-sb1-on", "on").messages).toEqual(expect.arrayContaining([1156, 2137, 2228, 3048]));
  });

  it("sub2-sb2-on / sub2-sb3-on / sub2-bds-on: Iron Defense print 2134, Defense Curl 1187, Harden 3062, Belly Drum 1251", { timeout: 180000 }, () => {
    expect(run("sub2-sb2-on", "on").messages).toContain(2134);
    expect(run("sub2-sb3-on", "on").messages).toEqual(expect.arrayContaining([1187, 3062]));
    expect(run("sub2-bds-on", "on").messages).toContain(1251);
  });
});
