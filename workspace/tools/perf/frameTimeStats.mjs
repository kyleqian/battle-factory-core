// Pure helpers of tools/perf/frameTime.mjs (pft2): percentiles, over-budget accounting, per-state ranking, medians across runs, labels.
// No browser, no I/O; pinned by tests/frameTimeStats.test.ts.

/** A dropped frame at 60 Hz: the callback must finish inside one display frame. */
export const BUDGET_MS = 16.7;

/** Nearest-rank percentile of an ascending array (p in 0..100); null for an empty one. */
export function percentile(sortedAscending, p) {
  const n = sortedAscending.length;
  if (n === 0) return null;
  const rank = Math.min(n, Math.max(1, Math.ceil((p / 100) * n)));
  return sortedAscending[rank - 1];
}

export function median(values) {
  const sorted = values.filter((v) => v !== null && v !== undefined && !Number.isNaN(v)).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const mid = sorted.length >> 1;
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** costs: per-frame callback costs in ms. Over-budget = strictly above the budget. */
export function summarizeCosts(costs, budget = BUDGET_MS) {
  const sorted = Float64Array.from(costs).sort();
  let over = 0;
  let overMs = 0;
  let total = 0;
  for (const c of costs) {
    total += c;
    if (c > budget) {
      over += 1;
      overMs += c - budget;
    }
  }
  return {
    frames: costs.length,
    meanMs: costs.length === 0 ? null : total / costs.length,
    p50: percentile(sorted, 50),
    p95: percentile(sorted, 95),
    p99: percentile(sorted, 99),
    max: costs.length === 0 ? null : sorted[sorted.length - 1],
    over,
    overShare: costs.length === 0 ? null : over / costs.length,
    overMs,
  };
}

/**
 * frames: [{ cost, label }]. Per label: frame count, frames over budget, total over-budget time (sum of cost - budget over the over-budget frames),
 * p95 and max cost. Sorted by over-budget time, largest first.
 */
export function rankStates(frames, budget = BUDGET_MS) {
  const byLabel = new Map();
  for (const { cost, label } of frames) {
    let entry = byLabel.get(label);
    if (!entry) byLabel.set(label, (entry = { label, costs: [], over: 0, overMs: 0 }));
    entry.costs.push(cost);
    if (cost > budget) {
      entry.over += 1;
      entry.overMs += cost - budget;
    }
  }
  return [...byLabel.values()]
    .map((e) => {
      const sorted = Float64Array.from(e.costs).sort();
      return { label: e.label, frames: e.costs.length, over: e.over, overMs: e.overMs, p95: percentile(sorted, 95), max: sorted[sorted.length - 1] };
    })
    .sort((a, b) => b.overMs - a.overMs || b.over - a.over || (a.label < b.label ? -1 : 1));
}

/** Medians across runs of the ranked tables: label -> median of frames / over / overMs / p95 / max (a run without the label counts as 0 frames, 0 over). */
export function medianRanking(rankings) {
  const labels = new Set(rankings.flatMap((r) => r.map((e) => e.label)));
  const rows = [...labels].map((label) => {
    const mine = rankings.map((r) => r.find((e) => e.label === label));
    const pick = (field) => median(mine.map((e) => (e ? e[field] : 0)));
    return { label, frames: pick("frames"), over: pick("over"), overMs: pick("overMs"), p95: median(mine.filter(Boolean).map((e) => e.p95)), max: median(mine.filter(Boolean).map((e) => e.max)) };
  });
  return rows.sort((a, b) => b.overMs - a.overMs || b.over - a.over || (a.label < b.label ? -1 : 1));
}

/** "move:19" -> "FLY (19)" with a name table (id -> name); other labels unchanged. */
export function prettyLabel(label, moveNames = {}) {
  const match = /^move:(\d+)$/.exec(label);
  if (!match) return label;
  const id = Number(match[1]);
  return `move ${moveNames[id] ?? "?"} (${id})`;
}

/** "1,2,5" -> [1, 2, 5]; rejects anything that is not a non-negative integer. */
export function parseSeeds(text) {
  const seeds = String(text).split(",").map((s) => s.trim()).filter((s) => s !== "").map(Number);
  if (seeds.length === 0 || seeds.some((n) => !Number.isInteger(n) || n < 0)) throw new Error(`bad --seeds ${JSON.stringify(text)}`);
  return seeds;
}

/** "on,off" -> ["on", "off"]. */
export function parseScenes(text) {
  const scenes = String(text).split(",").map((s) => s.trim()).filter((s) => s !== "");
  if (scenes.length === 0 || scenes.some((s) => s !== "on" && s !== "off")) throw new Error(`bad --scene ${JSON.stringify(text)}`);
  return scenes;
}

/** Run-length segments of a per-frame button list ({ frames, buttons }), merging neighbours with the same (order-insensitive) buttons. */
export function toSegments(perFrameButtons) {
  const out = [];
  for (const buttons of perFrameButtons) {
    const sorted = [...buttons].sort();
    const last = out[out.length - 1];
    if (last && last.buttons.join() === sorted.join()) last.frames += 1;
    else out.push({ frames: 1, buttons: sorted });
  }
  return out;
}

/** True when two RLE traces press the same buttons on every frame of the shorter one's length (the page's trace may run a few frames past the input). */
export function tracesAgree(input, played) {
  const norm = (trace) => {
    const flat = [];
    for (const seg of trace) {
      const key = [...seg.buttons].sort().join();
      for (let i = 0; i < seg.frames; i += 1) flat.push(key);
    }
    return flat;
  };
  const a = norm(input);
  const b = norm(played);
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i += 1) if (a[i] !== b[i]) return { ok: false, firstDifference: i, compared: n };
  return { ok: true, firstDifference: null, compared: n };
}
