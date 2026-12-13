/**
 * Where a STRINGID literal gets resolved in `src/engine/*.ts`, for
 * `printstring-literal-census.ts`. Three site kinds:
 *  - "messageId-branch": `messageId === "STRINGID_X"` in battleResolutionPresentation.ts (messageLines).
 *  - "stringId-branch": `stringId === "STRINGID_X"` in battleResolutionPresentation.ts (the
 *    menu-selection rejection resolvers, which hand the id to resolveBattleStringLines).
 *  - "direct-call": `resolveBattleStringLines("STRINGID_X", ...)` in any engine file.
 */
export type ResolutionSiteKind = "messageId-branch" | "stringId-branch" | "direct-call";

export const PRESENTATION_FILE = "battleResolutionPresentation.ts";

const SITE_PATTERNS: ReadonlyArray<Readonly<{ kind: ResolutionSiteKind; presentationOnly: boolean; re: RegExp }>> = [
  { kind: "messageId-branch", presentationOnly: true, re: /messageId === "(STRINGID_[A-Z0-9_]+)"/g },
  { kind: "stringId-branch", presentationOnly: true, re: /\bstringId === "(STRINGID_[A-Z0-9_]+)"/g },
  { kind: "direct-call", presentationOnly: false, re: /\bresolveBattleStringLines\(\s*"(STRINGID_[A-Z0-9_]+)"/g },
];

/** `sources` maps a base file name (e.g. "battleResolutionPresentation.ts") to its text. */
export function findResolutionSites(
  sources: ReadonlyMap<string, string>,
): ReadonlyMap<string, readonly ResolutionSiteKind[]> {
  const found = new Map<string, Set<ResolutionSiteKind>>();
  for (const [file, text] of sources) {
    for (const { kind, presentationOnly, re } of SITE_PATTERNS) {
      if (presentationOnly && file !== PRESENTATION_FILE) continue;
      for (const match of text.matchAll(re)) {
        const id = match[1]!;
        if (!found.has(id)) found.set(id, new Set());
        found.get(id)!.add(kind);
      }
    }
  }
  return new Map([...found].map(([id, kinds]) => [id, [...kinds].sort()]));
}
