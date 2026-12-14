// ldt1: the generated JSON the browser library does not load before `ready` (docs/ldt1-phone-load-time.md). Each file below is read only once a
// battle-side screen is up (prebattle entry onward), never at import and never in the draft: tools/perf/deferredReadProbe.mjs logs the first read
// of every src JSON per play stage, and a file is listed when all its observed reads were in those later stages (plus the battle-only art no probe
// run reached: battle-anim-*, menu-*, party-menu-*). In a library build the plugin below replaces each import of one of these with a lazy stub
// (src/engine/deferredData.ts) and moves the files into one `deferred-data` chunk the lib fetches right after `ready`.
// Paths are relative to src/.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BATTLE_CODE_MODULE, EARLY_DATA_MODULE } from "./battleCode.ts";

export const DEFERRED_JSON: readonly string[] = [
  "assets/gen/action-box.json",
  "assets/gen/battle-anim-apx222.json",
  "assets/gen/battle-anim-cutting-slice.json",
  "assets/gen/battle-anim-fire-plume.json",
  "assets/gen/battle-anim-fly-ball.json",
  "assets/gen/battle-anim-ghost-bg.json",
  "assets/gen/battle-anim-hands-and-feet.json",
  "assets/gen/battle-anim-hitsplat.json",
  "assets/gen/battle-anim-ice-cube.json",
  "assets/gen/battle-anim-item-heal.json",
  "assets/gen/battle-anim-leer.json",
  "assets/gen/battle-anim-lick.json",
  "assets/gen/battle-anim-lightning.json",
  "assets/gen/battle-anim-movement-waves.json",
  "assets/gen/battle-anim-mud-sand.json",
  "assets/gen/battle-anim-particles.json",
  "assets/gen/battle-anim-psychic-bg.json",
  "assets/gen/battle-anim-rocks.json",
  "assets/gen/battle-anim-slash-slice.json",
  "assets/gen/battle-anim-small-ember.json",
  "assets/gen/battle-anim-spark-2.json",
  "assets/gen/battle-anim-spark.json",
  "assets/gen/battle-anim-sweat-drop.json",
  "assets/gen/battle-anim-sword.json",
  "assets/gen/battle-anim-white-feather.json",
  "assets/gen/battle-interface-ball-display.json",
  "assets/gen/battle-pic-geometry.json",
  "assets/gen/battle-room-npcs.json",
  "assets/gen/battle-room-tileset.json",
  "assets/gen/battle-sprite-palettes.json",
  "assets/gen/battle-transition-frontier-logo.json",
  "assets/gen/battle-yesno-frame.json",
  "assets/gen/factory-terminal-down-arrow.json",
  "assets/gen/frontier-trainer-pics.json",
  "assets/gen/menu-healthbox-player.json",
  "assets/gen/menu-idle-base.json",
  "assets/gen/menu-idle-blank.json",
  "assets/gen/menu-idle-healthbox-bounce.json",
  "assets/gen/menu-idle-onix-bounce.json",
  "assets/gen/party-menu-chrome.json",
  "assets/gen/party-menu-content.json",
  "assets/gen/party-menu-gender-glyphs.json",
  "assets/gen/party-menu-held-item.json",
  "assets/gen/party-menu-pokeball.json",
  "assets/gen/party-menu-source.json",
  "assets/gen/party-menu-sprite-coords.json",
  "assets/gen/party-menu-status-overlay-magby.json",
  "assets/gen/party-menu-status-overlay.json",
  "assets/gen/party-mon-icons.json",
  "data/gen/anim-sound-timing.json",
  "data/gen/battle-script-graph.json",
  "data/gen/battle-script-macro-emissions.json",
  "data/gen/battle-script-program.json",
  "data/gen/battle-script-topology.json",
  "data/gen/dt60-mon-anim-data3.json",
  "data/gen/enemy-mon-elevations.json",
  "data/gen/font-narrow.json",
  "data/gen/mon-pic-coords.json",
];

/**
 * ldt3 (was the head of DEFERRED_JSON in ldt2): assets / data read only by the battle scene, the pre-battle room, the swap screen and the Lobby terminal (never in the
 * draft: tools/perf/deferredReadProbe.mjs over both scenes, both policies, `start: "after-save"`, and tools/perf/libLiveHold.mjs with the chunk withheld). Several are read at module scope
 * of a battle-code module (battleScene.ts), so they cannot sit in the `deferred-data` chunk (it is a second download the code would have to wait for). They are static imports of the
 * battle-code chunk itself, ahead of the roots (`EARLY_DATA_MODULE`, tools/build/battleCode.ts): one download, and the JSON modules evaluate, and publish themselves to the store, before any root.
 */
export const BATTLE_CODE_JSON: readonly string[] = [
  "assets/gen/action-highlight.json",
  "assets/gen/battle-anim-ball-open.json",
  "assets/gen/battle-anim-bg-dark.json",
  "assets/gen/battle-anim-extreme-speed.json",
  "assets/gen/battle-anim-ice-crystals.json",
  "assets/gen/battle-anim-small-bubbles.json",
  "assets/gen/battle-anim-weather-ball.json",
  "assets/gen/battle-bg.json",
  "assets/gen/battle-enemy-shadow.json",
  "assets/gen/battle-healthbox.json",
  "assets/gen/battle-interface-down-arrow.json",
  "assets/gen/battle-window.json",
  "assets/gen/factory-lobby-terminal-npcs.json",
  "assets/gen/factory-lobby-terminal-tileset.json",
  "assets/gen/fight-submenu-window.json",
  "assets/gen/frontier-brain-trainer-pic.json",
  "assets/gen/prebattle-room-npcs.json",
  "assets/gen/prebattle-room-tileset.json",
  "assets/gen/shiny-stars.json",
  "assets/gen/stat-anim-banner.json",
  "assets/gen/trainer-pic-brendan-back.json",
  "assets/gen/turn15-field-ppu-20302.json",
  "assets/gen/turn15-party-exit-obj.json",
  "data/gen/battle-anim-tables.json",
  "data/gen/battle-move-anim-scripts.json",
  "data/gen/cry-durations.json",
  "data/gen/factory-lobby-terminal-layout.json",
];

export const DEFERRED_LOADERS_MODULE = "virtual:pokebench-deferred-loaders";
const LOADERS_RESOLVED = `\0${DEFERRED_LOADERS_MODULE}`;
const STUB_PREFIX = "\0pokebench-deferred:";
// The stub id must not end in `.json`, or vite's JSON plugin would try to parse it.
const STUB_SUFFIX = ".js";
/** The query that names the real JSON module the loaders import (manualChunks sends it to `deferred-data`). */
export const DEFERRED_REAL_QUERY = "?deferred-real";
/** ldt3: the query of the BATTLE_CODE_JSON modules (no manualChunks rule: they stay in the battle-code chunk, their only importer). */
export const DEFERRED_EARLY_QUERY = "?deferred-early";
const EARLY_RESOLVED = `\0${EARLY_DATA_MODULE}`;

function isArrayFile(root: string, rel: string): boolean {
  return readFileSync(resolve(root, "src", rel), "utf8").trimStart().startsWith("[");
}

// Structurally typed, like monPicFilesPlugin: vitest's vite and the app's vite are two versions.
/** `enabled` only in the library build; elsewhere the loaders module is `null` and every JSON import stays a plain import. */
export function deferredDataPlugin(options: { enabled: boolean; /** also list the battle-code module (tools/build/battleCode.ts; its plugin must be installed) */ battleCode?: boolean; root?: string }) {
  const root = resolve(options.root ?? ".");
  const srcRoot = `${resolve(root, "src")}/`;
  const listed = new Set([...DEFERRED_JSON, ...BATTLE_CODE_JSON]);
  return {
    name: "pokebench-deferred-data",
    enforce: "pre" as const,
    resolveId(source: string, importer: string | undefined) {
      if (source === DEFERRED_LOADERS_MODULE) return LOADERS_RESOLVED;
      if (source === EARLY_DATA_MODULE) return EARLY_RESOLVED;
      if (!options.enabled) return null;
      for (const query of [DEFERRED_REAL_QUERY, DEFERRED_EARLY_QUERY]) {
        if (!source.endsWith(query)) continue;
        const path = source.slice(0, -query.length);
        return `${path.startsWith("/src/") ? resolve(root, path.slice(1)) : path}${query}`;
      }
      if (importer === undefined || importer.startsWith("\0") || !source.endsWith(".json") || !source.startsWith(".")) return null;
      const absolute = resolve(importer.replace(/\?.*$/, ""), "..", source).replaceAll("\\", "/");
      if (!absolute.startsWith(srcRoot)) return null;
      const rel = absolute.slice(srcRoot.length);
      return listed.has(rel) ? `${STUB_PREFIX}${rel}${STUB_SUFFIX}` : null;
    },
    load(id: string) {
      if (id === LOADERS_RESOLVED) {
        if (!options.enabled) return "export default null;";
        const entries = DEFERRED_JSON.map((rel) => `${JSON.stringify(rel)}: () => import(${JSON.stringify(`/src/${rel}${DEFERRED_REAL_QUERY}`)})`);
        if (options.battleCode === true) entries.push(`${JSON.stringify(BATTLE_CODE_MODULE)}: () => import(${JSON.stringify(BATTLE_CODE_MODULE)})`); // esp1: the battle-side code (tools/build/battleCode.ts), bound before the data counts as loaded
        return `export default {\n${entries.join(",\n")}\n};`;
      }
      if (id === EARLY_RESOLVED) {
        if (!options.enabled) return "export {};";
        const imports = BATTLE_CODE_JSON.map((rel, at) => `import early${at} from ${JSON.stringify(`/src/${rel}${DEFERRED_EARLY_QUERY}`)};`);
        const files = BATTLE_CODE_JSON.map((rel, at) => `  ${JSON.stringify(rel)}: early${at},`);
        return `import { publishEarlyDeferredData } from "/src/engine/deferredDataStore.ts";\n${imports.join("\n")}\npublishEarlyDeferredData({\n${files.join("\n")}\n});\n`;
      }
      if (!id.startsWith(STUB_PREFIX)) return null;
      const rel = id.slice(STUB_PREFIX.length, -STUB_SUFFIX.length);
      return `import { deferredJson } from "/src/engine/deferredData.ts";\nexport default deferredJson(${JSON.stringify(rel)}, ${isArrayFile(root, rel)});`;
    },
  };
}
