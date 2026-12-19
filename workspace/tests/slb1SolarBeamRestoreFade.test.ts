// slb1 (docs/slb1-solar-beam-restore-fade.md): Move_SOLAR_BEAM's SolarBeamUnleash ends with `call UnsetSolarBeamBg` = restorebg (battle_anim.c Cmd_restorebg 1217 / Task_FadeToBg 1148):
// the BG3 + backdrop darken 0 -> 16, the arena swap, the fade-in 16 -> 0, and the target's green tint decays 10 -> 0 alongside. Receipts: tools/integration/fixtures/slb1/receipts.json
// (Scene ON oracle vs the engine, four routes, two fresh probes before and after; tools/integration/slb1/). No top-level vi.mock.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { solarBeamAtAge } from "../src/animation/solarBeam.ts";
import { createSceneOnMovePresentation } from "../src/animation/sceneOnPresentation.ts";
import { renderSceneOnMovePresentation } from "../src/engine/battleScene.ts";

type Agg = { frames: number; differingFrames: number; maxPx: number; sumPx: number };
type Probe = { tag: string; whole: Agg; head: Agg; end: Agg; other: Agg };
type Receipt = { route: string; window: [number, number]; endWindow: [number, number]; before: Probe[]; after: Probe[] };
const receipts = JSON.parse(readFileSync("tools/integration/fixtures/slb1/receipts.json", "utf8")) as Record<string, Receipt>;

describe("slb1 receipts: the Solar Beam release end matches the Scene ON ROM on every route", () => {
  it("covers player and foe, charge release and sun one-turn release", () => {
    expect(Object.keys(receipts).sort()).toEqual(["charge-foe", "charge-plr", "sun-foe", "sun-plr"]);
  });
  for (const [lab, r] of Object.entries(receipts)) {
    it(`${lab} (${r.route}): two fresh probes before had a ~37-frame whole-screen miss, two after are within particles`, () => {
      expect(r.before).toHaveLength(2);
      expect(r.after).toHaveLength(2);
      for (const m of r.before) {
        expect(m.end.differingFrames).toBeGreaterThanOrEqual(17);
        expect(m.end.maxPx).toBeGreaterThan(15000);
        expect(m.end.sumPx).toBeGreaterThan(300000);
      }
      for (const m of r.after) {
        expect(m.end.frames).toBeGreaterThan(20);
        expect(m.end.maxPx).toBeLessThan(20);
        expect(m.end.sumPx).toBeLessThan(40);
        expect(m.other.maxPx).toBeLessThan(20);
      }
    });
  }
});

describe("slb1: the unleash body's end fade (reducer)", () => {
  const p = { x: 72, y: 88 };
  const o = { x: 176, y: 42 };
  const at = (age: number) => solarBeamAtAge(age, "unleash", "player", "opponent", p, o);
  it("restorebg darkens BG3 0 -> 16, swaps to the arena on the plateau, fades 15 -> 0 in", () => {
    expect([152, 153, 160, 168, 170, 171, 172].map((age) => at(age).background.bldy)).toEqual([0, 1, 8, 16, 16, 16, 16]);
    expect([173, 180, 187, 188, 190].map((age) => at(age).background.bldy)).toEqual([15, 8, 1, 0, 0]);
    expect([150, 160, 170, 171, 180].map((age) => at(age).background.active)).toEqual([true, true, true, false, false]);
  });
  it("the target leaves the mon BG at 152 and its green tint decays 10 -> 1 before the palette is restored", () => {
    expect([151, 152].map((age) => at(age).targetOnMonBg)).toEqual([true, false]);
    expect([150, 152, 153, 155, 171, 172].map((age) => at(age).targetPaletteBlend?.coefficient ?? 0)).toEqual([10, 10, 9, 8, 1, 0]);
  });
  it("the sunlit beam picture holds to age 151, then the pixels darken and the arena returns", () => {
    const render = (age: number) => {
      const fb = new Uint8Array(240 * 160 * 4);
      const stage = createSceneOnMovePresentation({
        move: "SOLAR_BEAM", body: "unleash",
        attacker: { species: "GLOOM", geometry: { side: "player", spriteCorner: { x: 40, y: 58 }, animationCenter: p, battlePositionCenter: { x: 72, y: 80 } } },
        target: { species: "CHANSEY", geometry: { side: "opponent", spriteCorner: { x: 144, y: 17 }, animationCenter: o, battlePositionCenter: { x: 176, y: 40 } } },
        fieldProfile: { playerHp: 120, playerMaxHp: 128, opponentHp: 357, opponentMaxHp: 357 },
      });
      renderSceneOnMovePresentation(fb, { ...stage, age });
      return fb;
    };
    const lum = (fb: Uint8Array, x: number, y: number) => { const i = (y * 240 + x) * 4; return fb[i]! + fb[i + 1]! + fb[i + 2]!; };
    const sun = lum(render(150), 10, 10);
    const dark = lum(render(170), 10, 10);
    const arena = lum(render(195), 10, 10);
    expect(dark).toBeLessThan(sun / 4);
    expect(arena).toBeGreaterThan(dark * 4);
    expect(lum(render(180), 10, 10)).toBeGreaterThan(dark);
    expect(lum(render(180), 10, 10)).toBeLessThan(arena);
  });
});
