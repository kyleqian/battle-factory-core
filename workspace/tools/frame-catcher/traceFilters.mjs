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
//
// fcs15: the draft (rental) choose screen and the swap lists, whose cursor repeats on a held key (40 frames, then every 5; rpa1 / rpa1b / rpa4b /
// rpa7 lose a frame's key read on a costly landing). `holdDraft` / `holdSwap`: with that probability per fresh D-pad press on the screen
// (`menuOf` kind draft.cursor, swap.pick: the player's own and the trainer's list) the pressed direction is held 30..120 frames, cut when the screen
// closes, then RELEASE_FRAMES idle frames. `lWithDpad`: with that probability per A press on a menu that can lead back to a list (CARRY_FROM), the press is made on L and L is then kept down (carried)
// until the player's next D-pad press on one of those lists (the hold made with it, or the player's next A press, or CARRY_MAX frames end the
// carry): a held L breaks the repeat (btn1), and L is no new key there (a new L would be an A press that selects at once). The mutator draws from
// its own stream only for the options that are on; the earlier options' draws and output are the same with these off.
import { menuOf } from "./engineMenus.mjs";
export const DPAD = ["UP", "DOWN", "LEFT", "RIGHT"];
export const HOLD_MIN = 30, HOLD_MAX = 90, HOLD_BACK_TICKS = 59, RELEASE_FRAMES = 2, LIST_HOLD_MAX = 120, CARRY_MAX = 90, LIST_EARLY = 60;
// no list hold in the first LIST_EARLY frames: the ROM's first draft screen fades in and ignores keys the engine's settled screen takes (a staging artifact, not a rule)
const LIST_KINDS = new Set(["draft.cursor", "swap.pick"]);
// the menus whose A press can bring the player back to a list (RENT / DESELECT, the swap options, NO at "Quit swapping?"): only those start a carry
const CARRY_FROM = new Set(["draft.menu", "swap.menu", "swap.yesno"]);
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export class PressMutator {
  constructor({ lForA = 0, dpadHold = 0, holdDraft = 0, holdSwap = 0, lWithDpad = 0, seed = 1 }) {
    this.lForA = lForA; this.dpadHold = dpadHold; this.holdDraft = holdDraft; this.holdSwap = holdSwap; this.lWithDpad = lWithDpad; this.rand = mulberry32(seed);
    this.lists = holdDraft > 0 || holdSwap > 0;
    this.prevA = false; this.prevDir = null; this.useL = false; this.hold = null; this.release = 0;
    this.carryRoll = false; this.carry = null; this.n = 0;
    this.stats = { aPresses: 0, lPresses: 0, holds: [], listHolds: [], carries: { started: 0, held: 0, dropped: 0 } };
  }
  finish() {
    if (this.hold) {
      const h = this.hold;
      if (h.list) this.stats.listHolds.push(this.listRecord(h, false, true));
      else this.stats.holds.push({ frames: h.ticks, wanted: h.frames, closed: false, crossed: h.ticks > HOLD_BACK_TICKS, cut: true });
      this.hold = null;
    }
    return this.stats;
  }
  listRecord(h, closed, cut = false) { return { list: h.list, dir: h.dir, frames: h.ticks, wanted: h.frames, withL: h.withL, lagFrames: h.lag, closed, cut }; }
  /** `decided`: the player's (guarded) buttons this frame; `state`: the engine state before the tick. Returns the buttons to tick with. */
  apply(state, decided) {
    this.n += 1;
    const inFight = state.factoryRoundBattleOrchestrator?.battleCommandPresentation?.lifecycle.phase === "fight-menu";
    const menuKind = this.lists || this.lWithDpad > 0 ? menuOf(state)?.kind ?? null : null;
    const listKind = LIST_KINDS.has(menuKind) ? menuKind : null;
    if (this.hold) {
      const h = this.hold;
      const here = h.list ? listKind === h.list : inFight;
      if (here && h.ticks < h.frames) {
        h.ticks += 1;
        if (h.list && state.draftScreen?.keyReadLost) h.lag += 1;
        return new Set(h.withL ? [h.dir, "L"] : [h.dir]);
      }
      if (h.list) {
        if (here && state.draftScreen?.keyReadLost) h.lag += 1;
        this.stats.listHolds.push(this.listRecord(h, !here));
      } else this.stats.holds.push({ frames: h.ticks, wanted: h.frames, closed: !inFight, crossed: h.ticks > HOLD_BACK_TICKS });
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
      if (this.carry) { this.carry = null; this.stats.carries.dropped += 1; }
      this.useL = this.lForA > 0 && this.rand() < this.lForA;
      this.carryRoll = false;
      if (this.lWithDpad > 0 && CARRY_FROM.has(menuKind) && this.rand() < this.lWithDpad) { this.carryRoll = true; this.useL = true; }
      if (this.useL) this.stats.lPresses += 1;
    }
    if (!hasA && this.prevA && this.useL && this.carryRoll) { this.carry = { frames: 0 }; this.stats.carries.started += 1; this.carryRoll = false; }
    this.prevA = hasA;
    if (hasA && this.useL) { out = new Set([...decided].filter((x) => x !== "A")); out.add("L"); }
    const dir = DPAD.find((d) => decided.has(d)) ?? null;
    const fresh = dir !== null && dir !== this.prevDir;
    this.prevDir = dir;
    if (this.carry) {
      this.carry.frames += 1;
      if (this.carry.frames > CARRY_MAX) { this.carry = null; this.stats.carries.dropped += 1; }
      else {
        out = new Set([...out].filter((x) => x !== "A"));
        out.add("L");
        if (fresh && listKind && this.n > LIST_EARLY) {
          const p = listKind === "draft.cursor" ? this.holdDraft : this.holdSwap;
          this.carry = null;
          if (p > 0) {
            const frames = HOLD_MIN + Math.floor(this.rand() * (LIST_HOLD_MAX - HOLD_MIN + 1));
            this.stats.carries.held += 1;
            this.hold = { list: listKind, dir, frames, ticks: 1, withL: true, lag: 0 };
            return new Set([dir, "L"]);
          }
          this.stats.carries.dropped += 1;
        }
      }
    }
    if (listKind && fresh && !this.carry && this.n > LIST_EARLY) {
      const p = listKind === "draft.cursor" ? this.holdDraft : this.holdSwap;
      if (p > 0 && this.rand() < p) {
        const frames = HOLD_MIN + Math.floor(this.rand() * (LIST_HOLD_MAX - HOLD_MIN + 1));
        this.hold = { list: listKind, dir, frames, ticks: 1, withL: false, lag: 0 };
        return new Set([dir]);
      }
    }
    if (inFight && fresh && this.dpadHold > 0 && this.rand() < this.dpadHold) {
      const frames = HOLD_MIN + Math.floor(this.rand() * (HOLD_MAX - HOLD_MIN + 1));
      this.hold = { dir, frames, ticks: 1 };
      return new Set([dir]);
    }
    return out;
  }
}
