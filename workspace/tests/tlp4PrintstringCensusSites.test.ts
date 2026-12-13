import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findResolutionSites } from "../tools/report/printstringResolutionSites.ts";

describe("printstring census resolution sites", () => {
  it("recognizes the three site kinds and only scopes branches to the presentation file", () => {
    const sites = findResolutionSites(new Map([
      ["battleResolutionPresentation.ts", [
        'if (messageId === "STRINGID_A") {}',
        'if (stringId === "STRINGID_B" || stringId === "STRINGID_A") {}',
        'return resolveBattleStringLines(\n  "STRINGID_C", {});',
      ].join("\n")],
      ["other.ts", 'x(messageId === "STRINGID_D"); stringId === "STRINGID_E"; resolveBattleStringLines("STRINGID_F")'],
    ]));
    expect(sites.get("STRINGID_A")).toEqual(["messageId-branch", "stringId-branch"]);
    expect(sites.get("STRINGID_B")).toEqual(["stringId-branch"]);
    expect(sites.get("STRINGID_C")).toEqual(["direct-call"]);
    expect(sites.has("STRINGID_D")).toBe(false);
    expect(sites.has("STRINGID_E")).toBe(false);
    expect(sites.get("STRINGID_F")).toEqual(["direct-call"]);
  });

  it("finds Torment's menu-selection rejection in the real engine sources", () => {
    const dir = join(import.meta.dirname, "..", "src", "engine");
    const sources = new Map(
      readdirSync(dir).filter((n) => n.endsWith(".ts")).map((n) => [n, readFileSync(join(dir, n), "utf8")] as const),
    );
    const sites = findResolutionSites(sources);
    expect(sites.get("STRINGID_PKMNCANTUSEMOVETORMENT")).toContain("stringId-branch");
    expect(sites.get("STRINGID_PKMNHASNOMOVESLEFT")).toContain("direct-call");
    expect(sites.get("STRINGID_USEDMOVE")).toContain("messageId-branch");
  });

  it("the regenerated census no longer lists Torment as UNRESOLVED", () => {
    const doc = readFileSync(join(import.meta.dirname, "..", "docs", "printstring-literal-census.md"), "utf8");
    const unresolvedSection = doc.split("## Already safe")[0]!;
    expect(unresolvedSection).not.toContain("STRINGID_PKMNCANTUSEMOVETORMENT");
    expect(doc.split("## Already safe")[1]).toContain("STRINGID_PKMNCANTUSEMOVETORMENT");
  });
});
