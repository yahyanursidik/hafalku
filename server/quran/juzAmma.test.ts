import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import release from "../../datasets/quran/juz-amma-v1.0.0.source.json" with { type: "json" };
import timings from "../../src/features/quran/fixtures/juz-amma.audio-timings.json" with { type: "json" };
import fixture from "../../src/features/quran/fixtures/juz-amma.equran.json" with { type: "json" };
import { loadQuranDataset, updateDatasetChecksum } from "./dataset.js";
import { importQuranDataset } from "./importer.js";
import { writeJuzAmmaDataset } from "./juzAmma.js";
import { validateQuranDataset } from "./validate.js";

const temp: string[] = [];
afterEach(async () => {
  await Promise.all(temp.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function prepare() {
  const parent = await mkdtemp(join(tmpdir(), "juz-amma-"));
  temp.push(parent);
  const directory = join(parent, release.version);
  await writeJuzAmmaDataset(directory);
  return loadQuranDataset(directory);
}

describe("Juz Amma release", () => {
  it("reproduces the pinned edition without rewriting the original Arabic, Latin or Indonesian", async () => {
    const dataset = await prepare();
    const original = fixture.surahs.flatMap((s) => s.verses);
    expect(validateQuranDataset(dataset)).toMatchObject({ valid: true, issues: [], contentHash: release.contentHash });
    expect(dataset.surahs.map((s) => s.surahNumber)).toEqual(Array.from({ length: 37 }, (_, i) => i + 78));
    expect(dataset.verses).toHaveLength(564);
    expect(dataset.verses.map((v) => v.textUthmani)).toEqual(original.map((v) => v.arabic));
    expect(dataset.transliterations.verses.map((v) => v.text)).toEqual(original.map((v) => v.transliteration));
    expect(dataset.translations.verses.map((v) => v.text)).toEqual(original.map((v) => v.translation));
    expect(dataset.transliterations.status).toBe("REVIEW_REQUIRED");
    await expect(writeJuzAmmaDataset(dataset.directory)).rejects.toMatchObject({ code: "EEXIST" });
  });

  it("maps every timed word and caps only the final verse at the end of each recording", async () => {
    const dataset = await prepare();
    expect(dataset.words).toHaveLength(2308);
    expect(dataset.words.map((w) => [w.verseKey, w.position])).toEqual(
      timings.entries.flatMap((t) => t.segments.map(([position]) => [t.verseKey, position])),
    );
    expect(dataset.audio).toHaveLength(564);
    expect(new Set(dataset.audio.map((a) => a.checksum)).size).toBe(37);
    expect(dataset.audio.map((a) => [a.verseKey, a.assetUrl, a.startMs])).toEqual(
      timings.entries.map((t) => [t.verseKey, t.source, t.startMs]),
    );
    const adjusted = dataset.audio.filter((a, i) => a.endMs !== timings.entries[i].endMs);
    expect(adjusted.map((a) => a.verseKey)).toEqual(dataset.surahs.map((s) => s.surahNumber + ":" + s.ayahCount));
    expect(adjusted.every((a) => a.endMs === a.durationMs)).toBe(true);
  });

  it("rejects a changed file even with a new checksum and refuses a stale validation report", async () => {
    const original = await prepare();
    const report = validateQuranDataset(original);
    const file = "verses.json";
    await writeFile(join(original.directory, file), JSON.stringify(original.verses.slice(1)));
    await updateDatasetChecksum(original.directory, file);
    const changed = await loadQuranDataset(original.directory);
    expect(validateQuranDataset(changed).issues.map(({ code }) => code))
      .toEqual(expect.arrayContaining(["JUZ_AMMA_SOURCE_MISMATCH", "MISSING_VERSE"]));
    await expect(importQuranDataset(changed, report)).rejects.toThrow("failed validation");
  });

  it("still requires all 114 surahs and NFC for unscoped datasets", async () => {
    const dataset = await prepare();
    delete dataset.metadata.scope;
    const codes = new Set(validateQuranDataset(dataset).issues.map(({ code }) => code));
    expect(codes).toContain("SURAH_COUNT");
    expect(codes).toContain("MISSING_SURAH");
    expect(codes).toContain("NON_NORMALIZED_ARABIC");
  });
});
