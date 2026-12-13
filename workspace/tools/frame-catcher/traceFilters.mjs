// Frame catcher: presses the engine ignores on purpose but the ROM acts on, kept out of made traces (fcs1).
// The GO ON / RECORD / REST / RETIRE menu's REST (cursor 2 while RECORD is offered) is unselectable in the engine (deliberate divergence,
// docs/lbb1-lobby-b-press.md, docs/factory-lobby-freeroam-ground-truth.md); on the ROM an A there opens "save and quit?" and the driver's later
// presses answer it, so the ROM leaves the challenge and the run stops at an unplanned menu. The engine takes no step from that A: dropping it
// leaves the engine's run as it was and the ROM on the GO ON menu.
export function isGuardedRestPress(postwin, buttons) {
  return !!postwin && postwin.continuationCursorPos === 2 && !postwin.disableRecordBattle && postwin.dialoguePage === 0
    && postwin.question === null && buttons.has("A");
}
