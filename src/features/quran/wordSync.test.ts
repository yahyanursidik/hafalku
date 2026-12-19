import { getSurah, surahs } from "./fixtures";
import { wordAt, wordTrack } from "./wordSync";

describe("QUL word alignment", () => {
  it("preserves every character and aligns both scripts to all 2,308 segments", () => {
    let count = 0;
    const verses = surahs.flatMap((surah) => surah.verses);
    expect(verses).toHaveLength(564);
    for (const verse of verses) {
      const track = wordTrack(verse)!;
      expect(track.arabic.join("")).toBe(verse.arabic);
      expect(track.latin?.join("")).toBe(verse.transliteration);
      expect(track.arabic.filter((part) => part.trim())).toHaveLength(track.times.length);
      expect(track.latin?.filter((part) => part.trim())).toHaveLength(track.times.length);
      let previousEnd = verse.audio!.startMs;
      for (const { startMs, endMs } of track.times) {
        expect(startMs).toBeGreaterThanOrEqual(previousEnd);
        expect(endMs).toBeGreaterThan(startMs);
        previousEnd = endMs;
      }
      expect(previousEnd).toBeLessThanOrEqual(verse.audio!.endMs);
      count += track.times.length;
    }
    expect(count).toBe(2308);
  });

  it("maps joined Latin words and separate particles to the qari's Arabic words", () => {
    const [first, second, third] = getSurah(112)!.verses;
    expect(wordTrack(first)?.latin).toEqual(["Qul ", "huwa", "llāhu ", "aḥad(un)."]);
    expect(wordTrack(second)?.latin).toEqual(["Allāhuṣ-", "ṣamad(u)."]);
    expect(wordTrack(third)?.latin?.[2]).toBe("wa lam ");
  });

  it("treats intervals as half-open and does not highlight the next word during a pause", () => {
    const times = getSurah(112)!.verses[0].audio!.segments!;
    expect(wordAt(times, 1413)).toEqual({ completed: 1, active: true, fill: 0 });
    expect(wordAt(times, 1763)).toEqual({ completed: 1, active: true, fill: 0.5 });
    expect(wordAt(times, 5673)).toEqual({ completed: 4, active: false, fill: 0 });
    const withPause = getSurah(78)!.verses[38].audio!.segments!;
    expect(wordAt(withPause, 345000)).toEqual({ completed: 0, active: false, fill: 0 });
    expect(wordAt(withPause, 351000)).toEqual({ completed: 3, active: false, fill: 0 });
  });

  it("leaves any text without a matching set of boundaries intact", () => {
    const verse = getSurah(112)!.verses[0];
    expect(wordTrack({ ...verse, audio: undefined })).toBeNull();
    expect(wordTrack({ ...verse, audio: { ...verse.audio!, segments: verse.audio!.segments!.slice(1) } })).toBeNull();
    expect(wordTrack({ ...verse, latinOffsets: [4, 4, 10] })?.latin).toBeNull();
    expect(wordTrack({ ...verse, latinOffsets: undefined })?.latin).toBeNull();
  });
});
