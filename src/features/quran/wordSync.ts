import type { Verse, WordTime } from "./types";

function splitAt(text: string, offsets: readonly number[]) {
  return [0, ...offsets].map((start, index) => text.slice(start, offsets[index]));
}

export function arabicWords(text: string) {
  // Standalone waqf and sajdah signs stay in the text but never take a word slot.
  return Array.from(text.matchAll(/\S+/gu)).filter(([token]) => /[ء-غف-ي]/u.test(token));
}

export function wordTrack(verse: Verse) {
  const times = verse.audio?.segments;
  if (!times?.length) return null;

  const words = arabicWords(verse.arabic);
  if (words.length !== times.length) return null;
  const arabic = splitAt(verse.arabic, words.slice(1).map((word) => word.index));
  const { transliteration, latinOffsets } = verse;
  const latin = transliteration && latinOffsets && latinOffsets.length === times.length - 1 &&
    latinOffsets.every((end, i) => end > (latinOffsets[i - 1] ?? 0) && end < transliteration.length)
    ? splitAt(transliteration, latinOffsets) : null;
  return { times, arabic, latin };
}

export function wordAt(times: readonly WordTime[], ms: number) {
  const index = times.findIndex((word) => ms < word.endMs);
  if (index === -1) return { completed: times.length, active: false, fill: 0 };
  const { startMs, endMs } = times[index];
  if (ms < startMs) return { completed: index, active: false, fill: 0 };
  return { completed: index, active: true, fill: (ms - startMs) / (endMs - startMs) };
}
