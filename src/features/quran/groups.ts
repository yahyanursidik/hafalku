import type { Verse, VerseAudio } from "./types";

export const groupSizes = [1, 2, 3] as const;
export type GroupSize = typeof groupSizes[number];
export type ReadingMode = GroupSize | "surah" | "range";

export function groupSize(value: unknown): GroupSize {
  return value === 2 || value === 3 ? value : 1;
}

// A shared surah MP3 preserves the qari's pauses between consecutive verses.
function groupAudio(verses: Verse[]): VerseAudio | undefined {
  const first = verses[0]?.audio;
  if (!first) return;
  let endMs = first.startMs;
  for (const verse of verses) {
    const clip = verse.audio;
    if (!clip || clip.source !== first.source || clip.startMs < endMs || clip.endMs <= clip.startMs) return;
    endMs = clip.endMs;
  }
  return { source: first.source, startMs: first.startMs, endMs };
}

// Slice indices are zero-based. The exclusive end is also the last ayah number.
function selection(verses: Verse[], start: number, end: number, mode: ReadingMode) {
  const items = verses.slice(start, end);
  const range = items.length > 1 ? `${start + 1}–${end}` : String(start + 1);
  return { mode, start, end, range, items, audio: groupAudio(items) };
}

export type Reading = ReturnType<typeof selection>;

// Hold the preceding ayah in the navigation during the qari's pause.
export function indexAtTime(verses: readonly Verse[], seconds: number) {
  const ms = Math.round(seconds * 1000);
  for (let index = verses.length - 1; index > 0; index--) {
    const clip = verses[index].audio;
    if (clip && ms >= clip.startMs) return index;
  }
  return 0;
}

export function verseGroup(verses: Verse[], index: number, size: GroupSize) {
  const start = index - index % size;
  return selection(verses, start, Math.min(start + size, verses.length), size);
}

export function fullSurah(verses: Verse[]) {
  return selection(verses, 0, verses.length, "surah");
}

export function verseRange(verses: Verse[], from: number, to: number) {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || from > to || to > verses.length) return null;
  return selection(verses, from - 1, to, "range");
}

export function readingFromParams(verses: Verse[], params: URLSearchParams) {
  if (params.get("mode") === "surah") return fullSurah(verses);
  if (params.has("dari") || params.has("sampai")) {
    return verseRange(verses, Number(params.get("dari")), Number(params.get("sampai")));
  }
  const ayah = Number(params.get("ayat"));
  return verseGroup(verses, Number.isInteger(ayah) && verses[ayah - 1] ? ayah - 1 : 0, groupSize(Number(params.get("jumlah"))));
}

export function readingParams({ mode, start, end }: Reading, current?: URLSearchParams) {
  const params = new URLSearchParams(current);
  for (const name of ["mode", "ayat", "jumlah", "dari", "sampai"]) params.delete(name);
  if (mode === "surah") params.set("mode", "surah");
  else if (mode === "range") {
    params.set("dari", String(start + 1));
    params.set("sampai", String(end));
  } else {
    if (start) params.set("ayat", String(start + 1));
    if (mode > 1) params.set("jumlah", String(mode));
  }
  return params;
}
