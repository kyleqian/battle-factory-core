import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// cnf3 (ISSUES #219 t2l1 lead 1): Nightmare's body ended 10 rows early in Scene ON (`attackanimation; waitanimation; setbyte; seteffectprimary; printstring`: the script tail was
// not presented), so the "fell into a nightmare" print, the "woke up" print, the confusion print and its six SE 176 were all 10 early. ROM rows: tools/integration/cnf3/mklab.py labs
// (asleep foe; Nightmare, then Rest wake / Confuse Ray / plain), engine seeds 279 (confray) / 204 (plain) from labCompare --match-damage.
function engine(lab: string, seed: number, scene: "on" | "off"): Array<readonly [number, number]> {
  const dir = mkdtempSync(join(tmpdir(), "cnf3-"));
  try {
    const out = join(dir, "eng.json");
    execFileSync("node", ["--experimental-strip-types", "--no-warnings", "tools/integration/b4mEngine.ts", lab, out, "--scene", scene],
      { stdio: "ignore", env: { ...process.env, ENGINE_RNG_SEED: String(seed) } });
    const { sounds } = JSON.parse(readFileSync(out, "utf8")) as { sounds: Array<[number, string, number]> };
    return sounds.filter(([, kind, id]) => kind === "se" && id !== 5).map(([row, , id]) => [row, id] as const);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("cnf3 Nightmare body tail (Scene ON)", () => {
  it("Nightmare's SE 121 on ROM row 3564 (plain lab)", () => {
    expect(engine("cnf3-nm-plain-on", 204, "on").filter(([, id]) => id === 121)).toEqual([[3564, 121]]);
  });
  it("the confused head after Nightmare's wake: the six SE 176 on ROM rows 3986 + 14k", () => {
    const sounds = engine("cnf3-nm-confray-on", 279, "on");
    expect(sounds.filter(([, id]) => id === 121)).toEqual([[3564, 121]]);
    expect(sounds.filter(([, id]) => id === 176).slice(-6)).toEqual([3986, 4000, 4014, 4028, 4042, 4056].map((row) => [row, 176] as const));
  });
});
