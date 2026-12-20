// Frame catcher: presses the engine ignores on purpose but the ROM acts on, kept out of made traces (fcs1).
// The GO ON / RECORD / REST / RETIRE menu's REST (cursor 2 while RECORD is offered) is unselectable in the engine (deliberate divergence,
// docs/lbb1-lobby-b-press.md, docs/factory-lobby-freeroam-ground-truth.md); on the ROM an A there opens "save and quit?" and the driver's later
// presses answer it, so the ROM leaves the challenge and the run stops at an unplanned menu. The engine takes no step from that A: dropping it
// leaves the engine's run as it was and the ROM on the GO ON menu.
export function isGuardedRestPress(postwin, buttons) {
  return !!postwin && postwin.continuationCursorPos === 2 && !postwin.disableRecordBattle && postwin.dialoguePage === 0
    && postwin.question === null && buttons.has("A");
}

// fcs14 (docs/fcs1-synthetic-catcher.md): btn1's L = A button mode in made traces. With probability `lForA` per A press (a rising edge) the
// whole press is made on L instead of A (the engine and the ROM both act on L as A); with probability `dpadHold` per D-pad press in the
// battle move menu (phase "fight-menu") that direction is held for 30..90 frames (more than 59 ticks backs out like B on the engine and the ROM),
// released early when the menu closes, then RELEASE_FRAMES idle frames (a key that went straight from the hold to the player's next D-pad press
// keeps the game's hold counter running, which the ROM driver's replay with its own release frame between presses would not reproduce).
// Its own Rng: the player's streams are not drawn from, so with both off nothing is constructed.
export const DPAD = ["UP", "DOWN", "LEFT", "RIGHT"];
export const HOLD_MIN = 30, HOLD_MAX = 90, HOLD_BACK_TICKS = 59, RELEASE_FRAMES = 2;
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export class PressMutator {
  constructor({ lForA = 0, dpadHold = 0, seed = 1 }) {
    this.lForA = lForA; this.dpadHold = dpadHold; this.rand = mulberry32(seed);
    this.prevA = false; this.prevDir = null; this.useL = false; this.hold = null; this.release = 0;
    this.stats = { aPresses: 0, lPresses: 0, holds: [] };
  }
  finish() {
    if (this.hold) { const h = this.hold; this.stats.holds.push({ frames: h.ticks, wanted: h.frames, closed: false, crossed: h.ticks > HOLD_BACK_TICKS, cut: true }); this.hold = null; }
    return this.stats;
  }
  /** `decided`: the player's (guarded) buttons this frame; `state`: the engine state before the tick. Returns the buttons to tick with. */
  apply(state, decided) {
    const inFight = state.factoryRoundBattleOrchestrator?.battleCommandPresentation?.lifecycle.phase === "fight-menu";
    if (this.hold) {
      const h = this.hold;
      if (inFight && h.ticks < h.frames) { h.ticks += 1; return new Set([h.dir]); }
      this.stats.holds.push({ frames: h.ticks, wanted: h.frames, closed: !inFight, crossed: h.ticks > HOLD_BACK_TICKS });
      this.hold = null;
      this.release = RELEASE_FRAMES;
    }
    if (this.release > 0) {
      this.release -= 1;
      this.prevA = decided.has("A");
      this.prevDir = DPAD.find((d) => decided.has(d)) ?? null;
      return new Set();
    }
    let out = decided;
    const hasA = decided.has("A");
    if (hasA && !this.prevA) {
      this.stats.aPresses += 1;
      this.useL = this.lForA > 0 && this.rand() < this.lForA;
      if (this.useL) this.stats.lPresses += 1;
    }
    this.prevA = hasA;
    if (hasA && this.useL) { out = new Set([...decided].filter((x) => x !== "A")); out.add("L"); }
    const dir = DPAD.find((d) => decided.has(d)) ?? null;
    const fresh = dir !== null && dir !== this.prevDir;
    this.prevDir = dir;
    if (inFight && fresh && this.dpadHold > 0 && this.rand() < this.dpadHold) {
      const frames = HOLD_MIN + Math.floor(this.rand() * (HOLD_MAX - HOLD_MIN + 1));
      this.hold = { dir, frames, ticks: 1 };
      return new Set([dir]);
    }
    return out;
  }
}
