import { useEffect, useRef, useState } from "react";
import type { VerseAudio } from "../features/quran/types";

let active: (() => void) | undefined;

export function claimAudio(stop: () => void) {
  active?.();
  active = stop;
  return () => {
    if (active === stop) active = undefined;
  };
}

// timeupdate alone can arrive late enough for the next ayah to be heard.
export function watchSegment(audio: HTMLAudioElement, endMs: number, onEnd: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function check() {
    clearTimeout(timer);
    const remaining = endMs - audio.currentTime * 1000;
    if (remaining <= 0 || audio.ended) onEnd();
    else if (!audio.paused) timer = setTimeout(check, Math.max(remaining, 16));
  }
  audio.addEventListener("playing", check);
  audio.addEventListener("timeupdate", check);
  audio.addEventListener("ended", check);
  return () => {
    clearTimeout(timer);
    audio.removeEventListener("playing", check);
    audio.removeEventListener("timeupdate", check);
    audio.removeEventListener("ended", check);
  };
}

export function useCue() {
  const stopCurrent = useRef<(() => void) | undefined>(undefined);
  const [playing, setPlaying] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => () => stopCurrent.current?.(), []);

  function stop() {
    stopCurrent.current?.();
    setError(false);
  }

  function play(clip: string | VerseAudio) {
    stop();
    const source = typeof clip === "string" ? "/audio/" + clip + ".mp3" : clip.source;
    const audio = new Audio(source);
    let unwatch: (() => void) | undefined;
    const finish = () => {
      if (stopCurrent.current !== finish) return;
      stopCurrent.current = undefined;
      release();
      unwatch?.();
      audio.pause();
      setPlaying("");
    };
    const fail = () => {
      if (stopCurrent.current !== finish) return;
      finish();
      setError(true);
    };
    const release = claimAudio(finish);
    stopCurrent.current = finish;
    setPlaying(source);
    audio.onerror = fail;
    if (typeof clip === "string") audio.onended = finish;
    else {
      audio.currentTime = clip.startMs / 1000;
      unwatch = watchSegment(audio, clip.endMs, finish);
    }
    void audio.play().catch(fail);
  }
  return { playing, error, play, stop };
}
