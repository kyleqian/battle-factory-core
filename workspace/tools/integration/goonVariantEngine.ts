// rpa9: the engine side of the GO ON variant compare (actionReplay.ts). A FactorySession (the site's engine, the reference game of gapEngine.ts) is played to the end of a battle; at the GO ON menu the
// variant's plan (the same as tools/audio/romGoonVariant.py) goes in press by press at the first tick the screen takes input (after a released tick), and each press is logged as the ROM driver's rows.
// Usage: goonVariantEngine.ts --variant V [--after N] [--seed S] [--scene on|off]
import "../../src/engine/monPicPixelsInstall.ts";
import { FactorySession } from "../../src/factorySession.ts";
import type { GbaButton } from "../../src/input.ts";
import { advancePostwin, postwinContinuationInputReady, postwinQuestionInputReadyAge, postwinRecordedInputReady, type PostwinState } from "../../src/engine/postwin.ts";
import { sessionAtAnchor } from "./gapEngine.ts";
import { lcgDistance } from "./gapReplay.ts";
import { GOON_ITEM_INDEX, GOON_PLANS, gotoKeys, planApplies, type GoonStage, type GoonVariant, type GoonVariantRecord, type PlanStep, type PressRecord } from "./actionReplay.ts";

const CAP = 4000;
const IGNORED_WAIT = 2;

/** The GO ON screen the engine shows on the next tick (the reducers read `advancePostwin(postwin)`): its stage, whether it takes input, the cursor. */
export function observeGoon(p: PostwinState | null): { stage: GoonStage | null; ready: boolean; cursor: number } {
  if (p === null) return { stage: null, ready: false, cursor: 0 };
  const next = advancePostwin(p);
  if (next.question !== null && next.questionDismissElapsed === null && next.questionYesElapsed === null) {
    return { stage: "question", ready: next.elapsed >= postwinQuestionInputReadyAge(next), cursor: next.questionCursorPos };
  }
  if (next.question !== null && next.questionYesElapsed !== null && next.recordedMessageDismissElapsed === null && next.question.kind === "record") {
    return { stage: "message", ready: postwinRecordedInputReady(next), cursor: 0 };
  }
  if (p.question === null && next.question === null && next.dialoguePage === 0 && next.continuationConfirmElapsed === null && next.continuationCursorPos !== null) {
    return { stage: "menu", ready: postwinContinuationInputReady(next), cursor: next.continuationCursorPos };
  }
  return { stage: null, ready: false, cursor: next.continuationCursorPos ?? 0 };
}

/** Plays `variant` from a session standing anywhere before its GO ON menu. The session is consumed. */
export function measureEngineGoonVariant(session: FactorySession, variant: GoonVariant): GoonVariantRecord {
  const queue: PlanStep[] = GOON_PLANS[variant].map((s) => ({ ...s }));
  const presses: PressRecord[] = [];
  const out: GoonVariantRecord = { variant, applies: true, done: false, recordDisabled: null, presses };
  let origin: number | null = null;
  let waiting: { frame: number; stage: GoonStage; key: string; cursor: number; sig: string; rng: number; seen: number; taken?: boolean } | null = null;
  const close = (w: NonNullable<typeof waiting>, readyFrame: number | null, rng: number) => {
    const taken = w.taken === true;
    presses.push({ stage: w.stage, key: w.key, frame: w.frame - origin!, cursorBefore: w.cursor, taken, toNextInput: readyFrame !== null && taken ? readyFrame - w.frame : null,
      draws: readyFrame !== null && taken ? lcgDistance(w.rng, rng, 4000) : null });
  };
  for (let t = 0; t < 12_000; t += 1) {
    const st = session.state;
    const { stage, ready, cursor } = observeGoon(st.postwin);
    const sig = `${stage}:${cursor}`;
    const rng = st.rngValue >>> 0;
    let press: string | null = null;
    if (origin === null) {
      if (stage === "menu" && ready) {
        origin = t;
        out.recordDisabled = st.postwin!.disableRecordBattle === true;
        if (!planApplies(variant, out.recordDisabled)) {
          out.applies = false;
          out.done = true;
          return out;
        }
      }
    }
    if (origin === null && stage === null && t % 4 === 0) press = "A"; // the ROM driver's A pulse (every fourth frame) through the heal message and the call scenes before the menu
    if (origin !== null) {
      if (t - origin > CAP) {
        out.stopped = `no end in ${CAP} ticks (plan left ${JSON.stringify(queue.slice(0, 2))})`;
        break;
      }
      let hold = false;
      if (waiting !== null) {
        const changed = sig !== waiting.sig;
        waiting.seen += 1;
        waiting.taken = changed;
        if ((!changed && waiting.seen < IGNORED_WAIT) || t - waiting.frame < 2) hold = true;
      }
      if (!hold) {
        if (queue.length === 0) {
          if (waiting !== null && waiting.sig !== sig && stage !== "menu") {
            out.done = true;
            close(waiting, null, rng);
            waiting = null;
            break;
          }
        } else {
          let next: { stage: GoonStage; key: string } | null = null;
          while (queue.length > 0 && next === null) {
            const head = queue[0]!;
            if (head.op === "key") {
              next = { stage: head.stage, key: head.key };
              break;
            }
            const target = head.op === "continue" ? 0 : GOON_ITEM_INDEX[head.item] - (out.recordDisabled ? 1 : 0);
            const keys = gotoKeys(cursor, target);
            if (keys.length > 0) next = { stage: "menu", key: keys[0]! };
            else if (head.op === "continue") queue[0] = { op: "key", stage: "menu", key: "A" };
            else queue.shift();
          }
          if (next !== null && stage === next.stage && ready) {
            if (waiting !== null) {
              close(waiting, t, rng);
              waiting = null;
            }
            if (queue[0]!.op === "key") queue.shift();
            press = next.key;
            waiting = { frame: t, stage: next.stage, key: next.key, cursor, sig, rng, seen: 0 };
          } else if (next !== null && waiting !== null && waiting.taken === true && waiting.stage === "menu" && waiting.key === "A" && stage === null && next.stage !== "menu"
            && st.postwin!.dialoguePage >= 1) {
            out.stopped = `the engine left the GO ON menu after A (${next.stage} expected)`;
            break;
          } else if (next !== null && waiting !== null && waiting.key === "A" && waiting.stage === "menu" && (waiting.taken === false) && waiting.seen >= IGNORED_WAIT + 1 && next.stage !== "menu") {
            out.stopped = `the engine takes no ${next.stage} screen after A on the menu (A at cursor ${waiting.cursor} does nothing)`;
            break;
          }
        }
      }
    }
    session.tick(new Set<GbaButton>(press === null ? [] : [press as GbaButton]));
  }
  return out;
}

/** The reference game's GO ON after battle `after` of its round (tries a few seeds until one wins that far). */
export function engineGoonVariant(variant: GoonVariant, after: number, scene: "on" | "off", seeds: readonly number[] = [28, 29, 30, 31, 32, 33]): GoonVariantRecord & { refSeed: number } {
  let last: unknown = null;
  for (const seed of seeds) {
    try {
      return { ...measureEngineGoonVariant(sessionAtAnchor(seed, scene, after), variant), refSeed: seed };
    } catch (e) {
      last = e;
    }
  }
  throw new Error(`no reference game reaches the GO ON menu after battle ${after}: ${String(last)}`);
}

function main() {
  const rest = process.argv.slice(2);
  const opt = (name: string, d?: string) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : d);
  const rec = engineGoonVariant(opt("--variant", "b") as GoonVariant, Number(opt("--after", "0")), opt("--scene", "off") as "on" | "off", opt("--seed") ? [Number(opt("--seed"))] : undefined);
  console.log(JSON.stringify(rec));
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()!)) main();
