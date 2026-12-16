// esp1: the battle-side engine code the browser library does not load before `ready` (docs/esp1-engine-split.md). The ROOT modules below and everything only they
// reach (about 480 KiB gzip with the first three; esp2 adds more) run only once a battle-side stage field is set (tools/perf/deferredCodeProbe.mjs: no function of them is called in the draft; tools/perf/stubModuleScopeReads.ts: no importer reads a stubbed name at module scope).
// In a library build each import of one of these ROOTS from a module listed below becomes an import of a stub: the same named exports as live
// bindings, undefined until `virtual:pokebench-battle-code` (a dynamic entry the deferred loaders list) has loaded the real modules and bound them.
// The lib's loop already holds past the draft until the deferred store has loaded, so nothing calls a stub before it is bound. Rollup then places the
// roots and their private subgraph in the dynamic chunk. App, headless and test builds never see the plugin.
// Paths are relative to src/.
import { resolve } from "node:path";

export const BATTLE_CODE_ROOTS: readonly string[] = [
  "engine/battleScene.ts",
  "engine/liveMoveAnimation.ts",
  "animation/sceneOnPresentation.ts",
  // esp2: the opponent AI (the live driver; its decision policy and viability checker are private to it, so they move too).
  "engine/factoryAiLiveDriver.ts",
  // esp2: the send-out animation dispatcher (speciesIdleAnim is reached only through it, besides the other roots).
  "animation/sendOutDispatcher.ts",
  // esp2: the battle resolution presentation (the biggest single module of the lib chunk; 12 eager importer files go through stubs).
  "engine/battleResolutionPresentation.ts",
  // rsp10: the idle move-render warm-up (src/lib.ts calls it only once the battle data is in, from the battle intro on).
  "engine/moveRenderWarmUp.ts",
];

/** The only modules that import a root and are reachable without one. Another one fails tests/ldt1DeferredData.test.ts (a root would land in `index`). */
export const BATTLE_CODE_IMPORTERS: readonly string[] = [
  "engine/battleCommandPresentationRender.ts",
  "engine/battleHitSounds.ts",
  "engine/battleResolutionPresentationRender.ts",
  "engine/battleStartSounds.ts",
  "engine/core.ts",
  "engine/factoryBattleStartEntry.ts",
  "engine/factoryBattleStartIntro.ts",
  "engine/factoryRoundBattleOrchestrator.ts",
  "engine/heldItemFaintSeGate.ts",
  "engine/liveMovePlayback.ts",
  "engine/liveSubstituteFade.ts",
  "engine/liveSubstituteSwap.ts",
  "engine/midBattleOpponentPartySummary.ts",
  "engine/moveAnimSounds.ts",
  "engine/sceneOffPresentation.ts",
  "engine/stagedBattleTurn.ts",
  "engine/switchInTail.ts",
  "engine/tickSounds.ts",
  "engine/turn15FlyResolutionAdapter.ts",
  "engine/turn16FirePunchResolutionAdapter.ts",
  "lib.ts",
];

export const BATTLE_CODE_MODULE = "virtual:pokebench-battle-code";
/** ldt3: the first import of the entry: the BATTLE_CODE_JSON files, published to the store before any root evaluates (tools/build/deferredData.ts provides it). */
export const EARLY_DATA_MODULE = "virtual:pokebench-battle-early-data";
const BINDER_RESOLVED = `\0${BATTLE_CODE_MODULE}`;
const STUB_PREFIX = "\0pokebench-battle-stub:";
const STUB_SUFFIX = ".js";

interface PluginContext {
  resolve(source: string, importer: string, options: { skipSelf: boolean }): Promise<{ id: string } | null>;
  load(options: { id: string }): Promise<{ exports?: string[] | null; exportedBindings?: Record<string, string[]> | null }>;
}

// Structurally typed, like deferredDataPlugin: vitest's vite and the app's vite are two versions.
/** `enabled` only in the library build. */
export function battleCodePlugin(options: { enabled: boolean; root?: string }) {
  const srcRoot = `${resolve(options.root ?? ".", "src")}/`;
  const importers = new Set(BATTLE_CODE_IMPORTERS.map((rel) => `${srcRoot}${rel}`));
  const roots = new Map(BATTLE_CODE_ROOTS.map((rel) => [`${srcRoot}${rel}`, rel] as const));
  return {
    name: "pokebench-battle-code",
    enforce: "pre" as const,
    async resolveId(this: PluginContext, source: string, importer: string | undefined) {
      if (source === BATTLE_CODE_MODULE) return BINDER_RESOLVED;
      if (!options.enabled) return null;
      if (source.startsWith(STUB_PREFIX)) return source;
      if (importer === undefined || !source.startsWith(".") || !importers.has(importer.replace(/\?.*$/, "").replaceAll("\\", "/"))) return null;
      const resolved = await this.resolve(source, importer, { skipSelf: true });
      const rel = resolved === null ? undefined : roots.get(resolved.id.replace(/\?.*$/, "").replaceAll("\\", "/"));
      return rel === undefined ? null : `${STUB_PREFIX}${rel}${STUB_SUFFIX}`;
    },
    async load(this: PluginContext, id: string) {
      if (!options.enabled) return null;
      if (id === BINDER_RESOLVED) {
        const imports = BATTLE_CODE_ROOTS.map((rel, at) => `import * as real${at} from ${JSON.stringify(`${srcRoot}${rel}`)};\nimport { __bind as bind${at} } from ${JSON.stringify(`${STUB_PREFIX}${rel}${STUB_SUFFIX}`)};`);
        const binds = BATTLE_CODE_ROOTS.map((_rel, at) => `bind${at}(real${at});`);
        // ldt3: the JSON the roots read at module scope comes first (a static import evaluates before the roots below, in this one chunk's download).
        return `import ${JSON.stringify(EARLY_DATA_MODULE)};\n${imports.join("\n")}\n${binds.join("\n")}\nexport default {};`;
      }
      if (!id.startsWith(STUB_PREFIX)) return null;
      const rel = id.slice(STUB_PREFIX.length, -STUB_SUFFIX.length);
      const info = await this.load({ id: `${srcRoot}${rel}` });
      if (info.exportedBindings !== null && info.exportedBindings !== undefined && Object.values(info.exportedBindings).some((names) => names.includes("*"))) {
        throw new Error(`${rel} re-exports with \`export * from\`; the battle-code stub needs its names`);
      }
      const names = (info.exports ?? []).filter((name) => name !== "default");
      if ((info.exports ?? []).includes("default")) throw new Error(`${rel} has a default export; the battle-code stub does not bind one`);
      const declare = names.length === 0 ? "" : `export let ${names.join(", ")};\n`;
      const assign = names.map((name) => `  ${name} = ns.${name};`).join("\n");
      return `${declare}export function __bind(ns) {\n${assign}\n}\n`;
    },
  };
}
