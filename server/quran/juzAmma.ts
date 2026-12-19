import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import source from "../../datasets/quran/juz-amma-v1.0.0.source.json" with { type: "json" };
import recordings from "../../reports/audio/mahmoud-khalil-al-hosary.qul-tarteel.juz-amma.json" with { type: "json" };
import timings from "../../src/features/quran/fixtures/juz-amma.audio-timings.json" with { type: "json" };
import text from "../../src/features/quran/fixtures/juz-amma.equran.json" with { type: "json" };
import { hashContent, type QuranDataset } from "./dataset.js";

export function juzAmmaSource() {
  const intervals = timings.entries.map(({ verseKey, source, startMs, endMs, segments }) =>
    [verseKey, source, startMs, endMs, segments]);
  if (text.fixtureVersion !== source.sourceVersion || text.contentSha256 !== source.textHash ||
      hashContent(JSON.stringify({ surahs: text.surahs })) !== source.textHash ||
      timings.status !== "VERIFIED" || timings.contentHashSha256 !== source.timingHash ||
      hashContent(JSON.stringify(intervals)) !== source.timingHash) {
    throw new Error("Juz Amma source version or checksum mismatch");
  }

  const surahs: QuranDataset["surahs"] = [];
  const verses: QuranDataset["verses"] = [];
  const words: QuranDataset["words"] = [];
  const audio: QuranDataset["audio"] = [];
  const translations: QuranDataset["translations"] = {
    language: "id", title: "Terjemahan Al-Qur’an Bahasa Indonesia",
    source: "EQuran.id / Kementerian Agama Republik Indonesia", edition: source.sourceVersion, verses: [],
  };
  const transliterations: QuranDataset["transliterations"] = {
    language: "id", source: text.source.name, version: source.sourceVersion, status: "REVIEW_REQUIRED", verses: [],
  };
  const { name, source: provider, licenseNote } = recordings.reciter;
  const reciter = { name, source: provider, licenseNote };

  for (const surah of text.surahs) {
    const chapter = source.chapters.find((row) => row.number === surah.number);
    const recording = recordings.files.find((row) => row.surahNumber === surah.number);
    if (!chapter || (chapter.revelationType !== "MAKKI" && chapter.revelationType !== "MADANI") ||
        recording?.status !== "uploaded" || !/^[a-f0-9]{64}$/.test(recording.checksumSha256)) {
      throw new Error(`Missing Juz Amma metadata or recording for surah ${surah.number}`);
    }
    surahs.push({
      surahNumber: surah.number, nameAr: surah.nameArabic, nameId: surah.name,
      ayahCount: surah.verses.length, revelationType: chapter.revelationType,
    });
    for (const verse of surah.verses) {
      const verseKey = `${surah.number}:${verse.ayahNumber}`;
      const timing = timings.entries[audio.length];
      // Keep standalone waqf marks in the full verse, outside the timed word positions.
      const tokens = [...verse.arabic.matchAll(/\S+/gu)].filter(([token]) => /[ء-غف-ي]/u.test(token));
      if (timing?.verseKey !== verseKey || timing.source !== recording.publicUrl ||
          timing.segments.length !== tokens.length || timing.segments.some(([position, start], index) =>
            index + 1 !== position || start >= chapter.durationMs)) {
        throw new Error(`Audio alignment mismatch at ${verseKey}`);
      }
      verses.push({ verseKey, surahNumber: surah.number, ayahNumber: verse.ayahNumber, textUthmani: verse.arabic });
      tokens.forEach(([textArabic], index) => words.push({ verseKey, position: index + 1, textArabic }));
      translations.verses.push({ verseKey, text: verse.translation });
      transliterations.verses.push({ verseKey, text: verse.transliteration });
      audio.push({
        verseKey, reciter, assetUrl: recording.publicUrl, checksum: recording.checksumSha256,
        durationMs: chapter.durationMs, startMs: timing.startMs, endMs: Math.min(timing.endMs, chapter.durationMs),
      });
    }
  }
  return {
    metadata: { version: source.version, scope: "JUZ_AMMA" as const, sourceName: text.source.name, sourceVersion: source.sourceVersion },
    surahs, verses, words, translations, transliterations, audio,
  };
}

export async function writeJuzAmmaDataset(directory: string) {
  const data = juzAmmaSource();
  const files = {
    "metadata.json": data.metadata, "surahs.json": data.surahs, "verses.json": data.verses, "words.json": data.words,
    "translations-id.json": data.translations, "transliterations-id.json": data.transliterations, "audio.json": data.audio,
  };
  await mkdir(directory);
  const checksums = [];
  for (const [name, value] of Object.entries(files)) {
    const content = JSON.stringify(value, null, 2) + "\n";
    await writeFile(join(directory, name), content, { flag: "wx" });
    checksums.push(`${hashContent(content)}  ${name}`);
  }
  await writeFile(join(directory, "SHA256SUMS"), checksums.join("\n") + "\n", { flag: "wx" });
}
