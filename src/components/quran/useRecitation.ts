import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Verse } from "../../features/quran/types";
import { wordAt } from "../../features/quran/wordSync";

export type Cursor = { ayah: number; completed: number; active: boolean };

// Move only when an active word falls outside the area above the bottom navigation.
// In a very short viewport the script the learner put first has priority.
function revealWords(panel: HTMLElement) {
  const current = panel.querySelector('[aria-current="true"]');
  if (!current) return;
  const [primary, secondary] = Array.from(current.querySelectorAll('[data-phase="now"]'),
    (word) => word.getBoundingClientRect());
  const imitating = current.hasAttribute("data-imitating");
  if (!imitating && !primary?.height) return;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
  const top = 16;
  const controls = panel.parentElement?.querySelector(".verse-navigation")?.getBoundingClientRect();
  const bottom = Math.min(window.innerHeight - padding, controls && controls.top > top ? controls.top - 12 : Infinity);
  const verse = current.getBoundingClientRect();
  if (imitating && !verse.height) return;
  const fits = verse.height <= bottom - top;
  if (imitating && !fits) {
    window.scrollBy(0, Math.floor(verse.top - top));
    return;
  }
  const first = fits ? verse : primary;
  const last = fits ? verse : secondary && secondary.bottom - primary.top <= bottom - top ? secondary : primary;
  if (first.top < top) window.scrollBy(0, Math.floor(first.top - top));
  else if (last.bottom > bottom) window.scrollBy(0, Math.ceil(last.bottom - bottom));
}

export function useRecitation(
  media: RefObject<HTMLAudioElement | null> | undefined,
  verses: readonly Verse[],
  imitateAyah?: number,
) {
  const panel = useRef<HTMLDivElement>(null);
  const follow = useRef(false);
  const [cursor, setCursor] = useState<Cursor | null>(null);

  useLayoutEffect(() => {
    if ((cursor?.active || imitateAyah) && follow.current && panel.current) revealWords(panel.current);
  }, [cursor, imitateAyah]);

  useEffect(() => {
    const audio = media?.current;
    const element = panel.current;
    const first = verses[0]?.audio;
    const end = verses.at(-1)?.audio?.endMs;
    if (!audio || !element || !first || !end) return;

    let frame = 0;
    let last: Cursor | null = null;
    let started = !audio.paused || audio.currentTime * 1000 > first.startMs;
    function resetCursor() {
      if (!last) return;
      last = null;
      setCursor(null);
      element?.style.removeProperty("--wipe");
    }
    function clear() {
      cancelAnimationFrame(frame);
      started = false;
      resetCursor();
    }

    // Only the paint position changes each frame. React updates on word boundaries.
    const paint = () => {
      const ms = audio.currentTime * 1000;
      if (!started || audio.ended || ms >= end) {
        clear();
        return;
      }
      const verse = verses.find(({ audio: clip }) => clip && clip.startMs <= ms && ms < clip.endMs);
      const times = verse?.audio?.segments;
      if (!verse || !times?.length || ms < times[0].startMs || ms >= times[times.length - 1].endMs) {
        resetCursor();
        return;
      }
      const { completed, active, fill } = wordAt(times, ms);
      if (last?.ayah !== verse.ayahNumber || last.completed !== completed || last.active !== active) {
        last = { ayah: verse.ayahNumber, completed, active };
        setCursor(last);
      }
      element.style.setProperty("--wipe", (fill * 100).toFixed(2) + "%");
    };
    const tick = () => {
      paint();
      if (started && !audio.paused && !audio.seeking) frame = requestAnimationFrame(tick);
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      started = true;
      tick();
    };
    const play = () => {
      follow.current = true;
      resetCursor();
      resume();
    };
    const manualScroll = () => { follow.current = false; };
    const pause = () => {
      cancelAnimationFrame(frame);
      paint();
    };
    const seek = () => {
      if (!audio.paused) follow.current = true;
      if (started || !audio.paused || audio.currentTime * 1000 > first.startMs) resume();
    };

    window.addEventListener("touchmove", manualScroll, { passive: true });
    window.addEventListener("wheel", manualScroll, { passive: true });
    window.addEventListener("keydown", manualScroll);
    audio.addEventListener("playing", play);
    audio.addEventListener("seeked", seek);
    audio.addEventListener("timeupdate", paint);
    audio.addEventListener("pause", pause);
    audio.addEventListener("ended", clear);
    audio.addEventListener("error", clear);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("touchmove", manualScroll);
      window.removeEventListener("wheel", manualScroll);
      window.removeEventListener("keydown", manualScroll);
      audio.removeEventListener("playing", play);
      audio.removeEventListener("seeked", seek);
      audio.removeEventListener("timeupdate", paint);
      audio.removeEventListener("pause", pause);
      audio.removeEventListener("ended", clear);
      audio.removeEventListener("error", clear);
    };
  }, [media, verses]);

  return { panel, cursor: media ? cursor : null };
}
