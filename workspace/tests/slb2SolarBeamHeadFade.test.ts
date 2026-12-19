// slb2 (docs/slb1-solar-beam-restore-fade.md "slb2"): Move_SOLAR_BEAM's SolarBeamUnleash opens with `call SetSolarBeamBg` = fadetobg (Task_FadeToBg, the same shape as restorebg):
// BG3 + backdrop BLDY 0 -> 16 over the arena, the solar map swaps in on the plateau, BLDY 16 -> 0 over the solar map. It runs inside the body's 39 idle lead rows (ages -34 .. 2),
// on both sides and both routes (the slb1 scans only started after the foe routes' head). Receipts: tools/integration/fixtures/slb2/receipts.json (Scene ON oracle, four routes, two fresh
// probes before and after; tools/integration/slb2/). No top-level vi.mock.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { solarBeamAtAge } from "../src/animation/solarBeam.ts";
import { createSceneOnMovePresentation } from "../src/animation/sceneOnPresentation.ts";
import { renderSceneOnMovePresentation } from "../src/engine/battleScene.ts";

type Probe = { tag: string; frames: number; differingFrames: number; maxPx: number; sumPx: number };
type Receipt = { route: string; window: [number, number]; before: Probe[]; after: Probe[] };
const receipts = JSON.parse(readFileSync("tools/integration/fixtures/slb2/receipts.json", "utf8")) as Record<string, Receipt>;

describe("slb2 receipts: the Solar Beam release head fade matches the Scene ON ROM on every route", () => {
  it("covers player and foe, charge release and sun one-turn release", () => {
    expect(Object.keys(receipts).sort()).toEqual(["charge-foe", "charge-plr", "sun-foe", "sun-plr"]);
  });
  for (const [lab, r] of Object.entries(receipts)) {
    it(`${lab} (${r.route}): two fresh probes before missed ~37 whole-screen frames, two after are exact`, () => {
      expect(r.before).toHaveLength(2);
      expect(r.after).toHaveLength(2);
      for (const m of r.before) {
        expect(m.differingFrames).toBeGreaterThanOrEqual(17);
        expect(m.maxPx).toBeGreaterThan(17000);
        expect(m.sumPx).toBeGreaterThan(300000);
      }
      for (const m of r.after) {
        expect(m.frames).toBeGreaterThan(30);
        expect(m.differingFrames).toBe(0);
        expect(m.maxPx).toBe(0);
      }
    });
  }
});

describe("slb2: the unleash body's head fade (reducer)", () => {
  const p = { x: 72, y: 88 };
  const o = { x: 176, y: 42 };
  const at = (age: number) => solarBeamAtAge(age, "unleash", "player", "opponent", p, o);
  it("fadetobg darkens the arena 0 -> 16 (ages -33..-18), holds to -14, swaps to the solar map at -15 and fades 15 -> 0 in (ages -13..1)", () => {
    expect([-35, -34, -33, -26, -18, -17, -16, -15].map((age) => at(age).background.bldy)).toEqual([0, 0, 1, 8, 16, 16, 16, 16]);
    expect([-14, -13, -7, 1, 2, 3].map((age) => at(age).background.bldy)).toEqual([16, 15, 9, 1, 0, 0]);
    expect([-35, -16, -15, 0, 2, 4, 170, 171].map((age) => at(age).background.active)).toEqual([false, false, true, true, true, true, true, false]);
  });
  it("the restore fade at the end is unchanged", () => {
    expect([152, 153, 168, 171, 173, 187, 188].map((age) => at(age).background.bldy)).toEqual([0, 1, 16, 16, 15, 1, 0]);
  });
  it("the setup body has no head fade", () => {
    for (const age of [-20, 0, 40]) expect(solarBeamAtAge(age, "setup", "player", "opponent", p, o).background.bldy).toBe(0);
  });
  it("only the background moves: no orb, sound or target change before age 0", () => {
    const s = at(-20);
    expect(s.bigOrbs).toHaveLength(0);
    expect(s.smallOrbs).toHaveLength(0);
    expect(s.sound).toBeNull();
    expect(s.targetOnMonBg).toBe(false);
  });
});

describe("slb2: the head fade pixels", () => {
  const render = (age: number) => {
    const fb = new Uint8Array(240 * 160 * 4);
    const stage = createSceneOnMovePresentation({
      move: "SOLAR_BEAM", body: "unleash",
      attacker: { species: "GLOOM", geometry: { side: "player", spriteCorner: { x: 40, y: 58 }, animationCenter: { x: 72, y: 88 }, battlePositionCenter: { x: 72, y: 80 } } },
      target: { species: "CHANSEY", geometry: { side: "opponent", spriteCorner: { x: 144, y: 17 }, animationCenter: { x: 176, y: 42 }, battlePositionCenter: { x: 176, y: 40 } } },
      fieldProfile: { playerHp: 120, playerMaxHp: 128, opponentHp: 357, opponentMaxHp: 357 },
    });
    renderSceneOnMovePresentation(fb, { ...stage, age });
    return fb;
  };
  const lum = (fb: Uint8Array, x: number, y: number) => { const i = (y * 240 + x) * 4; return fb[i]! + fb[i + 1]! + fb[i + 2]!; };
  it("the arena darkens, goes black on the plateau, and the sunlit map brightens in", () => {
    const arena = lum(render(-34), 10, 10);
    expect(lum(render(0), 10, 10)).toBeGreaterThan(0);
    const half = lum(render(-26), 10, 10);
    const black = lum(render(-17), 10, 10);
    expect(half).toBeLessThan(arena);
    expect(half).toBeGreaterThan(black);
    expect(black).toBe(0);
    const early = lum(render(-13), 10, 10);
    const late = lum(render(-2), 10, 10);
    expect(early).toBeGreaterThan(0);
    expect(late).toBeGreaterThan(early);
    expect(lum(render(2), 10, 10)).toBeGreaterThanOrEqual(late);
  });
});

describe("slb2: the live seam (the app's lab replay against ROM pixels sampled from the Scene ON oracle)", () => {
  const appTracePath = "../tools/compare/appTrace.ts";
  const sample = async (lab: string, frames: number[]) => {
    const { renderAppTrace } = (await import(/* @vite-ignore */ appTracePath)) as {
      renderAppTrace: (trace: unknown) => Promise<Array<{ frame: number; rgba: Uint8Array }>>;
    };
    const trace = JSON.parse(readFileSync(`tools/compare/traces/slb1-${lab}-on.json`, "utf8"));
    trace.captureFrames = frames;
    const out = new Map<number, string>();
    for (const c of await renderAppTrace(trace)) out.set(c.frame, `${c.rgba[(10 * 240 + 10) * 4]},${c.rgba[(10 * 240 + 10) * 4 + 1]},${c.rgba[(10 * 240 + 10) * 4 + 2]}`);
    return out;
  };
  // ROM (10, 10) at the head frames (oracle battle-scene-on, slb2 scans): the fade starts one row after frame start0.
  it("charge-plr: BLDY 0, 1, 8, 16, 16, 15, 8, 0 over the arena / solar map", async () => {
    const got = await sample("charge-plr", [951, 952, 959, 967, 971, 972, 980, 987]);
    expect([...got.values()]).toEqual(["231,239,239", "217,224,224", "116,119,119", "0,0,0", "0,0,0", "16,11,4", "144,106,41", "255,189,74"]);
  }, 180000);
  it("charge-foe: the same fade on the foe's release", async () => {
    const got = await sample("charge-foe", [1435, 1436, 1451, 1455, 1456, 1471]);
    expect([...got.values()]).toEqual(["231,239,239", "217,224,224", "0,0,0", "0,0,0", "16,11,4", "255,189,74"]);
  }, 180000);
});
