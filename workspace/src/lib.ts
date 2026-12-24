// @pokebench/factory: the browser entry (contract v2, src/factoryContract.ts).
// Mounts the game on a 240x160 canvas, runs the fixed-timestep frame loop,
// turns button presses into the recorded input trace, fast-forwards a resumed
// trace, and reports the challenge's events. The dev shell (src/main.ts) uses
// mountFactoryGameInternal for its test ABI; hosts use mountFactoryGame.
import { installedMonPicPixels, installMonPicPixels, monPicPixelsInstalled } from "./engine/monPicPixels.ts";
import { MonPicPending } from "./engine/monPicPending.ts";
import { neededMonPics } from "./engine/monPicNeeds.ts";
import { activeMonPicSpriteStore, createMonPicSpriteStore, sharedMonPicSpriteStore, type MonPicSpriteStore } from "./engine/monPicSpriteStore.ts";
import { AnimAssetPending, installAnimAssets, installedAnimAssets } from "./engine/animAssets.ts";
import { neededAnimAssets } from "./engine/animAssetNeeds.ts";
import { activeAnimAssetStore, createAnimAssetStore, sharedAnimAssetStore, type AnimAssetStore } from "./engine/animAssetStore.ts";
import { DeferredDataPending, installDeferredData, installedDeferredData } from "./engine/deferredData.ts";
import { activeDeferredDataStore, createDeferredDataStore, sharedDeferredDataStore, type DeferredDataStore } from "./engine/deferredDataStore.ts";
import { battleDataNeeded } from "./engine/battleDataNeeds.ts";
import { FULL_TURN_WARM_UP_STEPS } from "./engine/factoryBattleScriptFullTurnDecision.ts";
import { createBattleResolutionWarmUpSteps } from "./engine/battleResolutionWarmUp.ts";
import { planMoveRenderWarmUp } from "./engine/moveRenderWarmUp.ts";
import animAssetMoves from "./assets/gen/anim-asset-moves.json" with { type: "json" };
import { render, SCREEN_HEIGHT, SCREEN_WIDTH, upcomingBattleScene } from "./engine/core.ts";
import { BATTLE_SCENE_CHORDS } from "./engine/hostCommand.ts";
import type { FactoryAudioState, FactoryEvent, FactoryGame, FactoryGameOptions, TraceSegment } from "./factoryContract.ts";
import type { AudioPlayer, AudioStats } from "./audio/player.ts";
import { initialMusicEvents } from "./audio/initialMusic.ts";
import { MusicTracker } from "./audio/musicTracker.ts";
import { BattleSoundNeeds } from "./audio/battleSoundNeeds.ts";
import { collectSoundTick, type SoundEvent } from "./audio/soundEvents.ts";
import { ENGINE_BUILD, FactorySession } from "./factorySession.ts";
import { normalizeButtons, type GbaButton } from "./input.ts";
import type { SessionContainedError, SessionTrace } from "./sessionRecorder.ts";

export type {
  BattleScene,
  FactoryAudioState,
  FactoryEvent,
  FactoryFrontierRecord,
  FactoryLobbyMode,
  FactoryGame,
  FactoryGameOptions,
  GbaButton,
  TraceSegment,
} from "./factoryContract.ts";
export { connectGamepad } from "./gamepad.ts";
export type { GamepadLike, GamepadOptions, GamepadTarget } from "./gamepad.ts";
export { ENGINE_BUILD, SCREEN_HEIGHT, SCREEN_WIDTH };

// GBA video: 280896 cycles/frame at 2^24 Hz.
export const FRAME_HZ = 16_777_216 / 280_896;
const FRAME_MS = 1000 / FRAME_HZ;
/** Fast-forward work per animation frame while resuming, so the page stays responsive. */
const RESUME_BUDGET_MS = 12;
/** ffw1: the most game frames one display frame may tick (setSpeed). */
const MAX_SPEED = 8;
/** opt1: up to this speed the game is heard (the player's own 2x option); above it, it is silent (ffw1). */
const MAX_AUDIBLE_SPEED = 2;

export interface MountInternalOptions extends FactoryGameOptions {
  /** Replay `resume` inline inside the mount call instead of across animation frames. */
  resumeSync?: boolean;
  /** lbr-c: "hold" (default, the library behaviour) or "continue" (the dev shell's in-game new-challenge path). */
  challengeRequest?: "hold" | "continue";
  /** btn2: the save's button mode (`ButtonMode`). Absent = "normal". The package's `mountFactoryGame` never passes it (the website's game has L as a plain L); the dev shell's `?buttonMode=lEqualsA` does. */
  buttonMode?: "normal" | "lEqualsA";
  /** The dev shell's crash overlay: the error and the session it happened in. */
  onCrash?: (error: unknown, session: FactorySession) => void;
  /**
   * dl3: where the battle pictures come from. "files" (the default in a build): one small file per species, fetched when a screen needs
   * it, the loop holding until it arrived. "all": the whole sheets as one chunk, installed before the first frame and readable
   * synchronously (the dev shell's `?pokebench=1` bench ABI, which cannot wait). Only the app build and the dev server carry "all".
   */
  sprites?: "files" | "all";
}

// dl3: injected by the vite configs; absent when src/ runs straight from source (node tools: the provider is installed up front).
const SPRITE_FILES_BUILT = typeof __POKEBENCH_SPRITE_FILES__ === "boolean" && __POKEBENCH_SPRITE_FILES__;
const SPRITE_FULL_BUILT = typeof __POKEBENCH_SPRITE_FULL__ !== "boolean" || __POKEBENCH_SPRITE_FULL__;

function spriteBaseUrl(spriteBase: string | undefined): URL | undefined {
  return spriteBase === undefined ? undefined : new URL(spriteBase.endsWith("/") ? spriteBase : `${spriteBase}/`, document.baseURI);
}

// dl4: the move-animation assets come from `<spriteBase>/anim/<asset>.txt` (the same copied `sprites/` directory), next to the chunks by default.
async function openAnimAssetStore(spriteBase: string | undefined): Promise<AnimAssetStore> {
  const files = (await import("virtual:pokebench-anim-asset-files")).default;
  if (files === null) throw new Error("this build carries no animation asset files");
  const base = spriteBaseUrl(spriteBase);
  return sharedAnimAssetStore(base?.href ?? "", () =>
    createAnimAssetStore({
      names: Object.keys(files),
      load: async (name) => {
        const url = base === undefined ? files[name]! : new URL(`anim/${name}.txt`, base).href;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${response.status} for ${url}`);
        return response.text();
      },
    }),
  );
}

// ldt1: the JSON that only the battle side reads (tools/build/deferredData.ts) is one chunk, fetched right after `ready`. Absent (undefined) in a
// build without it: the dev server, vitest and the app build keep every JSON import plain.
async function openDeferredDataStore(): Promise<DeferredDataStore | undefined> {
  const loaders = (await import("virtual:pokebench-deferred-loaders")).default;
  if (loaders === null) return undefined;
  return sharedDeferredDataStore(() =>
    createDeferredDataStore({
      load: async () => {
        const entries = await Promise.all(Object.entries(loaders).map(async ([file, load]) => [file, (await load()).default] as const));
        return Object.fromEntries(entries);
      },
    }),
  );
}

async function openSpriteStore(spriteBase: string | undefined): Promise<MonPicSpriteStore> {
  const files = (await import("virtual:pokebench-mon-pic-files")).default;
  if (files === null) throw new Error("this build carries no battle picture files");
  const base = spriteBaseUrl(spriteBase);
  return sharedMonPicSpriteStore(base?.href ?? "", () =>
    createMonPicSpriteStore({
      species: Object.keys(files),
      load: async (species) => {
        const url = base === undefined ? files[species]! : new URL(`${species}.txt`, base).href;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${response.status} for ${url}`);
        return response.text();
      },
    }),
  );
}

export interface FactoryGameInternal extends FactoryGame {
  readonly session: FactorySession;
  /** Bench ABI: tick these runs synchronously; engine throws propagate to the caller unchanged. */
  advance(segments: ReadonlyArray<{ frames: number; buttons?: readonly string[] }>): void;
  /** Bench ABI: back to the challenge's first frame. */
  reset(): void;
  draw(): void;
  /** bnd257d: resolves once the sprite pixels are installed (already resolved when a provider was installed before the mount); rejects if the sprite chunk fails to load. */
  readonly pixelsReady: Promise<void>;
  /** Dev / test: the audio player's counters (null until the player chunk has loaded). */
  audioStats(): AudioStats | null;
  sessionTrace(error?: unknown): SessionTrace;
  containedErrors(): SessionContainedError[];
}

export function mountFactoryGame(options: FactoryGameOptions): FactoryGame {
  const game = mountFactoryGameInternal({ ...options, challengeRequest: "hold", sprites: undefined, buttonMode: undefined });
  return {
    get engine() {
      return game.engine;
    },
    get frame() {
      return game.frame;
    },
    press: (button) => game.press(button),
    release: (button) => game.release(button),
    trace: (fromSegment) => game.trace(fromSegment),
    setAudio: (enabled) => game.setAudio(enabled),
    getAudio: () => game.getAudio(),
    setSpeed: (speed) => game.setSpeed(speed),
    setBattleScene: (scene) => game.setBattleScene(scene),
    destroy: () => game.destroy(),
  };
}

export function mountFactoryGameInternal(options: MountInternalOptions): FactoryGameInternal {
  const { canvas } = options;
  canvas.width = SCREEN_WIDTH;
  canvas.height = SCREEN_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("mountFactoryGame: 2d canvas context unavailable");
  const imageData = ctx.createImageData(SCREEN_WIDTH, SCREEN_HEIGHT);
  const sessionOptions = {
    battleScene: options.battleScene,
    gameplaySeed: options.gameplaySeed,
    presentationSeed: options.presentationSeed,
    challengeRequest: options.challengeRequest,
    start: options.start,
    frontier: options.frontier,
    lobby: options.lobby,
    buttonMode: options.buttonMode,
  };
  let session = new FactorySession(sessionOptions);
  /** dend1: drafts already reported as `draft-end` (option `draftEvents`). */
  let draftsReported = 0;
  // bnd257d / dl3: the battle pictures are not in the first chunk. mountFactoryGame still returns synchronously; the first draw, the loop and
  // `ready` wait for the pictures the first screen shows, and press() is dropped until then. A provider installed before the mount (vitest
  // setup, render tools) keeps everything synchronous. With per-species files (the library default) the loop also HOLDS (no tick, no draw)
  // whenever a screen it is about to show names a picture that has not arrived; the trace and every tick are untouched (docs/dl3-per-species-pictures.md).
  const useFull = SPRITE_FULL_BUILT && (options.sprites ?? (SPRITE_FILES_BUILT ? "files" : "all")) === "all";
  let store: MonPicSpriteStore | undefined = activeMonPicSpriteStore(installedMonPicPixels());
  /** Species a render asked for that the state scan did not name; they stay in the hold's wanted set. */
  const extraWanted = new Set<string>();
  // dl4: the same for the move-animation asset files (Scene ON only; Scene OFF names none).
  let animStore: AnimAssetStore | undefined = activeAnimAssetStore(installedAnimAssets());
  const extraAnim = new Set<string>();
  // ldt1: the battle side's JSON. The draft runs without it; the first tick of anything past the draft waits for it (hold), the same way a tick waits for a picture.
  let deferred: DeferredDataStore | undefined = activeDeferredDataStore(installedDeferredData());
  function animWanted(): Set<string> {
    const wanted = neededAnimAssets(session.state, animAssetMoves, animStore!.has);
    for (const name of extraAnim) wanted.add(name);
    return wanted;
  }
  function picturesReady(): boolean {
    let ready = true;
    if (store !== undefined) {
      const wanted = neededMonPics(session.state, store.has);
      for (const species of extraWanted) wanted.add(species);
      if (store.pending(wanted).length > 0) ready = false;
    }
    if (animStore !== undefined && animStore.pending(animWanted()).length > 0) ready = false;
    if (deferred !== undefined && !deferred.loaded && battleDataNeeded(session.state)) {
      deferred.start();
      ready = false;
    }
    return ready;
  }
  const preparePixels = async (): Promise<void> => {
    if (store === undefined && !monPicPixelsInstalled()) {
      if (useFull) {
        // A call, not a bare side-effect import: `"sideEffects": false` lets the bundler drop the latter (bnd256c follow-up).
        await import("./engine/monPicPixelsInstall.ts").then((module) => module.installBundledMonPicPixels());
        return;
      }
      [store, animStore, deferred] = await Promise.all([openSpriteStore(options.spriteBase), openAnimAssetStore(options.spriteBase), openDeferredDataStore()]);
      installMonPicPixels(store.tables);
      installAnimAssets(animStore.source);
      if (deferred !== undefined) {
        installDeferredData(deferred.source);
        // ldt3: a resume (replayed without the per-tick hold) and a mount that starts on a battle-side screen ("after-save") cannot run before the data is in:
        // fetch it beside the pictures instead of after them.
        if ((options.resume?.length ?? 0) > 0 || battleDataNeeded(session.state)) deferred.start();
      }
    }
    if (store !== undefined) {
      const wanted = neededMonPics(session.state, store.has);
      await store.whenLoaded(wanted);
    }
    if (animStore !== undefined) await animStore.whenLoaded(animWanted());
  };
  let pixelsInstalled = monPicPixelsInstalled() && picturesReady();
  const pixelsReady: Promise<void> = pixelsInstalled ? Promise.resolve() : preparePixels();
  const held = new Set<GbaButton>();
  /** Presses released before the next frame sampled them still count for one frame. */
  const latched = new Set<GbaButton>();
  const now = (): number => performance.now();
  const mountedAt = now();
  /** Animation-frame clock of the previous loop call; set on the first call so the two clocks never mix. */
  let last: number | null = null;
  let accumulator = 0;
  let raf = 0;
  let destroyed = false;
  let crashed = false;
  let readySent = false;
  /** ffw1: game frames per display frame (setSpeed); above MAX_AUDIBLE_SPEED nothing reaches the audio player, the music tracker still follows. */
  let speed = 1;
  const audible = (): boolean => speed <= MAX_AUDIBLE_SPEED;
  /** opt1: the battle scene the host last asked for (setBattleScene); null = never asked, the challenge's own. */
  let wantedScene: "on" | "off" | null = null;
  // aud245: the player is a separate chunk (src/audio/player.ts), imported only when audio is asked for. Its sink is write-only:
  // events go in, nothing comes back, and a session ticks identically with or without it.
  const audioWanted = { enabled: options.audio?.enabled ?? false, volume: Math.max(0, Math.min(1, options.audio?.volume ?? 1)) };
  let audio: AudioPlayer | null = null;
  let audioLoading = false;
  let audioFailed = false;
  // ldt1: the player and its sound data load after `ready` (after the fast-forward on a resume), not before it; the sink collects events meanwhile.
  let audioStartPending = options.audio !== undefined;
  // The tracker keeps the music state of the live frame (live ticks and the resume fast-forward); a player that starts late, or after a
  // fast-forward, is brought to that state by `restore` instead of waiting for the next music event. It is always attached: write-only.
  const music = new MusicTracker(initialMusicEvents(options.start));
  const audioSink = {
    push(event: SoundEvent): void {
      music.push(event);
      if (audible()) audio?.push(event);
    },
  };
  session.attachSoundSink(audioSink);
  // fsn1: the coming battle's sounds (both parties' cries and move SEs, a called move's), read from the state after each tick and handed to
  // the player to fetch ahead of their first use. One way, like the sink: the player never answers.
  const battleSounds = new BattleSoundNeeds();
  function prefetchBattleSounds(): void {
    try {
      if (battleSounds.update(session.state) && audio) audio.prefetch(battleSounds.current!);
    } catch (error) {
      console.warn("pokebench audio: the battle sound prefetch failed; sounds load on first use", error);
    }
  }
  function loadAudio(): void {
    audioStartPending = false;
    if (audio || audioLoading || audioFailed || destroyed) return;
    audioLoading = true;
    void import("./audio/player.ts").then(
      ({ createAudioPlayer }) => {
        audioLoading = false;
        if (destroyed) return;
        audio = createAudioPlayer({ enabled: audioWanted.enabled, volume: audioWanted.volume, baseUrl: options.audio?.baseUrl });
        audio.setRate(audible() ? speed : 1);
        if (!resuming) audio.restore(audible() ? music.events() : [], session.frame);
        if (battleSounds.current) audio.prefetch(battleSounds.current);
      },
      (error: unknown) => {
        audioLoading = false;
        audioFailed = true;
        console.warn("pokebench audio: the player failed to load; the game continues muted", error);
      },
    );
  }

  let resuming: { segments: TraceSegment[]; segment: number; frame: number; held: ReadonlySet<GbaButton> } | null = null;

  const emit = (event: FactoryEvent): void => {
    if (!destroyed) options.onEvent?.(event);
  };

  /** Renders and presents the frame; false (nothing presented) when it read an animation asset that has not arrived, even if the renderer swallowed the throw. */
  function drawFrame(): boolean {
    animStore?.takeMissed(); // reads while pending outside a draw (a swallowed tick-side read) must not hold this frame
    deferred?.takeMissed();
    const pixels = render(session.state);
    if (deferred?.takeMissed()) return false;
    if (animStore !== undefined) {
      const missed = animStore.takeMissed();
      if (missed.length > 0) {
        for (const name of missed) extraAnim.add(name);
        animStore.pending(missed);
        return false;
      }
    }
    imageData.data.set(pixels);
    ctx!.putImageData(imageData, 0, 0);
    return true;
  }

  function draw(): void {
    drawFrame();
  }

  /** Draws the frame; false (nothing drawn, the canvas keeps the last frame) when it read a picture or an animation asset that has not arrived. */
  function drawOrHold(): boolean {
    try {
      return drawFrame();
    } catch (error) {
      if (error instanceof MonPicPending && store !== undefined) {
        extraWanted.add(error.species);
        store.pending([error.species]);
        return false;
      }
      if (error instanceof DeferredDataPending && deferred !== undefined) {
        deferred.start();
        return false;
      }
      if (error instanceof AnimAssetPending && animStore !== undefined) {
        for (const name of [error.asset, ...animStore.takeMissed()]) extraAnim.add(name);
        animStore.pending(extraAnim);
        return false;
      }
      throw error;
    }
  }

  function failPictures(error: unknown): void {
    crashed = true;
    console.error("pokebench: the sprite pixels failed to load; the game did not start", error);
    options.onError?.({ message: `sprite pixels failed to load: ${error instanceof Error ? error.message : String(error)}`, frame: session.frame });
  }

  /** The loop waits one animation frame without ticking or drawing; the clock restarts so the wait is never replayed as a burst of ticks. */
  function hold(time: number): void {
    last = time;
    accumulator = 0;
    raf = requestAnimationFrame(loop);
  }

  function sample(): ReadonlySet<GbaButton> {
    const sampled = new Set(held);
    for (const button of latched) sampled.add(button);
    latched.clear();
    return sampled;
  }

  function tickOnce(): void {
    // opt1: a changed battle scene goes into the trace as one frame of its own (hostCommand.ts); this frame's presses wait for the next.
    const command = wantedScene !== null && session.ended === null && wantedScene !== upcomingBattleScene(session.state) ? BATTLE_SCENE_CHORDS[wantedScene] : null;
    const events = session.tick(command ?? sample(), Math.round(now() - mountedAt));
    for (const event of events) emit(event);
    reportDraftEnd();
  }

  /** dend1: the host-only `draft-end` for each draft that handed off since the last report (one per draft; after a resume, one in all). */
  function reportDraftEnd(): void {
    if (!options.draftEvents || session.draftsDone === draftsReported) return;
    draftsReported = session.draftsDone;
    emit({ type: "draft-end", frame: session.frame });
  }

  function crash(error: unknown): void {
    crashed = true;
    console.error("POKEBENCH CRASH — replayable session trace:", JSON.stringify(session.toTrace(error)), error);
    options.onCrash?.(error, session);
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    options.onError?.({ message, frame: session.frame });
  }

  function beginResume(segments: TraceSegment[]): void {
    resuming = { segments: segments.map((segment) => ({ ...segment, buttons: [...segment.buttons] })), segment: 0, frame: 0, held: new Set() };
    nextResumeRun();
  }

  function nextResumeRun(): void {
    if (!resuming) return;
    const segment = resuming.segments[resuming.segment];
    resuming.held = segment ? new Set(normalizeButtons(segment.buttons)) : new Set();
    resuming.frame = 0;
  }

  /** Fast-forwards until the budget is spent; returns true once the whole trace has been replayed. */
  function resumeStep(budgetMs: number): boolean {
    if (!resuming) return true;
    const deadline = now() + budgetMs;
    while (resuming.segment < resuming.segments.length) {
      const segment = resuming.segments[resuming.segment]!;
      while (resuming.frame < segment.frames) {
        // The fast-forward is silent, but its sound events say what music is playing when it ends.
        const held = resuming.held;
        for (const event of collectSoundTick(session.frame + 1, () => session.replayStep(held)).events) music.push(event);
        resuming.frame += 1;
        if (now() >= deadline) return false;
      }
      resuming.segment += 1;
      nextResumeRun();
    }
    session.preloadTrace(resuming.segments);
    resuming = null;
    if (audioStartPending) loadAudio(); // a resumed mount starts its audio when the fast-forward ends (the BGM position is known by then)
    audio?.restore(audible() ? music.events() : [], session.frame);
    prefetchBattleSounds();
    return true;
  }

  /**
   * rsp7: once the battle data is in, build the pure caches the first battle decision would build (the program, the handler table), one step per task.
   * rsp9: then run one scratch battle (its own seed and parties, nothing shared with the session) to its first resolution so the first real turn finds
   * its code compiled; those steps stop for good once the session is past the draft.
   */
  function warmBattleResolution(): void {
    const scratch = createBattleResolutionWarmUpSteps(upcomingBattleScene(session.state));
    const steps = [...FULL_TURN_WARM_UP_STEPS, ...scratch];
    const run = (index: number): void => {
      const step = steps[index];
      if (step === undefined || destroyed) return;
      setTimeout(() => {
        if (destroyed || (index >= FULL_TURN_WARM_UP_STEPS.length && battleDataNeeded(session.state))) return;
        try {
          step();
        } catch {
          return; // the decision that needs it builds it itself
        }
        run(index + 1);
      }, 0);
    };
    run(0);
  }

  /**
   * rsp10: while the battle intro plays (parties known, no battle yet), render a few ages of each move the parties know into a scratch framebuffer, one move
   * per task, so the first real use finds its render code compiled. A move waits until its animation assets and the battle's pictures are loaded (this
   * never starts a fetch the loop would not); an error ends nothing but that job.
   */
  function warmMoveRender(): void {
    if (animStore === undefined) return; // Scene OFF plans no job (moveRenderWarmUp.ts); the scene can change (setBattleScene)
    const done = new Set<number>();
    const poll = (delay: number): void => {
      setTimeout(() => {
        if (destroyed) return;
        let next = 250;
        try {
          if (deferred !== undefined && !deferred.loaded) {
            poll(next);
            return;
          }
          const jobs = planMoveRenderWarmUp(session.state, animAssetMoves, animStore!.has, done);
          const picturesLoaded = store === undefined || store.pending(neededMonPics(session.state, store.has)).length === 0;
          const job = picturesLoaded ? jobs.find((candidate) => animStore!.pending(candidate.assets).length === 0) : undefined;
          if (job !== undefined) {
            next = 0;
            job.run();
          }
        } catch {
          // the move's first real use builds what it needs itself
        }
        poll(next);
      }, delay);
    };
    poll(250);
  }

  function loop(time: number): void {
    if (destroyed || crashed) return;
    const failure = store?.failure ?? animStore?.failure ?? deferred?.failure;
    if (failure) {
      failPictures(failure);
      return;
    }
    if (resuming && deferred !== undefined && !deferred.loaded) {
      // A resume replays ticks without the per-tick hold and may end anywhere: it needs the battle side's data before the first one.
      deferred.start();
      return hold(time);
    }
    if (resuming) {
      try {
        if (!resumeStep(RESUME_BUDGET_MS)) {
          raf = requestAnimationFrame(loop);
          return;
        }
      } catch (error) {
        crash(error);
        return;
      }
      last = time;
      accumulator = 0;
      if (!drawOrHold()) return hold(time);
    }
    if (!picturesReady()) return hold(time);
    if (!readySent) {
      readySent = true;
      emit({ type: "ready", frame: session.frame });
      // ldt1: prefetch the battle side's data and load the audio now; the draft is still ahead.
      deferred?.start();
      if (deferred !== undefined) deferred.whenLoaded().then(warmBattleResolution, () => undefined);
      warmMoveRender();
      if (audioStartPending) loadAudio();
      // rc1: a resume that ended inside a result hold reported nothing on the way (the fast-forward is silent): say it now.
      const screen = session.resultScreen();
      if (screen !== null) emit({ type: "result-screen", ...screen, frame: session.frame });
      // dend1: a resume that passed a draft says so once (the fast-forward reports no events).
      reportDraftEnd();
    }
    if (last === null) last = time;
    accumulator = Math.min(accumulator + (time - last) * speed, FRAME_MS * 8 * speed);
    last = time;
    while (accumulator >= FRAME_MS) {
      // Crash containment lives HERE, not in the session: the bench advance()
      // ABI must keep propagating engine throws to its caller unchanged.
      try {
        tickOnce();
      } catch (error) {
        crash(error);
        return;
      }
      prefetchBattleSounds();
      accumulator -= FRAME_MS;
      // A tick that put new species on screen (the round's parties, the swap candidates) starts their fetch here, before the next tick.
      if (!picturesReady()) return hold(time);
    }
    if (!drawOrHold()) return hold(time);
    raf = requestAnimationFrame(loop);
  }

  if (options.resume && options.resume.length > 0) {
    beginResume(options.resume);
    if (options.resumeSync) {
      try {
        while (!resumeStep(Number.POSITIVE_INFINITY)) {
          // resumeStep only returns false when the budget runs out.
        }
      } catch (error) {
        crash(error);
      }
    }
  }
  const startLoop = (): void => {
    drawOrHold();
    if (!crashed) raf = requestAnimationFrame(loop);
  };
  if (pixelsInstalled) startLoop();
  else {
    pixelsReady.then(
      () => {
        pixelsInstalled = true;
        if (!destroyed) startLoop();
      },
      (error: unknown) => {
        if (!destroyed) failPictures(error);
      },
    );
  }

  return {
    get engine() {
      return ENGINE_BUILD;
    },
    get frame() {
      return session.frame;
    },
    get session() {
      return session;
    },
    pixelsReady,
    press(button) {
      if (!pixelsInstalled) return;
      held.add(button);
      latched.add(button);
    },
    release(button) {
      held.delete(button);
    },
    trace(fromSegment = 0) {
      return session.trace(fromSegment);
    },
    setAudio(enabled) {
      audioWanted.enabled = enabled;
      if (audio) audio.setEnabled(enabled);
      else if (enabled) loadAudio();
    },
    getAudio(): FactoryAudioState {
      return {
        enabled: audioWanted.enabled,
        volume: audioWanted.volume,
        state: audio ? audio.state() : audioFailed ? "unsupported" : audioLoading || audioStartPending ? "loading" : "off",
      };
    },
    setSpeed(value) {
      const next = Number.isFinite(value) ? Math.max(1, Math.min(MAX_SPEED, Math.round(value))) : 1;
      if (next === speed) return;
      const wasAudible = audible();
      speed = next;
      audio?.setRate(audible() ? speed : 1);
      // Going fast silences what is playing; coming back brings the music to the live frame (as after a resume's fast-forward).
      if (audio && !resuming && wasAudible !== audible()) audio.restore(audible() ? music.events() : [], session.frame);
    },
    setBattleScene(scene) {
      if (scene === "on" || scene === "off") wantedScene = scene;
    },
    audioStats: () => audio?.stats() ?? null,
    advance(segments) {
      for (const segment of segments) {
        const buttons = new Set(normalizeButtons(segment.buttons ?? []));
        for (let index = 0; index < segment.frames; index += 1) {
          for (const event of session.tick(buttons)) emit(event);
        }
      }
      prefetchBattleSounds();
      drawOrHold();
    },
    reset() {
      session = new FactorySession(sessionOptions);
      session.attachSoundSink(audioSink);
      music.reset();
      battleSounds.reset();
      audio?.restore(music.events(), session.frame);
      held.clear();
      latched.clear();
      resuming = null;
      readySent = false;
      draftsReported = 0;
      drawOrHold();
    },
    draw,
    sessionTrace: (error) => session.toTrace(error),
    containedErrors: () => session.containedErrors.map((entry) => ({ ...entry })),
    destroy() {
      destroyed = true;
      session.attachSoundSink(null);
      audio?.destroy();
      cancelAnimationFrame(raf);
      held.clear();
      latched.clear();
    },
  };
}
