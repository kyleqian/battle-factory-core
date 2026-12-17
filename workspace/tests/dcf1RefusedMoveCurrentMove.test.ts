// dcf1 D5 (docs/dcf1-stale-current-move.md): a REFUSED move selection (TrySetCantSelectMoveBattleScript, battle_util.c:976-1080) writes gCurrentMove
// (Disable :986, Taunt :1016, Imprison :1031, Choice item :1053) and nothing resets it before the turn's first action finishes, so a plain switch
// chosen next reads it in SwitchInClearSetData (battle_main.c:3156) and applies Baton Pass carry-over. ROM lab (dca3 bp-lab): Taunted Ninjask at
// Atk +2 / Spe +1 refuses Baton Pass, then switches: Pikachu enters with the stages [6,8,6,7] and its Tackle does 25 (control without the refusal 13).
import { describe, expect, it } from "vitest";
import {
  createFactoryFullTurnBattleState,
  createFactoryFullTurnBattleStateFromRulesContext,
  refuseFactoryCommandMove,
  submitFactoryFullTurnDecision,
  type FactoryFullTurnConfig,
} from "../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { selectionRefusalGlobals } from "../src/engine/battleScriptActionAdmission.ts";

const SWORDS_DANCE = 14;
const BATON_PASS = 226;
const TACKLE = 33;
const SPLASH = 150;
const SUBSTITUTE = 164;
const CHOICE_BAND = 186;
const NINJASK = 291;
const PIKACHU = 25;
const SNORLAX = 143;
const NEUTRAL = [6, 6, 6, 6, 6, 6, 6, 6];

const bench = { species: PIKACHU, moves: [TACKLE, TACKLE, TACKLE, TACKLE] as const } as never;

function config(playerExtra: Record<string, unknown> = {}): FactoryFullTurnConfig {
  return {
    requestId: 1,
    rngSeed: 11,
    player: {
      species: NINJASK, moveId: BATON_PASS, moves: [SWORDS_DANCE, BATON_PASS, TACKLE, SUBSTITUTE],
      pp: [20, 40, 35, 10], attack: 100, defense: 100, spAttack: 50, spDefense: 100, speed: 150, hp: 400,
      statStages: [6, 8, 6, 7, 6, 6, 6, 6],
      ...playerExtra,
    },
    trainer: {
      species: SNORLAX, moveId: SPLASH, moves: [SPLASH, SPLASH, SPLASH, SPLASH],
      pp: [40, 40, 40, 40], attack: 100, defense: 100, spAttack: 100, spDefense: 100, speed: 30, hp: 600,
    },
    playerBenchHp: [200, 200],
    playerBenchOverride: [bench, bench],
  };
}

function withPlayer(state: ReturnType<typeof createFactoryFullTurnBattleState>, patch: Record<string, unknown>, ctxPatch: Record<string, unknown> = {}) {
  const rules = state.rules.rulesContext;
  const battlers = rules.battlers.map((b, i) => (i === 0 ? { ...b, ...patch } : b));
  return createFactoryFullTurnBattleStateFromRulesContext({
    requestId: 1,
    rngSeed: 11,
    rulesContext: { ...rules, battlers, ...ctxPatch } as never,
  });
}

const taunted = () => withPlayer(createFactoryFullTurnBattleState(config()), { tauntTimer: 3 });

function afterSwitch(state: ReturnType<typeof taunted>, firstRequestId = 1) {
  const player = submitFactoryFullTurnDecision(state, {
    requestId: firstRequestId, side: "player", decision: { kind: "switch", partyIndex: 1 },
  });
  if (player.kind !== "decision-required") throw new Error("trainer request expected");
  const turn = submitFactoryFullTurnDecision(player.state, {
    requestId: firstRequestId + 1, side: "trainer", decision: { kind: "use-move", moveSlot: 0, targetBattler: 1 },
  });
  if (turn.kind !== "decision-required") throw new Error("next boundary expected");
  return turn.state.rules.rulesContext;
}

describe("dcf1 D5: a refused move selection leaves gCurrentMove set for the next switch", () => {
  it("the refusal writes gCurrentMove (Taunt, slot 1 = Baton Pass) and nothing else", () => {
    const state = taunted();
    const refused = refuseFactoryCommandMove(state, 1);
    expect(state.rules.rulesContext.currentMove).toBe(0);
    expect(refused.rules.rulesContext.currentMove).toBe(BATON_PASS);
    expect(refused.rules.rulesContext.currentMoveEffect).not.toBe(0);
    expect(refused.rules.rulesContext.battlers).toEqual(state.rules.rulesContext.battlers);
    expect(refused.boundary).toEqual(state.boundary);
    // Tackle has power, so Taunt does not refuse it: nothing is written.
    expect(refuseFactoryCommandMove(state, 2)).toBe(state);
  });

  it("control: a plain switch without the refusal resets the incoming mon's stages", () => {
    const rules = afterSwitch(taunted());
    expect(rules.battlers[0].species).toBe(PIKACHU);
    expect(rules.battlers[0].statStages).toEqual(NEUTRAL);
  });

  it("refuse Baton Pass (Taunt), then switch: the incoming mon inherits the stages (ROM lab: [6,8,6,7])", () => {
    const rules = afterSwitch(refuseFactoryCommandMove(taunted(), 1));
    expect(rules.battlers[0].species).toBe(PIKACHU);
    expect(rules.battlers[0].statStages).toEqual([6, 8, 6, 7, 6, 6, 6, 6]);
    // HandleAction_ActionFinished (battle_util.c:670) clears it again: the stale value does not reach later actions or turns.
    expect(rules.currentMove).toBe(0);
  });

  it("refuse Swords Dance (also a Taunt refusal, but not Baton Pass), then switch: no carry-over", () => {
    const rules = afterSwitch(refuseFactoryCommandMove(taunted(), 0));
    expect(rules.battlers[0].statStages).toEqual(NEUTRAL);
  });

  it("the last write wins, as in the ROM lab (v1: BP then SD refused -> no carry; v2: SD then BP refused -> carry)", () => {
    const bpThenSd = refuseFactoryCommandMove(refuseFactoryCommandMove(taunted(), 1), 0);
    expect(bpThenSd.rules.rulesContext.currentMove).toBe(SWORDS_DANCE);
    expect(afterSwitch(bpThenSd).battlers[0].statStages).toEqual(NEUTRAL);
    const sdThenBp = refuseFactoryCommandMove(refuseFactoryCommandMove(taunted(), 0), 1);
    expect(afterSwitch(sdThenBp).battlers[0].statStages).toEqual([6, 8, 6, 7, 6, 6, 6, 6]);
  });

  it("a move chosen after the refusal consumes it: a later turn's plain switch does not carry (ROM lab v3)", () => {
    const refused = refuseFactoryCommandMove(taunted(), 1);
    const player = submitFactoryFullTurnDecision(refused, {
      requestId: 1, side: "player", decision: { kind: "use-move", moveSlot: 2, targetBattler: 1 },
    });
    if (player.kind !== "decision-required") throw new Error("trainer request expected");
    const turn = submitFactoryFullTurnDecision(player.state, {
      requestId: 2, side: "trainer", decision: { kind: "use-move", moveSlot: 0, targetBattler: 1 },
    });
    if (turn.kind !== "decision-required") throw new Error("next boundary expected");
    expect(turn.state.rules.rulesContext.currentMove).toBe(0);
    expect(afterSwitch(turn.state as never, 3).battlers[0].statStages).not.toEqual([6, 8, 6, 7, 6, 6, 6, 6]);
  });

  it("which causes write gCurrentMove: Taunt, Disable, Choice (the choiced move), not Torment / no PP", () => {
    const r = taunted().rules.rulesContext;
    expect(selectionRefusalGlobals(r, 0, 1)).toEqual({ currentMove: BATON_PASS, lastUsedItem: null });
    expect(selectionRefusalGlobals(r, 0, 2)).toBeNull();

    // Disable on Baton Pass: the later Disable write is what a switch reads, and the switch-in inherits.
    const disabled = withPlayer(createFactoryFullTurnBattleState(config()), { disabledMove: BATON_PASS, disableTimer: 3 });
    expect(selectionRefusalGlobals(disabled.rules.rulesContext, 0, 1)).toEqual({ currentMove: BATON_PASS, lastUsedItem: null });
    expect(afterSwitch(refuseFactoryCommandMove(disabled, 1)).battlers[0].statStages).toEqual([6, 8, 6, 7, 6, 6, 6, 6]);

    // No PP and Torment write neither global: the refusal is display-only and the switch resets.
    const noPp = createFactoryFullTurnBattleState(config({ pp: [20, 0, 35, 10] }));
    expect(selectionRefusalGlobals(noPp.rules.rulesContext, 0, 1)).toBeNull();
    expect(refuseFactoryCommandMove(noPp, 1)).toBe(noPp);
    expect(afterSwitch(refuseFactoryCommandMove(noPp, 1)).battlers[0].statStages).toEqual(NEUTRAL);
    const tormented = withPlayer(createFactoryFullTurnBattleState(config()), { status2: 1 << 3 }, {
      moveHistory: { ...createFactoryFullTurnBattleState(config()).rules.rulesContext.moveHistory, lastMoves: [BATON_PASS, 0, 0, 0] },
    });
    expect(refuseFactoryCommandMove(tormented, 1)).toBe(tormented);

    // Choice item: gCurrentMove becomes the *choiced* move (battle_util.c:1053) and gLastUsedItem the held item.
    const choiceBase = createFactoryFullTurnBattleState(config({ item: CHOICE_BAND }));
    const choice = withPlayer(choiceBase, {}, { choicedMove: [BATON_PASS, 0, 0, 0] });
    expect(selectionRefusalGlobals(choice.rules.rulesContext, 0, 0)).toEqual({ currentMove: BATON_PASS, lastUsedItem: CHOICE_BAND });
    expect(selectionRefusalGlobals(choice.rules.rulesContext, 0, 1)).toBeNull();
    const refusedChoice = refuseFactoryCommandMove(choice, 0);
    expect(refusedChoice.rules.rulesContext.currentMove).toBe(BATON_PASS);
    expect(refusedChoice.rules.rulesContext.lastUsedItem).toBe(CHOICE_BAND);
  });
});
