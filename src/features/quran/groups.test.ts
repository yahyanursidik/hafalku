import { getSurah, surahs } from "./fixtures";
import { fullSurah, groupSize, groupSizes, indexAtTime, readingFromParams, readingParams, verseGroup, verseRange } from "./groups";

describe("full surahs and inclusive ayah ranges", () => {
  it("uses the exact first and last timestamps for every possible range in Juz Amma", () => {
    for (const { verses } of surahs) {
      const full = fullSurah(verses);
      expect(full.items).toEqual(verses);
      expect(full.audio).toEqual({
        source: verses[0].audio!.source, startMs: 0, endMs: verses.at(-1)!.audio!.endMs,
      });
      for (let from = 1; from <= verses.length; from++) {
        for (let to = from; to <= verses.length; to++) {
          const choice = verseRange(verses, from, to)!;
          expect(choice.items).toHaveLength(to - from + 1);
          expect(choice.audio?.startMs).toBe(verses[from - 1].audio!.startMs);
          expect(choice.audio?.endMs).toBe(verses[to - 1].audio!.endMs);
        }
      }
    }
  });

  it("replaces only the previous lesson parameters and restores the correct mode", () => {
    const { verses } = getSurah(78)!;
    let query = new URLSearchParams("ayat=4&jumlah=3&bahasa=id");
    for (const group of [verseRange(verses, 3, 7)!, fullSurah(verses), verseGroup(verses, 4, 2)]) {
      query = readingParams(group, query);
      expect(query.get("bahasa")).toBe("id");
      expect(readingFromParams(verses, query)).toEqual(group);
    }
    expect(query.toString()).toBe("bahasa=id&ayat=5&jumlah=2");
  });

  it("rejects reversed, partial, fractional and out-of-bounds selections", () => {
    const { verses } = getSurah(112)!;
    for (const invalid of ["dari=2", "sampai=3", "dari=1&sampai=5", "dari=2&sampai=1",
      "dari=0&sampai=4", "dari=1.5&sampai=2", "dari=x&sampai=3"]) {
      expect(readingFromParams(verses, new URLSearchParams(invalid))).toBeNull();
    }
  });

  it("holds the ayah number over a pause and advances at the next ayah's start", () => {
    const { verses } = getSurah(112)!;
    expect(indexAtTime(verses, 6)).toBe(0);
    expect(indexAtTime(verses, 6.211)).toBe(1);
    expect(indexAtTime(verses, 25.234)).toBe(3);
  });
});

describe("verse groups", () => {
  it.each(groupSizes)("covers every surah exactly once in groups of %i, including the remainder", (size) => {
    for (const surah of surahs) {
      const seen = [];
      for (let index = 0; index < surah.verses.length; index += size) {
        const group = verseGroup(surah.verses, index, size);
        expect(group.start).toBe(index);
        expect(group.end).toBe(Math.min(index + size, surah.verses.length));
        expect(group.audio).toEqual({
          source: group.items[0].audio!.source,
          startMs: group.items[0].audio!.startMs,
          endMs: group.items.at(-1)!.audio!.endMs,
        });
        seen.push(...group.items);
      }
      expect(seen).toEqual(surah.verses);
    }
  });

  it("uses single verses for an old or invalid preference", () => {
    for (const value of [null, undefined, 0, 4, -1, 1.5, "2", NaN]) expect(groupSize(value)).toBe(1);
  });

  it("keeps the whole text and skips playback for missing or incompatible tracks", () => {
    const [first, second] = getSurah(112)!.verses;
    for (const audio of [undefined, { ...second.audio!, source: "other.mp3" }, { ...second.audio!, startMs: 1 }]) {
      const input = [first, { ...second, audio }];
      const group = verseGroup(input, 0, 2);
      expect(group.items).toEqual(input);
      expect(group.audio).toBeUndefined();
    }
  });
});
