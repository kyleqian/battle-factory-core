// mvs1 other side (tools/integration/mvs1Labs.py reads the same JSON): the move and level of the side that is NOT using the called move.
import otherSide from "./mvs1-other-side.json" with { type: "json" };
import movesData from "../../src/data/gen/moves.json" with { type: "json" };

interface OtherSideException { readonly move?: number; readonly level?: number }
const EXCEPTIONS = otherSide.exceptions as Readonly<Record<string, OtherSideException>>;

export function mvs1OtherSide(
  name: string, move: number,
  priorityOf: (move: number) => number = (id) => movesData.moves.find((m) => m.id === id)?.priority ?? 0,
  exceptions: Readonly<Record<string, OtherSideException>> = EXCEPTIONS,
): { move: number; level: number } {
  const exception = exceptions[name] ?? {};
  const derived = priorityOf(move) < otherSide.samePriorityBelow ? move : otherSide.default.move;
  return { move: exception.move ?? derived, level: exception.level ?? otherSide.default.level };
}

/** The species of the side using the move when a Normal-type Rattata cannot (Camouflage fails against a Normal environment type), else undefined. */
export function mvs1Carrier(name: string): number | undefined {
  return (otherSide as { carriers?: Readonly<Record<string, number>> }).carriers?.[name];
}

/** The move that fills the 4th slot of the side using the called move (Imprison fails without a move shared with the foe). */
export function mvs1SharedMove(name: string): number | undefined {
  return (otherSide as { sharedMove?: Readonly<Record<string, number>> }).sharedMove?.[name];
}

/** The 4th move of the side NOT using the called move, when it must differ from the other three (the foe of Imprison needs one move the attacker does not share). */
export function mvs1OtherLastMove(name: string): number | undefined {
  return (otherSide as { otherLastMove?: Readonly<Record<string, number>> }).otherLastMove?.[name];
}

/** The weather move in the PLAYER's 4th slot of a two-turn lab (turn 1: the player sets the weather; turn 2: the move runs under it), either orientation. */
export function mvs1WeatherSetter(name: string): number | undefined {
  return (otherSide as { weatherSetters?: Readonly<Record<string, number>> }).weatherSetters?.[name];
}
