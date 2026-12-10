import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { buildGraph, importSpecifiers, importersOf } from "../tools/test/importers.ts";

const root = mkdtempSync(join(tmpdir(), "importers-fixture-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function put(rel: string, text: string): void {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

put("src/leaf.ts", "export const leaf = 1;\n");
put("src/lonely.ts", "export const lonely = 1;\n");
put("src/mid.ts", 'export * from "./leaf.ts";\n');
put("src/top.ts", 'import { leaf } from "./mid";\nexport const top = leaf;\n');
put("src/hub/index.ts", 'export { top } from "../top.ts";\n');
put("tools/lib.ts", 'import("../src/leaf.ts");\n');
put("tests/helpers/h.ts", 'import { leaf } from "../../src/leaf.ts";\nexport const h = leaf;\n');
put("tests/direct.test.ts", 'import { leaf } from "../src/leaf.ts";\n');
put("tests/viaHelper.test.ts", 'import { h } from "./helpers/h.ts";\n');
put("tests/viaTools.test.ts", 'import { x } from "../tools/lib.ts";\n');
put("tests/animation/nested.test.ts", 'import {\n  leaf,\n} from "../../src/leaf.ts";\n');
put("tests/oneSrcHop.test.ts", 'import { leaf } from "../src/mid.ts";\n');
put("tests/twoSrcHops.test.ts", 'import { top } from "../src/top.ts";\n');
put("tests/threeSrcHops.test.ts", 'import { top } from "../src/hub";\n');
put("tests/readsByPath.test.ts", 'readFileSync(join("src", "leaf.ts"), "utf8");\n');
put("tests/commented.test.ts", '// import { leaf } from "../src/leaf.ts";\n/* import "../src/leaf.ts"; */\n');
put("tests/lonelyNeighbour.test.ts", 'import { lonely } from "../src/lonely.ts";\n');

describe("importers tool", () => {
  const graph = buildGraph(root);

  it("lists direct, nested, helper, tools and by-path tests; ignores comments", () => {
    expect(importersOf(graph, ["src/leaf.ts"], 0)).toEqual([
      "tests/animation/nested.test.ts",
      "tests/direct.test.ts",
      "tests/readsByPath.test.ts",
      "tests/viaHelper.test.ts",
      "tests/viaTools.test.ts",
    ]);
  });

  it("follows src importers by hop count", () => {
    expect(importersOf(graph, ["src/leaf.ts"])).toContain("tests/oneSrcHop.test.ts");
    expect(importersOf(graph, ["src/leaf.ts"])).not.toContain("tests/twoSrcHops.test.ts");
    expect(importersOf(graph, ["src/leaf.ts"], 2)).toContain("tests/twoSrcHops.test.ts");
    expect(importersOf(graph, ["src/leaf.ts"], 2)).not.toContain("tests/threeSrcHops.test.ts");
    expect(importersOf(graph, ["src/leaf.ts"], Infinity)).toContain("tests/threeSrcHops.test.ts");
  });

  it("lists nothing for a file nobody imports, and unions several files", () => {
    expect(importersOf(graph, ["src/nobody.ts"])).toEqual([]);
    expect(importersOf(graph, ["src/lonely.ts"])).toEqual(["tests/lonelyNeighbour.test.ts"]);
    expect(importersOf(graph, ["src/lonely.ts", "tests/helpers/h.ts"], 0)).toEqual(["tests/lonelyNeighbour.test.ts", "tests/viaHelper.test.ts"]);
  });

  it("parses static, export-from, side-effect, dynamic and mock specifiers", () => {
    const text = 'import a from "./a.ts";\nexport * from "./b";\nimport "./c.ts";\nawait import("./d.ts");\nvi.mock("../e.ts", () => ({}));\nimport p from "pkg";\n';
    expect(importSpecifiers(text).sort()).toEqual(["../e.ts", "./a.ts", "./b", "./c.ts", "./d.ts"]);
  });

  it("real tree: the rec9 / cnf3 pair is found", () => {
    const real = buildGraph(process.cwd());
    const list = importersOf(real, ["src/engine/battleResolutionPresentation.ts"]);
    expect(list).toContain("tests/animation/liveFaithfulTimingAdapters.test.ts");
    expect(list).toContain("tests/sub157SceneOffSubstitute.test.ts");
  });

  it("follows a tools/ script a test runs by new URL(..., import.meta.url)", () => {
    const text = 'const script = new URL("../tools/x.ts", import.meta.url).pathname;\nconst data = new URL("./fixtures/y.json.gz", import.meta.url);\n';
    expect(importSpecifiers(text).sort()).toEqual(["../tools/x.ts", "./fixtures/y.json.gz"]);
    // The round replay fixtures (ROM rounds replayed through soundCensusRomReplay.ts) hid a round orchestrator change on 2026-12-10.
    const list = importersOf(buildGraph(process.cwd()), ["src/engine/factoryRoundBattleOrchestrator.ts"]);
    expect(list).toContain("tests/parityMacRoundReplayFixtures.test.ts");
  });
});
