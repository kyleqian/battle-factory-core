// sba1 (docs/sba1-off-send-in-ball-arc.md): the player send-in ball's arc is keyed on the incoming species in BOTH scenes (pokeball.c's
// SpriteCB_PlayerMonSendOut_1: GetBattlerSpriteCoord(Y_PIC_OFFSET) + 24), clamped at the ROM's DISPLAY_HEIGHT - MON_PIC_HEIGHT + 8.
// Scene OFF's voluntary switch-in used the fitted species-93 arc (BLASTOISE 50 / 121 ROM frames exact; keyed 121 / 121).
import { describe, expect, it } from "vitest";
import { BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS } from "../src/engine/battleScriptSourceConstants";
import { SWITCH_IN_WAITSTATE_HOLD_FRAMES, switchInTiming } from "../src/engine/battleResolutionPresentation";
import {
  MID_BATTLE_SWITCH_BALL_MON_Y, createBattleResolutionPresentationRenderView, midBattleSwitchInAt, midBattleSwitchSendInParticleY, midBattleSwitchSendInParticlesAt, playerSendOutBallArc,
} from "../src/engine/battleResolutionPresentationRender";
import { createBattleCommandFieldArtView } from "../src/engine/battleCommandFieldArt";

const mon = (side: "player" | "trainer", battler: 0 | 1, species: number, name: string, partyIndex: number) => Object.freeze({
  species, name, side, battler, partyIndex, level: 50, hp: 100, maxHP: 100, gender: "male" as const, status: "none" as const,
  personality: 6, moveIds: [0, 0, 0, 0] as const, currentPP: [0, 0, 0, 0] as const, ppBonuses: 0,
});
const opponent = mon("trainer", 1, 244, "ENTEI", 0);

// The generic `switch-in` command (a voluntary switch's send-in, phase "presenting"; the faint replacement uses the separate path-A route).
function sendIn(incoming: ReturnType<typeof mon>, sceneOn: boolean) {
  const field = Object.freeze({ player: incoming, opponent });
  const commands = [
    Object.freeze({ type: "message", eventSequence: 2, lines: [`Go! ${incoming.name}!`], advance: "automatic", noCursor: false, timing: { minimumFrames: 13, holdFrames: 0 } }),
    Object.freeze({ type: "switch-in", eventSequence: 4, battler: 0, fromPartyIndex: 0, toPartyIndex: 1, incoming, incomingStatus1: 0,
      timing: switchInTiming(0, incoming.species, sceneOn, incoming.name, false, incoming.personality), settleHoldFrames: SWITCH_IN_WAITSTATE_HOLD_FRAMES, sceneOn }),
    Object.freeze({ type: "turn-end", timing: { minimumFrames: 8 } }),
  ];
  const segment = { field, beforeRules: { rulesContext: { hitMarker: sceneOn ? 0 : BATTLE_SCRIPT_HITMARKER_NO_ANIMATIONS } }, afterRules: null, events: [], commands } as never;
  return (elapsed: number) => createBattleResolutionPresentationRenderView({
    field, segments: [segment], segmentIndex: 0, commandIndex: 1, lifecycle: { phase: "presenting", phaseElapsed: elapsed },
    confirmHandoff: null, opponentTrainer: null, sourceDecision: { kind: "switch" }, fadeTick: 0,
  } as never).midBattleSwitchIn!;
}

const spriteMonY = (species: number) => createBattleCommandFieldArtView({ player: { species }, opponent: { species: 1 } } as never).player.origin.y + 32;

describe("sba1: the player send-in ball arc is species-keyed in both scenes", () => {
  const ROWS = [
    ["ONIX", 95, 80], ["CHARIZARD", 6, 84], ["VENUSAUR", 3, 87], ["BLASTOISE", 9, 88], ["PIDGEOTTO", 17, 92], ["RATICATE", 20, 93],
  ] as const;

  it.each(ROWS)("%s (species %i): the switch-in ball follows the species arc in Scene OFF and Scene ON", (name, species, monY) => {
    expect(spriteMonY(species)).toBe(monY);
    for (const sceneOn of [false, true]) {
      const view = sendIn(mon("player", 0, species, name, 1), sceneOn);
      for (const e of [3, 20, 44]) {
        expect(view(e).ballPosition, `${name} ${sceneOn ? "on" : "off"} ${e}`).toEqual(midBattleSwitchInAt(e, 0, undefined, undefined, undefined, monY).ballPosition);
      }
      expect(view(70)).toBeDefined();
    }
  });

  it("BLASTOISE (88) leaves the fitted 93 arc in Scene OFF; RATICATE (93) is the fitted draw", () => {
    expect(MID_BATTLE_SWITCH_BALL_MON_Y).toBe(93);
    const blastoise = sendIn(mon("player", 0, 9, "BLASTOISE", 1), false);
    expect(blastoise(44).ballPosition).toEqual(midBattleSwitchInAt(44, 0, undefined, undefined, undefined, 88).ballPosition);
    expect(blastoise(44).ballPosition).not.toEqual(midBattleSwitchInAt(44, 0).ballPosition);
    const raticate = sendIn(mon("player", 0, 20, "RATICATE", 1), false);
    for (const e of [5, 25, 44]) expect(raticate(e).ballPosition).toEqual(midBattleSwitchInAt(e, 0).ballPosition);
  });

  it("monY keys the burst origin in Scene OFF too", () => {
    expect(midBattleSwitchSendInParticleY(88)).not.toBe(midBattleSwitchSendInParticleY(93));
    expect(midBattleSwitchSendInParticlesAt(70, 0, 88)!.originY).toBe(midBattleSwitchSendInParticleY(88));
  });

  it("GetBattlerSpriteFinal_Y clamps Y_PIC_OFFSET at 104: monY above 96 (CAMERUPT 99, WAILORD 102) draws the monY 96 arc", () => {
    expect(spriteMonY(340)).toBe(99);
    expect(spriteMonY(314)).toBe(102);
    expect(playerSendOutBallArc(99)).toEqual(playerSendOutBallArc(96));
    expect(playerSendOutBallArc(102)).toEqual(playerSendOutBallArc(96));
    expect(playerSendOutBallArc(96)).not.toEqual(playerSendOutBallArc(95));
    expect(midBattleSwitchSendInParticleY(102)).toBe(midBattleSwitchSendInParticleY(96));
    for (const sceneOn of [false, true]) {
      const view = sendIn(mon("player", 0, 340, "CAMERUPT", 1), sceneOn);
      expect(view(44).ballPosition).toEqual(midBattleSwitchInAt(44, 0, undefined, undefined, undefined, 96).ballPosition);
    }
  });
});
