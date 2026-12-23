// sndw1: browsers start an AudioContext only inside a user gesture, and the player's prefetch (the start-up set and the fsn1 battle request)
// used to wait for it, so after every page load the first sounds were first-use loads: late, or joined part-way (Kyle, iPhone, 12-23).
// Pinned here: with sound on and the context not live yet, the player downloads those files (no decode); the first gesture decodes them
// from memory with no second download; sound off downloads nothing; a live context keeps the old path. Also: the rental draft names its six
// species' cries (their SUMMARY plays them on every open and mon change), so scrolling the rentals no longer waits on six cry downloads.
import { describe, expect, it } from "vitest";
import { createAudioPlayer, type AudioContextLike, type BufferSourceLike } from "../src/audio/player.ts";
import { BattleSoundNeeds } from "../src/audio/battleSoundNeeds.ts";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick, type EngineState } from "../src/engine/core.ts";
import { summaryCrySpecies } from "../src/engine/screenSounds.ts";

class FakeParam {
  value = 1;
  setValueAtTime(): void {}
  linearRampToValueAtTime(): void {}
  cancelScheduledValues(): void {}
}
class FakeNode {
  connect(): void {}
  disconnect(): void {}
}
class FakeGain extends FakeNode {
  readonly gain = new FakeParam();
}
class FakeSource extends FakeNode implements BufferSourceLike {
  buffer: { duration: number } | null = null;
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  start(): void {}
  stop(): void {}
}
/** A context that stays suspended until `unlocked` (a browser outside a user gesture). */
class LockedContext implements AudioContextLike {
  currentTime = 100;
  state = "suspended";
  unlocked = false;
  decodes = 0;
  readonly destination = {};
  async resume(): Promise<void> {
    if (!this.unlocked) throw new Error("not allowed before a gesture");
    this.state = "running";
  }
  createGain(): FakeGain {
    return new FakeGain();
  }
  createBufferSource(): FakeSource {
    return new FakeSource();
  }
  createChannelMerger(): FakeNode {
    return new FakeNode();
  }
  async decodeAudioData(): Promise<{ duration: number }> {
    this.decodes += 1;
    return { duration: 1000 };
  }
}

function setup(enabled: boolean, state: "suspended" | "running" = "suspended") {
  const ctx = new LockedContext();
  ctx.state = state;
  ctx.unlocked = state === "running";
  const fetched: string[] = [];
  const listeners = new Map<string, () => void>();
  const target = {
    addEventListener: (type: string, run: () => void) => void listeners.set(type, run),
    removeEventListener: (type: string) => void listeners.delete(type),
  } as unknown as Pick<EventTarget, "addEventListener" | "removeEventListener">;
  const player = createAudioPlayer({
    enabled,
    gestureTarget: target,
    setTimer: () => 0,
    clearTimer: () => undefined,
    clock: () => 100,
    createContext: () => ctx,
    fetchBytes: async (url) => {
      fetched.push(url.split("/").pop()!);
      return new ArrayBuffer(8);
    },
    canPlayOgg: () => true,
  });
  const tap = (): void => {
    ctx.unlocked = true;
    listeners.get("pointerdown")?.();
  };
  return { ctx, fetched, player, tap };
}
const flush = async (rounds = 40): Promise<void> => {
  for (let i = 0; i < rounds; i += 1) await new Promise<void>((resolve) => setTimeout(resolve, 0));
};
const REQUEST = { scene: "on" as const, bgm: 476, calledMoves: [], mons: [{ side: 0 as const, species: 159, ability: 0, moves: [44] }, { side: 1 as const, species: 8, ability: 0, moves: [44] }] };

describe("sndw1: sounds download before the first tap", () => {
  it("sound on, no gesture yet: the start-up set and the battle request download, nothing decodes", async () => {
    const h = setup(true);
    await flush();
    expect(h.player.state()).toBe("suspended");
    expect(h.fetched).toContain("se-005-nopan.ogg");
    expect(h.fetched).toContain("bgm-469.ogg");
    const startup = h.fetched.length;
    h.player.prefetch(REQUEST);
    await flush();
    const battle = h.fetched.slice(startup);
    expect(battle.slice(0, 3)).toEqual(["bgm-476.ogg", "cry-159.ogg", "cry-008.ogg"]);
    expect(battle).toContain("se-161-panp63.ogg");
    expect(new Set(h.fetched).size).toBe(h.fetched.length);
    expect(h.ctx.decodes).toBe(0);
    expect(h.player.stats().warmed).toBe(h.fetched.length);
  });

  it("the first tap decodes every downloaded file from memory, with no second download", async () => {
    const h = setup(true);
    h.player.prefetch(REQUEST);
    await flush();
    const before = [...h.fetched];
    h.tap();
    await flush();
    expect(h.player.state()).toBe("running");
    expect(h.fetched).toEqual(before);
    expect(h.ctx.decodes).toBe(before.length);
    expect(h.player.stats().warmHits).toBe(before.length);
    expect(h.player.stats().fetches).toBe(before.length);
  });

  it("a request that arrives while files are still downloading shares those downloads", async () => {
    const h = setup(true);
    h.player.prefetch(REQUEST);
    h.tap();
    await flush();
    expect(new Set(h.fetched).size).toBe(h.fetched.length);
    expect(h.ctx.decodes).toBe(h.fetched.length);
  });

  it("sound off downloads nothing until it is switched on", async () => {
    const h = setup(false);
    h.player.prefetch(REQUEST);
    await flush();
    expect(h.fetched).toEqual([]);
    h.player.setEnabled(true);
    await flush();
    expect(h.fetched).toContain("bgm-476.ogg");
    expect(h.ctx.decodes).toBe(0);
  });

  it("a live context keeps the old path: fetch and decode together, nothing counted as warmed", async () => {
    const h = setup(true, "running");
    h.player.prefetch(REQUEST);
    await flush();
    expect(h.fetched.length).toBeGreaterThan(10);
    expect(h.ctx.decodes).toBe(h.fetched.length);
    expect(h.player.stats().warmed).toBe(0);
    expect(h.player.stats().warmHits).toBe(0);
  });
});

describe("sndw1: the rental draft's cries are preloaded", () => {
  const atDraft = (): EngineState => {
    let st = createInitialState();
    for (let i = 0; i < 300 && (st.draftScreen?.rentals?.length ?? 0) < 6; i += 1) st = tick(st, new Set());
    return st;
  };

  it("the sound needs name the six rentals' cry ids once the draft deals them", () => {
    const st = atDraft();
    const needs = new BattleSoundNeeds();
    expect(needs.update(st)).toBe(true);
    const ids = st.draftScreen.rentals.map((mon) => summaryCrySpecies(mon.species));
    expect(ids.every((id) => typeof id === "number")).toBe(true);
    expect(needs.current?.cries).toEqual([...new Set(ids)]);
    expect(needs.current?.mons).toEqual([]);
    // Nothing new on the next tick.
    expect(needs.update(tick(st, new Set()))).toBe(false);
  });

  it("the player downloads those cries before the first tap", async () => {
    const st = atDraft();
    const needs = new BattleSoundNeeds();
    needs.update(st);
    const h = setup(true);
    h.player.prefetch(needs.current!);
    await flush();
    for (const id of needs.current!.cries!) expect(h.fetched).toContain(`cry-${String(id).padStart(3, "0")}.ogg`);
    expect(h.ctx.decodes).toBe(0);
  });
});
