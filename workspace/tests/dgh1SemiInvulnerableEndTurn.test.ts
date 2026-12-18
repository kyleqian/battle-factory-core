// dgh1 (docs/dgh1-semi-invulnerable-end-turn.md): a semi-invulnerable Dig / Fly / Bounce user stays hidden through every end-turn general-table body
// (weather continues, trap damage, Leech Seed drain) and draw-nothing timing pauses. Receipts: tools/integration/fixtures/dgh1/receipts.json (Scene ON oracle
// vs the engine, digger box, two fresh probes each; tools/integration/dgh1/{mklabs,scan.sh,receipts}).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { liveMoveHiddenSides } from "../src/engine/liveMoveAnimation.ts";
import {
  applyLiveSemiInvulnerableCommand, leechSeedDrainAbsorbEffect, LIVE_SEMI_INVULNERABLE_NONE, turnTrapBodyEffect, weatherContinuesBodyEffect,
} from "../src/engine/battleResolutionPresentationRender.ts";

type Metrics = { frames: number; blendFramesExcluded: number; differingFrames: number; maxPx: number; sumPx: number; rows: number };
type Receipt = { hiddenSide: "player" | "opponent"; move: string; shape: string; bodyKind: string; window: [number, number]; before: Metrics[]; after: Metrics[] };
const receipts = JSON.parse(readFileSync("tools/integration/fixtures/dgh1/receipts.json", "utf8")) as Record<string, Receipt>;

const hiddenView = (side: "player" | "opponent") => ({ player: { sprite: side !== "player" }, opponent: { sprite: side !== "opponent" } });
const animationOf = (shape: string) => (shape.startsWith("hail") ? "HAIL_CONTINUES" : shape.startsWith("sand") ? "SANDSTORM_CONTINUES" : "RAIN_CONTINUES");
const generalCommand = (battler: 0 | 1, extra: object = {}) => ({ type: "general-animation", eventSequence: 1, battler, animated: true, timing: { minimumFrames: 200 }, ...extra }) as never;
const stateAt = (phaseElapsed: number) => ({ lifecycle: { phaseElapsed }, resolutionId: { requestId: 1 }, segmentIndex: 0 }) as never;

/** The first request a builder produces while its body plays (the command's age is swept). */
function firstRequest(build: (phaseElapsed: number) => { type: string; request?: never } | null) {
  for (let age = 0; age < 400; age++) {
    const effect = build(age);
    if (effect !== null && effect.type === "move") return effect.request as unknown as Parameters<typeof liveMoveHiddenSides>[1];
  }
  throw new Error("no body in 400 rows");
}

describe("dgh1 receipts: the engine matches the ROM's hidden digger through the end-turn window", () => {
  for (const [lab, r] of Object.entries(receipts)) {
    it(`${lab} (${r.move}, ${r.shape}, ${r.hiddenSide} side): two fresh probes agree, the digger box is within particles`, () => {
      expect(r.after.length).toBeGreaterThanOrEqual(2);
      expect(r.after[0]).toEqual(r.after[1]);
      for (const m of r.after) expect(m.maxPx).toBeLessThan(300);
      for (const m of r.before) expect(m.frames).toBeGreaterThan(0);
    });
  }

  it("the changed windows were a drawn digger before (>1000 px, 38+ rows) and are particles after", () => {
    for (const lab of ["hail-plr", "sand-plr", "rain-plr-fly", "trapper-plr", "leechowner-plr"]) {
      const r = receipts[lab]!;
      expect(r.before[0]!.maxPx).toBeGreaterThan(1000);
      expect(r.before[0]!.rows).toBeGreaterThanOrEqual(38);
      expect(r.after[0]!.sumPx).toBeLessThan(r.before[0]!.sumPx / 20);
    }
  });

  for (const [lab, r] of Object.entries(receipts).filter(([, x]) => x.bodyKind === "weather")) {
    it(`${lab}: the real weather-continues body request does not exempt the hidden ${r.hiddenSide} battler`, () => {
      const anim = animationOf(r.shape);
      const request = firstRequest((age) => weatherContinuesBodyEffect(generalCommand(0, { animation: anim }), stateAt(age), undefined) as never);
      expect(request.generalTable).toBe(true);
      expect(liveMoveHiddenSides(hiddenView(r.hiddenSide), request)[r.hiddenSide]).toBe(true);
    });
  }
});

describe("dgh1: the other end-turn general-table bodies keep a hidden battler hidden", () => {
  for (const side of ["player", "opponent"] as const) {
    // The command's battler is the trapped / seeded one; the hidden digger is the other (the trapper / seed owner, the body's `attacker`).
    const battler = side === "player" ? 1 : 0;
    it(`Fire Spin trap body, hidden trapper on the ${side} side`, () => {
      const request = firstRequest((age) => turnTrapBodyEffect(generalCommand(battler, { trapMove: 83 }), stateAt(age), { player: {}, opponent: {} } as never) as never);
      expect(liveMoveHiddenSides(hiddenView(side), request)[side]).toBe(true);
    });
    it(`Leech Seed drain body, hidden seed owner on the ${side} side`, () => {
      const request = firstRequest((age) => leechSeedDrainAbsorbEffect(generalCommand(battler), stateAt(age)) as never);
      expect(liveMoveHiddenSides(hiddenView(side), request)[side]).toBe(true);
    });
  }

  it("a battler's own ordinary body still reveals it (the strike), unchanged", () => {
    expect(liveMoveHiddenSides(hiddenView("player"), { attacker: 0, target: 1, moveId: 91 } as never)).toEqual({ player: false, opponent: false });
  });
});

describe("dgh1: a draw-nothing timing pause does not un-hide the digger", () => {
  const dig = { type: "move-animation", battler: 0, animation: { moveId: 91, attacker: 0, target: 1, turn: 0, power: 0, damage: 0, friendship: 0, multihit: 0 } } as never;
  it("Dig's charge hides the player; a timing-pause placeholder (battler 0) keeps it hidden; a real body of that battler restores it", () => {
    const hidden = applyLiveSemiInvulnerableCommand(LIVE_SEMI_INVULNERABLE_NONE, dig);
    expect(hidden).toEqual([true, false]);
    expect(applyLiveSemiInvulnerableCommand(hidden, { type: "move-animation", battler: 0, timingPause: true } as never)).toBe(hidden);
    const strike = { type: "move-animation", battler: 0, animation: { moveId: 91, attacker: 0, target: 1, turn: 1, power: 0, damage: 0, friendship: 0, multihit: 0 } } as never;
    expect(applyLiveSemiInvulnerableCommand(hidden, strike)).toEqual([false, false]);
  });
});
