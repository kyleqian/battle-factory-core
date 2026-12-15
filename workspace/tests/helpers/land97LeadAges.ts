// land97: the banked idle94 lead rows (tools/integration/fixtures/idle94/idle94-lead-rows.diff). A live move body of these 42 ids (209 = bwf2's Spark) (53 = liv2's Flamethrower)
// presents N extra rows showing its age-0 frame, so the command lasts D + N rows (the replay's per-row phaseElapsed, 0 .. D + N - 1;
// the effect age is max(0, elapsed - N)).
// hit1: + Thunder Punch 9 (idle94 measured 10; the frame catcher's ROM rows show them static, docs/hit1-move-hit-timing.md).
export const LAND97_LEAD_ROWS: ReadonlyMap<number, number> = new Map([
  [9, 10], [26, 10], [132, 4], [10, 7], [22, 4], [159, 4], [96, 2], [303, 5], [77, 7], [41, 10], [44, 10], [121, 7], [128, 10], [198, 10], [125, 10], [145, 10], [300, 3], [117, 1], [234, 1], [331, 4], [346, 6], [127, 13], [239, 13], [51, 7], [209, 9], [52, 4], [55, 10], [71, 10], [74, 1], [75, 13], [82, 7], [92, 7], [93, 5], [94, 5], [106, 1], [120, 4],
  [53, 18], [124, 4], [136, 1], [146, 13], [153, 4], [158, 4], [184, 4], [188, 4], [204, 4], [207, 7], [225, 6], [232, 4], [247, 5], [248, 5],
  [269, 10], [282, 6], [294, 1], [299, 10], [305, 7], [325, 8], [334, 1], [337, 6], [339, 4], [342, 7], [343, 1], [347, 3], [292, 8], [233, 8], [139, 14], [150, 2], [130, 1], [344, 13], [181, 9], [311, 4], [177, 11], [141, 22], [338, 13], [308, 10], [307, 11], [221, 7], [84, 7], [81, 15], [134, 8], [274, 4], [286, 8], [354, 8], [170, 13], [268, 16], [199, 4], [333, 10], [17, 10], [31, 7], [99, 10], [45, 4], [160, 9], [54, 7], [293, 10],
]);

/** The per-row phaseElapsed sequence of an ordinary live body of move `id` whose accepted body lasts `duration` rows. */
export function land97Ages(id: number, duration: number): number[] {
  const lead = LAND97_LEAD_ROWS.get(id) ?? 0;
  return Array.from({ length: duration + lead }, (_, row) => row);
}
