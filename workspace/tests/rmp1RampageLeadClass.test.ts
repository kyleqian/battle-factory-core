import { describe, expect, it } from "vitest";
import { bodyLeadRuleApplies, bodyLeadTailCompositionApplies } from "../src/engine/battleResolutionPresentation";
import { SHAPE_A_LEADS } from "./helpers/iu120Rows.ts";

describe("rmp1: the rampage bodies join the shape-A lead class", () => {
  // ROM labs pdc1-{pd-ro,pd-dr,th-ro,ou-ro} and rmp1-{pdp-dr,thp-dr,oup-dr,pdp-ro}: confuseifrepeatingattackends / goto / jumpifstatus2 run before attackanimation, so the hit SE
  // (SE 13) and the hp bar start on the ROM row only when the body carries the kernel lead (leadless bodies started the bar 7 rows early).
  it.each([[37, "Thrash"], [80, "Petal Dance"], [200, "Outrage"]])("%i (%s) carries the shape-A lead and hit tail", (id) => {
    expect(bodyLeadRuleApplies(id)).toBe(true);
    expect(bodyLeadTailCompositionApplies(id)).toBe(true);
    expect(SHAPE_A_LEADS.get(id)).toBe(8);
  });
});
