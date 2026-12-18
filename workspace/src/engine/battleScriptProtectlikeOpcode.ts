/**
 * `B_SCR_OP_SETPROTECTLIKE` / `Cmd_setprotectlike` (`battle_script_commands.c:
 * 6503-6536`) -- `BattleScript_EffectProtect`'s/`BattleScript_EffectEndure`'s
 * shared setter (both labels alias the exact same script; there is only one
 * `setprotectlike` call site source-wide). Real fallthrough order: (1) reset
 * `protectUses` to 0 whenever the user's own `gLastResultingMoves` wasn't
 * Protect/Detect/Endure last turn -- an unconditional write, not an `else` of
 * the roll below; (2) compute `notLastTurn` from `gCurrentTurnActionNumber`;
 * (3) always roll `Random()` against `sProtectSuccessRates[protectUses]` --
 * the roll is the left operand of a C `&&`, unconditionally evaluated, so a
 * last-action Protect still spends an RNG call it is guaranteed to lose; (4)
 * on success, set the acting battler's own `ProtectStruct` bit for whichever
 * of `EFFECT_PROTECT`/`EFFECT_ENDURE` `gCurrentMove` actually is (both `if`s
 * are independent in source, ported the same way here) and increment
 * `protectUses`; on failure, reset `protectUses` to 0 and OR
 * `MOVE_RESULT_MISSED`. `sProtectSuccessRates` has exactly 4 entries, but `protectUses` is a u8 that only resets on a
 * failure, so a 5th consecutive success reads past the table; the engine carries the ROM's bytes for every u8 index
 * (`PROTECT_SUCCESS_RATES` below) and wraps the increment at 256 like the C.
 */
import {
  drawBattleScriptRng,
  transitionBattleScriptCommand,
  type BattleScriptOpcodeHandler,
  type BattleScriptOpcodeHandlers,
} from "./battleScriptMachine.ts";
import type { BattleScriptProgram } from "./battleScriptProgram.ts";
import { withBattler } from "./battleScriptHitChainOpcode.ts";
import { BATTLE_SCRIPT_MOVE_RESULT_MISSED } from "./battleScriptSourceConstants.ts";
import type { BattleScriptRulesContext } from "./battleScriptRulesContext.ts";
import movesData from "../data/gen/moves.json" with { type: "json" };
import { firstInstructionWithOpcodeName } from "./battleScriptProgram.ts";

type MoveEffectRow = Readonly<{ id: number; effect: string }>;

const MOVE_EFFECTS_BY_ID = new Map<number, string>(
  (movesData.moves as readonly MoveEffectRow[]).map(({ id, effect }) => [id, effect]),
);

function requireMoveEffect(move: number): string {
  const effect = MOVE_EFFECTS_BY_ID.get(move);
  if (effect === undefined) {
    throw new Error(`Cmd_setprotectlike: move ${move} has no source-derived gBattleMoves effect`);
  }
  return effect;
}

/** include/constants/moves.h:186,201,207. */
const MOVE_PROTECT = 182;
const MOVE_DETECT = 197;
const MOVE_ENDURE = 203;

/**
 * `sProtectSuccessRates[protectUses]` (battle_script_commands.c:719, 6514). The C table has 4 entries (USHRT_MAX/{1,2,4,8} =
 * 65535, 32767, 16383, 8191) but `protectUses` is a u8 (battle.h:75) that the success branch increments with no cap, so the read
 * walks past the table into whatever the linker placed after it (dcf3 D3). Measured from the built artifacts: `sProtectSuccessRates`
 * is at 0x0831c3d8 (`arm-none-eabi-nm reference/pokeemerald/pokeemerald.elf`, `r` symbol; ROM file offset 0x31c3d8 in
 * `pokeemerald.gba`), `sMovesForbiddenToCopy` follows at 0x0831c3e0. These are the 256 little-endian u16 at that address, i.e. every
 * index a u8 can take: [4..] = 118 (0x0076 = MOVE_METRONOME, the first `sMovesForbiddenToCopy` entry), 165, 166, 102, 65534, 68, ...
 * (a chain of 8 successes reads 65534, which passes ~100% of draws).
 */
const PROTECT_SUCCESS_RATES: readonly number[] = [
  65535, 32767, 16383, 8191, 118, 165, 166, 102, 65534, 68, 243, 182, 197, 203, 194, 214,
  168, 266, 289, 270, 343, 271, 264, 65535, 51201, 38404, 25609, 20496, 10272, 5168, 78, 75,
  89, 56, 57, 61, 157, 247, 129, 129, 100, 20, 250, 40, 500, 60, 1000, 80,
  2000, 100, 65535, 65535, 13, 14, 22, 3, 86, 85, 75, 23, 2, 21, 68, 64,
  24, 63, 19, 25, 69, 37, 21, 110, 187, 19, 34, 180, 332, 36, 289, 200,
  314, 10270, 15410, 20550, 24154, 3170, 1036, 2827, 1291, 5, 5120, 2575, 15, 0, 17469, 17469,
  11540, 23636, 21830, 23584, 17702, 21830, 23060, 23622, 12830, 23072, 20024, 20024, 10265, 23115, 19269, 21276,
  11555, 8989, 18494, 12830, 24378, 24152, 11554, 10269, 10275, 24355, 20024, 20024, 20515, 24098, 24108, 10274,
  20024, 20024, 22558, 22558, 11038, 8475, 23080, 22297, 22546, 24410, 24152, 10774, 23594, 12074, 20024, 20024,
  3, 1, 256, 3, 513, 2, 259, 259, 770, 515, 1, 514, 3, 0, 40437, 2053,
  42517, 2053, 42653, 2053, 45297, 2053, 45413, 2053, 45517, 2053, 46037, 2053, 46321, 2053, 47205, 2053,
  47609, 2053, 47801, 2053, 48037, 2053, 48069, 2053, 48153, 2053, 48249, 2053, 48297, 2053, 49025, 2053,
  49121, 2053, 49221, 2053, 49329, 2053, 49577, 2053, 49737, 2053, 49837, 2053, 50157, 2053, 50193, 2053,
  50473, 2053, 50629, 2053, 50749, 2053, 50853, 2053, 50961, 2053, 50973, 2053, 51153, 2053, 51201, 2053,
  51213, 2053, 51233, 2053, 51253, 2053, 51273, 2053, 51293, 2053, 51321, 2053, 51377, 2053, 51401, 2053,
  51441, 2053, 51553, 2053, 51565, 2053, 51633, 2053, 51725, 2053, 51789, 2053, 51841, 2053, 52597, 2053,
];

/** battle_message.c:943-947, include/constants/battle_string_ids.h:461-464 -- gProtectLikeUsedStringIds' own MULTISTRING_CHOOSER indices. */
const B_MSG_PROTECTED_ITSELF = 0;
const B_MSG_BRACED_ITSELF = 1;
const B_MSG_PROTECT_FAILED = 2;

function createSetprotectlikeHandler(): BattleScriptOpcodeHandler<BattleScriptRulesContext> {
  return (context) => {
    const rulesContext = context.state.rulesContext;
    const attacker = rulesContext.selectorRoles.attacker;
    if (attacker === null) throw new Error("Cmd_setprotectlike requires an attacker role");
    const attackerBattler = rulesContext.battlers[attacker];

    const lastMove = rulesContext.moveHistory.lastResultingMoves[attacker];
    const mustReset = lastMove !== MOVE_PROTECT && lastMove !== MOVE_DETECT && lastMove !== MOVE_ENDURE;
    const protectUsesBeforeRoll = mustReset ? 0 : attackerBattler.protectUses;

    const notLastTurn = rulesContext.currentTurnActionNumber !== rulesContext.battleTopology.battlersCount - 1;
    const { rng, randomValue } = drawBattleScriptRng(context.state.rng, context.instruction, "setprotectlike");
    const successRate = PROTECT_SUCCESS_RATES[protectUsesBeforeRoll]!;
    const succeeds = successRate >= randomValue && notLastTurn;

    if (succeeds) {
      const effect = requireMoveEffect(rulesContext.currentMove);
      const isProtect = effect === "EFFECT_PROTECT";
      const isEndure = effect === "EFFECT_ENDURE";
      const nextRulesContext = Object.freeze({
        ...withBattler(rulesContext, attacker, {
          protectUses: (protectUsesBeforeRoll + 1) & 0xff,
          ...(isProtect ? { protected: 1 as const } : {}),
          ...(isEndure ? { endured: 1 as const } : {}),
        }),
        multistringChooser: isProtect
          ? B_MSG_PROTECTED_ITSELF
          : isEndure
          ? B_MSG_BRACED_ITSELF
          : rulesContext.multistringChooser,
      });
      return transitionBattleScriptCommand(
        context,
        Object.freeze({ kind: "advance" }),
        { rulesContext: nextRulesContext, rng },
      );
    }

    const nextRulesContext = Object.freeze({
      ...withBattler(rulesContext, attacker, { protectUses: 0 }),
      moveResultFlags: (rulesContext.moveResultFlags | BATTLE_SCRIPT_MOVE_RESULT_MISSED) >>> 0,
      multistringChooser: B_MSG_PROTECT_FAILED,
    });
    return transitionBattleScriptCommand(
      context,
      Object.freeze({ kind: "advance" }),
      { rulesContext: nextRulesContext, rng },
    );
  };
}

export function createBattleScriptProtectlikeOpcodeHandlers(
  program: BattleScriptProgram,
): BattleScriptOpcodeHandlers<BattleScriptRulesContext> {
  const instruction = firstInstructionWithOpcodeName(program, "B_SCR_OP_SETPROTECTLIKE");
  if (!instruction) {
    throw new Error("committed Battle Script program does not emit B_SCR_OP_SETPROTECTLIKE");
  }
  return Object.freeze({ [instruction.opcodeId]: createSetprotectlikeHandler() });
}
