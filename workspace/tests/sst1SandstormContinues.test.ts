// sst1 (docs/sst1-sandstorm-continues.md): the end-turn sandstorm, Scene ON. ROM (frame catcher, 15 end turns in two runs), from the first
// glyph of "The sandstorm rages.": SE_M_SANDSTORM at +88 (ours was +96), the sand pictures +95..+248 on both sides, and the first glyph of
// "{X} is buffeted by the sandstorm!" at +258 when the first battler in turn order is hurt and +264 when it is not (ours was +256 always):
// BattleScript_DamagingWeatherContinues runs one script command a frame, and an unhurt battler adds LoopIncrement's three commands and the
// loop's next three. The sound is sst1's (General_Sandstorm on the body's own clock); the print's rows are the box's etp1
// (damagingWeatherLoopLeadRows, the same instruction count), which replaced sst1's tail rule in the merge.
import { describe, expect, it } from "vitest";
import { createBattleResolutionPresentationRenderView } from "../src/engine/battleResolutionPresentationRender.ts";
import { FactorySession } from "../src/factorySession.ts";
import { ActionLog, RandomPlayer, Rng } from "../tools/soak/randomRoundSoakDriver.ts";

/** Scene ON with the soak's test player (makeTrace's tNNon): per end-turn sandstorm, SE_M_SANDSTORM and the buffeted print's first
 *  glyph, in frames from the first glyph of "The sandstorm rages.". */
function sandstormTurns(seed: number, turns: number): Array<{ se: number | null; buffeted: number }> {
  const mix = (x: number) => { x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; return (x ^ (x >>> 16)) >>> 0; };
  const session = new FactorySession({ battleScene: "on", gameplaySeed: mix(seed * 2 + 1), presentationSeed: mix(seed * 2 + 2), start: "draft", challengeRequest: "hold" });
  const player = new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-coverage");
  const out: Array<{ se: number | null; buffeted: number }> = [];
  let frame = 0;
  let rages: number | null = null;
  let se: number | null = null;
  let lastId: string | null = null;
  session.attachSoundSink({ push: (e) => { if (e.kind === "se" && e.id === 219 && rages !== null) se = frame; } });
  for (; frame < 120000 && out.length < turns; frame += 1) {
    session.tick(player.decide(session.state));
    const resolution = session.state.factoryRoundBattleOrchestrator?.battleResolutionPresentation ?? null;
    const segment = resolution?.segments[resolution.segmentIndex];
    const command = segment?.commands[resolution!.commandIndex];
    let id: string | null = null;
    if (command?.type === "message") {
      const payload = segment!.events.find((e) => e.sequence === command.eventSequence)?.payload as { messageId?: string } | undefined;
      id = payload?.messageId ?? null;
    }
    // sbx1: during a print's lead rows the box still shows the previous message, so a glyph is the command's own text with characters on screen
    const shown = resolution === null ? null : createBattleResolutionPresentationRenderView(resolution).message;
    const glyph = shown !== null && command?.type === "message" && shown.lines === command.lines && shown.visibleCharacters >= 1;
    if (id === "STRINGID_SANDSTORMRAGES" && lastId !== id && glyph) rages = frame;
    if (id === "STRINGID_PKMNBUFFETEDBYSANDSTORM" && lastId !== id && glyph && rages !== null) {
      out.push({ se: se === null ? null : se - rages, buffeted: frame - rages });
      rages = null;
      se = null;
    }
    if (glyph || command?.type !== "message") lastId = id;
  }
  return out;
}

describe("sst1: ordinary play (seed 26, Scene ON: the sandstorm's end turns)", () => {
  it("SE_M_SANDSTORM 88 frames after the first print, the buffeted print at 258 or 264 by turn order, as on the ROM", () => {
    // the merge with the box's run re-rolled the test player's round (a trajectory, not a ROM frame): 5 sandstorm end turns, was 6
    // rpa3b: seed 44 -> 37. Under the live-RNG next-trainer roll seed 44's player meets other trainers and reaches no sandstorm within the cap. A scan of
    // seeds 1..78 finds 5 seeds (11, 17, 37, 42, 53) with at least 5 sandstorm end turns, every one on the ROM's +88 / +258-or-264; seed 37 is the one where both print timings
    // occur (four turns at +264, then +258), which the case below needs; the other four only show +258.
    // rpa3d: seed 37 -> 26. A battle now starts from the live RNG at its inBattle frame, so seed 37's battles moved (no +264 turn in its first five). A scan of
    // seeds 1..80 (.integration/evidence/rpa3d/scanSst1.ts): 134 sandstorm end turns over 31 seeds, every one SE +88 and print +258 or +264; seeds with at least
    // 5 turns and both timings in the first five: 26 ([264, 264, 258, 258, 258]), 31, 56, 63 (23 has its 258 sixth): seed 26.
    // pty1 re-pin 26 -> 4: the party menu's first press and the SUMMARY return moved the soak player's games (seed 26 now has 4 sandstorm end turns inside the cap). The same scan of
    // seeds 1..49 (.integration/evidence/pty1b/scanSst1.ts, the rpa3d scan; cut at the time limit past that): every sandstorm end turn is SE +88 and print +258 or +264; seeds with at least 5 turns
    // and both timings in the first five: 4 ([258, 258, 264, 264, 258]), 9, 13, 20, 41; seed 4 (1, 2, 3 and 6..8 have no sandstorm turn). The order of the timings is the trajectory.
    const turns = sandstormTurns(4, 6);
    // swt1 (the opponent faint replacement's next print 9 frames later, ROM release +12; the soak player's round shifts): 6 sandstorm end turns again within the 120000-frame cap; the per-turn ROM values are unchanged
    // fpl1 (chp1 / ssm1: the Scene ON confusion head and self-hit rows moved by 1..3 rows, a trajectory shift of the soak player's round, not a ROM frame): 5 sandstorm end turns
    // inside the cap again (the sixth now ends after frame 120000); the five turns' ROM values (SE +88, print +258 / +264) are unchanged.
    // tnl1 (move-inflicted status rows) moved the round back to 6 within the cap. The count is the soak player's trajectory, not a ROM frame, and it flips with
    // most timing folds, so the pin asks for at least 5 turns; the per-turn ROM values below are the check.
    expect(turns.length).toBeGreaterThanOrEqual(5);
    expect(turns.every((t) => t.se === 88)).toBe(true);
    expect(turns.every((t) => t.buffeted === 258 || t.buffeted === 264)).toBe(true);
    // both cases occur: the first battler in turn order hurt (+258) in the first two turns, unhurt (+264) in the next two, hurt again (the order is the soak player's trajectory)
    expect(turns.slice(0, 5).map((t) => t.buffeted)).toEqual([258, 258, 264, 264, 258]);
  }, 120000);
});
