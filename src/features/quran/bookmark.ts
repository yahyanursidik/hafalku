import { getSurah } from "./fixtures";
import { fullSurah, groupSize, verseGroup, verseRange, type Reading } from "./groups";

const key = "hafalku.terakhir";

export function clearBookmark() {
  try {
    localStorage.removeItem(key);
  } catch {
    // Storage may be unavailable in private browsing.
  }
}

export function bookmark(surah: number, { start, end, mode }: Reading) {
  try {
    const values = mode === "range" ? [surah, start + 1, mode, end] : [surah, start + 1, mode];
    localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Private browsing can disable storage. The lesson still works.
  }
}

export function lastVerse() {
  try {
    const [number, ayah, mode, end] = JSON.parse(localStorage.getItem(key) ?? "[]");
    const surah = getSurah(number);
    if (!surah || !Number.isInteger(ayah) || !surah.verses[ayah - 1]) return null;
    const group = mode === "surah" ? fullSurah(surah.verses)
      : mode === "range" ? verseRange(surah.verses, ayah, end)
      : verseGroup(surah.verses, ayah - 1, groupSize(mode));
    return group ? { surah, group } : null;
  } catch {
    return null;
  }
}
