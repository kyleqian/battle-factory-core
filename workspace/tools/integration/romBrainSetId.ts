import { getFactoryRentalRange } from "../../src/engine/factoryRentalGeneration.ts";
import type { FactoryLvlMode } from "../../src/engine/factoryLevelMode.ts";
import frontierMonsData from "../../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import naturesData from "../../src/data/gen/natures.json" with { type: "json" };
import frontierHeldItemsData from "../../src/data/gen/battle-frontier-held-items.json" with { type: "json" };
import movesData from "../../src/data/gen/moves.json" with { type: "json" };
import speciesNamesData from "../../src/data/gen/species-names.json" with { type: "json" };

const MOVE_RETURN = 216; const MOVE_FRUSTRATION = 218;
const natureByName = new Map<string, number>((naturesData as any).natures.map((row: any) => [row.name, row.index]));
const heldItemByTableId = new Map<number, number>((frontierHeldItemsData as any).entries.map((row: any) => [row.itemTableId, row.itemId]));
const holdEffectByTableId = new Map<number, string>((frontierHeldItemsData as any).entries.map((row: any) => [row.itemTableId, row.holdEffect]));
const moveIdByName = new Map<string, number>((movesData as any).moves.map((m: any) => [m.move, m.id]));
const speciesIdByName = new Map<string, number>((speciesNamesData as any).species.map((r: any, i: number) => [r.species, i]));

// The hold effects whose battle script ends in `removeitem` (data/battle_scripts_1.s: the berries, Berry Juice, White Herb) or that ItemBattleEffects clears
// (Mental Herb, battle_util.c HOLD_EFFECT_CURE_ATTRACT). The lab reads the Brain's party at the first action menu, after the switch-in: the player's Intimidate
// has already lowered the lead's Attack and a White Herb is gone from the party record (ROM item 0), though FillFactoryBrainParty built it with the item.
const CONSUMED_HOLD_EFFECTS = new Set([
  "HOLD_EFFECT_RESTORE_HP", "HOLD_EFFECT_RESTORE_PP", "HOLD_EFFECT_RESTORE_STATS", "HOLD_EFFECT_CURE_ATTRACT", "HOLD_EFFECT_CURE_STATUS",
  "HOLD_EFFECT_CURE_PAR", "HOLD_EFFECT_CURE_SLP", "HOLD_EFFECT_CURE_PSN", "HOLD_EFFECT_CURE_BRN", "HOLD_EFFECT_CURE_FRZ", "HOLD_EFFECT_CURE_CONFUSION",
  "HOLD_EFFECT_CONFUSE_SPICY", "HOLD_EFFECT_CONFUSE_DRY", "HOLD_EFFECT_CONFUSE_SWEET", "HOLD_EFFECT_CONFUSE_BITTER", "HOLD_EFFECT_CONFUSE_SOUR",
  "HOLD_EFFECT_ATTACK_UP", "HOLD_EFFECT_DEFENSE_UP", "HOLD_EFFECT_SPEED_UP", "HOLD_EFFECT_SP_ATTACK_UP", "HOLD_EFFECT_SP_DEFENSE_UP",
  "HOLD_EFFECT_CRITICAL_UP", "HOLD_EFFECT_RANDOM_STAT_UP",
]);

// parity-mac (docs/parity-mac/brain-replay-seam.md). The lab's Brain descriptor has no set ids (the ROM's FillFactoryBrainParty rolled the party): find each member's
// Frontier set in the challenge's GetFactoryMonId range by what the ROM built (species, the four moves with SetMonMoveAvoidReturn's Return -> Frustration, held item,
// nature). Exactly one set must fit. A member read back with no item (battle activity before the read consumed it) is matched by species, moves and nature among
// the sets whose item a battle consumes; an exact item match is always tried first.
export function brainSetId(mon: any, challengeNum: number, lvlMode: FactoryLvlMode): number {
  const range = getFactoryRentalRange(challengeNum, false, lvlMode); const rows = (frontierMonsData as any).entries as any[];
  const exact: number[] = []; const consumed: number[] = [];
  for (let id = range.start; id <= range.end; id += 1) {
    const row = rows[id];
    const moves = (row.moves as string[]).map((name) => { const m = name === "MOVE_NONE" ? 0 : moveIdByName.get(name); if (m === undefined) throw new Error(`unknown move ${name}`); return m === MOVE_RETURN ? MOVE_FRUSTRATION : m; });
    if (speciesIdByName.get(row.species) !== mon.species || natureByName.get(row.nature) !== mon.nature || moves.join() !== (mon.moves as number[]).join()) continue;
    if (heldItemByTableId.get(row.itemTableId) === mon.item) exact.push(id);
    else if (mon.item === 0 && CONSUMED_HOLD_EFFECTS.has(holdEffectByTableId.get(row.itemTableId)!)) consumed.push(id);
  }
  const hits = exact.length > 0 ? exact : consumed;
  if (hits.length !== 1) throw new Error(`ROM Brain member species ${mon.species} moves ${mon.moves} item ${mon.item} nature ${mon.nature} fits ${hits.length} Frontier sets in ${range.start}..${range.end}`);
  return hits[0]!;
}
