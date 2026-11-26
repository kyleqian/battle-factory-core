// sse1 (docs/aud251-s11-scoreboard-refresh.md "sse1"): Scene OFF stat SE 239 after a damaging hit, in the sse1 labs (tools/integration/sse1/makeLabs.py).
// ROM rows = soundEventProbe.py lab --profile off: the last hit's effectiveness SE 13 -> the stat SE 239 (Speed Boost at the end of the turn; Liechi Berry's BattleScript_StatUp).
// The gap grows 1:1 with the hit's hp bar, and the lab stage's engine rolls its own damage, so each pin is ROM gap + (engine bar - ROM bar).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { APP_STAGES, labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  APP_STAGES: Record<string, (state: Engine) => Engine>;
  labBackedStage: (file: string, state: Engine) => Engine;
};

type HpResolution = { segments: ReadonlyArray<{ commands: ReadonlyArray<{ type: string; from?: number; to?: number }> }>; segmentIndex: number; commandIndex: number };

function gapAfterLastHit(lab: string, scene: "on" | "off"): { gap: number; bar: number } {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
  state = APP_STAGES[lab] !== undefined ? APP_STAGES[lab]!(state) : labBackedStage(`${lab}.json`, state);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  let lastHit = -1;
  let bar = 0;
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    const resolution = (state as unknown as { factoryRoundBattleOrchestrator?: { battleResolutionPresentation?: HpResolution } }).factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = resolution?.segments[resolution.segmentIndex]?.commands[resolution.commandIndex];
    if (command?.type === "hp") bar = command.from! - command.to!;
    for (const event of result.events) {
      if (event.kind !== "se") continue;
      if (event.id === 13) lastHit = event.frame;
      if (event.id === 239 && event.frame > 25 && lastHit > 0) return { gap: event.frame - lastHit, bar };
    }
  }
  throw new Error(`${lab}: no stat SE after a hit`);
}

describe("Scene OFF stat SE after a hit (sse1)", () => {
  // [lab, ROM gap SE 13 -> SE 239, ROM bar of the last hit]
  const pins: Array<[string, number, number]> = [
    ["sse1-sb-hit-opponent-off", 77, 9],
    ["sse1-sb-hit-player-off", 77, 9],
    ["sse1-sb-atk-opponent-off", 121, 63],
    ["sse1-sb-atk-player-off", 120, 62],
    ["sse1-bry-liechi-opponent-off", 103, 8],
    ["sse1-bry-liechi-player-off", 103, 8],
  ];
  for (const [lab, romGap, romBar] of pins) {
    it(`${lab}: SE 239 ${romGap} rows after the last hit's SE 13 + (engine bar - ROM bar ${romBar}), +-1`, { timeout: 120_000 }, () => {
      const { gap, bar } = gapAfterLastHit(lab, "off");
      expect(Math.abs(gap - (romGap + (bar - romBar)))).toBeLessThanOrEqual(1);
    });
  }
});

// sse1 item (b): prz2's `STRINGID_PKMNISPARALYZED` entry in ACTION_TRANSITION_NEXT_PRINTS also applies in Scene OFF. ROM labs (tools/integration/sse1/makePrzLabs.py, seed 5 = a 25% full-paralysis
// roll on the slower mon after the faster mon's Thunder Wave): the "can't move" head's first glyph is row 238 (BattleScript_MoveUsedIsParalyzed+0x3) on both sides; the engine's message command
// starts at 239 with the transition pause (without the entry it starts at 223, -15).
function messageStarts(lab: string): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" });
  state = APP_STAGES[lab] !== undefined ? APP_STAGES[lab]!(state) : labBackedStage(`${lab}.json`, state);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const starts: number[] = [];
  let last = "";
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    state = tick(state, advance.buttons);
    const res = (state as unknown as { factoryRoundBattleOrchestrator?: { battleResolutionPresentation?: HpResolution & { lifecycle?: { phase: string } } } }).factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments[res.segmentIndex]?.commands[res.commandIndex];
    const key = cmd === undefined || res?.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (key !== "" && cmd!.type === "message") starts.push(state.frame);
  }
  return starts;
}

describe("Scene OFF full-paralysis head after another action (sse1 / prz2)", () => {
  for (const lab of ["sse1-prz-opponent-s5-off", "sse1-prz-player-s5-off"]) {
    it(`${lab}: the head's message starts at the ROM's first glyph 238 +-1`, { timeout: 120_000 }, () => {
      expect(messageStarts(lab).some((frame) => Math.abs(frame - 238) <= 1)).toBe(true);
    });
  }
});

// ofp1: a player-side Splash's `incrementgamestat GAME_STAT_USED_SPLASH` (BattleScript_EffectSplash, a kernel game-stat-increment receipt between the attack receipt and the print) no longer drops
// the Scene OFF Pausex20 body command. ROM lab tools/battle-lab/ofp1-splash-player-off.json (tools/integration/ofp1/makeLabs.py): "used SPLASH!" first glyph 174 -> "But nothing happened!" first
// glyph 232 = 58 rows (BattleScript_EffectSplash+0x2 -> +0xa); the engine had 19 (the print followed the used print directly, -39). The foe's Splash (no such receipt; ofp1-splash-opponent-off ROM 171 -> 233 = 62) was already exact.
describe("Scene OFF player-side Splash body pause (ofp1)", () => {
  for (const [lab, romGap] of [["ofp1-splash-player-off", 58], ["ofp1-splash-opponent-off", 62]] as const) {
    it(`${lab}: used print -> "But nothing happened!" print is ROM ${romGap} +-1`, { timeout: 120_000 }, () => {
      const starts = messageStarts(lab);
      const gaps = starts.slice(1).map((frame, i) => frame - starts[i]!);
      expect(gaps.some((gap) => Math.abs(gap - romGap) <= 1)).toBe(true);
    });
  }
});

// ofp1 item (b): Scene OFF Speed Boost (SE 239) at the end of a turn whose last action ended in a print. ROM rows of sse1-prz-{player,opponent}-s5-off (no hit, so absolute rows; soundEventProbe lab --profile off): 358 / 354.
// The engine was -7 / -8. The ofp1-sb-{splash,harden,butfail}-* labs (ROM -9 before, +-1 after) depend on the hit's bar, so they are lab-run evidence only (docs ofp1 section).
function seRows(lab: string): { se239: number } {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" });
  state = APP_STAGES[lab] !== undefined ? APP_STAGES[lab]!(state) : labBackedStage(`${lab}.json`, state);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const event of result.events) {
      if (event.kind !== "se") continue;
      if (event.id === 239 && event.frame > 25) return { se239: event.frame };
    }
  }
  throw new Error(`${lab}: no Speed Boost SE`);
}

describe("Scene OFF Speed Boost after a print-ended action (ofp1)", () => {
  for (const [lab, romAbsolute] of [["sse1-prz-player-s5-off", 358], ["sse1-prz-opponent-s5-off", 354]] as const) {
    it(`${lab}: SE 239 at ROM row ${romAbsolute} +-2`, { timeout: 120_000 }, () => {
      expect(Math.abs(seRows(lab).se239 - romAbsolute)).toBeLessThanOrEqual(2);
    });
  }
});
