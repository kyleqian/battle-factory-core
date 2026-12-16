// tlp9: node module hook for tools/perf/decisionBench.mjs. `src/engine/battleDecisionBoundary.ts` is replaced by a wrapper that re-exports the real module
// (loaded as `?real`) and records the arguments of every `submitBattleDecision` call into `globalThis.__DECISION_REC__` (an array, or null = off).
// The file on disk is not touched; the real function runs unchanged on the same arguments.
export async function load(url, context, nextLoad) {
  if (!url.startsWith("file://") || !/\/src\/engine\/battleDecisionBoundary\.ts$/.test(url)) return nextLoad(url, context);
  const real = JSON.stringify(`${url}?real`);
  const source = `import * as real from ${real};
export * from ${real};
export function submitBattleDecision(state, submission, reducer) {
  globalThis.__DECISION_REC__?.push([state, submission, reducer]);
  return real.submitBattleDecision(state, submission, reducer);
}
`;
  return { format: "module", source, shortCircuit: true };
}
