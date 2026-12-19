import { indexAtTime } from "../../features/quran/groups";
import type { Verse, VerseAudio } from "../../features/quran/types";
import { claimAudio, watchSegment } from "../../lib/audio";

export type Practice = {
  perAyah: number;
  pause: number | "ayah" | "manual";
  rounds: number;
};

export const defaultPractice: Practice = { perAyah: 1, pause: 0, rounds: 1 };

type Step = { index: number; attempt: number; round: number };
type Phase = "ready" | "loading" | "playing" | "paused" | "waiting" | "held" | "finished" | "error";
export type Playback = Step & { phase: Phase; seconds: number; last: boolean };
export const initialPlayback: Playback = { index: 0, attempt: 1, round: 1, phase: "ready", seconds: 0, last: false };

function nextStep({ index, attempt, round }: Step, count: number, practice: Practice): Step | null {
  if (attempt < practice.perAyah) return { index, attempt: attempt + 1, round };
  if (index + 1 < count) return { index: index + 1, attempt: 1, round };
  if (round < practice.rounds) return { index: 0, attempt: 1, round: round + 1 };
  return null;
}

// One owner covers the sound and the following silence. Another cue, a new
// selection or leaving the lesson must also cancel any scheduled continuation.
export function createPlayback(audio: HTMLAudioElement, clip: Pick<VerseAudio, "startMs" | "endMs">,
  verses: readonly Verse[], notify: (state: Playback) => void) {
  let state = initialPlayback;
  let practice = defaultPractice;
  let release: (() => void) | undefined;
  let unwatch: (() => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let generation = 0;
  let pending: Step | null = null;
  let remainingMs = 0;
  let deadline = 0;

  function update(patch: Partial<Playback>) {
    state = { ...state, ...patch };
    notify(state);
  }

  function clearSchedule() {
    generation++;
    unwatch?.();
    unwatch = undefined;
    clearTimeout(timer);
    timer = undefined;
  }

  function stop(phase: Phase) {
    clearSchedule();
    release?.();
    release = undefined;
    update({ phase });
    audio.pause();
  }

  function pause() {
    if (state.phase === "waiting") {
      if (timer) remainingMs = Math.max(0, deadline - Date.now());
      stop("held");
    } else if (state.phase === "loading" || state.phase === "playing") {
      stop("paused");
    }
  }

  function advance() {
    if (pending) play(pending);
    else stop("finished");
  }

  function waitForChild() {
    release ??= claimAudio(pause);
    deadline = Date.now() + remainingMs;
    update({ phase: "waiting", last: !pending, seconds: Math.ceil(remainingMs / 1000) });
    if (practice.pause === "manual") return;
    function tick() {
      const ms = deadline - Date.now();
      if (ms <= 0) {
        advance();
        return;
      }
      const seconds = Math.ceil(ms / 1000);
      if (seconds !== state.seconds) update({ seconds });
      timer = setTimeout(tick, ms - (seconds - 1) * 1000);
    }
    tick();
  }

  function toggleTimer() {
    if (state.phase === "held") waitForChild();
    else if (state.phase === "waiting") pause();
  }

  function segmented() {
    return practice.perAyah > 1 || practice.pause !== 0;
  }

  function boundary() {
    clearSchedule();
    // Without per-ayah practice the original track plays uninterrupted.
    const last = Math.max(0, verses.length - 1);
    if (!segmented() && state.index !== last) update({ index: last });
    pending = nextStep(state, last + 1, practice);
    if (practice.pause !== 0) {
      const verse = verses[state.index]?.audio ?? clip;
      remainingMs = practice.pause === "ayah" ? verse.endMs - verse.startMs :
        practice.pause === "manual" ? 0 : practice.pause * 1000;
      audio.pause();
      waitForChild();
    } else {
      if (pending) audio.pause();
      advance();
    }
  }

  async function play(step: Step, resume = false) {
    clearSchedule();
    release ??= claimAudio(pause);
    const id = generation;
    const start = (verses[step.index]?.audio ?? clip).startMs / 1000;
    const endMs = segmented() ? (verses[step.index]?.audio ?? clip).endMs : clip.endMs;
    const retry = state.phase === "error";
    update({ ...step, phase: "loading", seconds: 0, last: false });
    try {
      if (audio.error) audio.load();
      if (!resume || retry || audio.currentTime < start || audio.currentTime * 1000 >= endMs) audio.currentTime = start;
      unwatch = watchSegment(audio, endMs, boundary);
      await audio.play();
      if (generation === id) update({ phase: "playing" });
    } catch {
      if (generation === id) stop("error");
    }
  }

  function toggle(options: Practice) {
    if (state.phase === "waiting" || state.phase === "held") {
      advance();
    } else if (state.phase === "playing" || state.phase === "loading") {
      pause();
    } else {
      practice = options;
      if (state.phase === "finished") play(initialPlayback);
      else play(state, true);
    }
  }

  function jump(index: number) {
    const target = verses[index]?.audio;
    if (!target) return;
    const playing = state.phase === "playing" || state.phase === "loading";
    stop("ready");
    update({ ...initialPlayback, index });
    audio.currentTime = target.startMs / 1000;
    if (playing) play(state, true);
  }

  function resetPractice() {
    if (state.phase === "ready" && state.attempt === 1 && state.round === 1 && audio.currentTime === clip.startMs / 1000) return;
    const index = state.phase === "finished" ? 0 : state.index;
    stop("ready");
    update({ ...initialPlayback, index });
    audio.currentTime = (verses[index]?.audio ?? clip).startMs / 1000;
  }

  function onTimeUpdate() {
    if (segmented() || !release) return;
    const index = indexAtTime(verses, audio.currentTime);
    if (state.index !== index) update({ index });
  }
  function onPause() {
    if (audio.paused && !audio.ended && state.phase === "playing") pause();
  }
  function onError() {
    stop("error");
  }

  audio.currentTime = clip.startMs / 1000;
  audio.addEventListener("timeupdate", onTimeUpdate);
  audio.addEventListener("pause", onPause);
  audio.addEventListener("error", onError);
  function dispose() {
    clearSchedule();
    release?.();
    audio.removeEventListener("timeupdate", onTimeUpdate);
    audio.removeEventListener("pause", onPause);
    audio.removeEventListener("error", onError);
    audio.pause();
  }

  return { toggle, pause, toggleTimer, jump, resetPractice, dispose };
}
