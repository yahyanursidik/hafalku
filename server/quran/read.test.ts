// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import surahs from "../../api/v1/quran/surahs/index.js";
import surah from "../../api/v1/quran/surahs/[number].js";
import verse from "../../api/v1/quran/verses/[verseKey].js";
import audio from "../../api/v1/quran/verses/[verseKey]/audio.js";
import words from "../../api/v1/quran/verses/[verseKey]/words.js";
import { createQuranReadRepository, type QuranReadRepository } from "./repository.js";
import { getVerse, getVerseAudio, getVerseWords, listSurahs } from "./read.js";

vi.mock("./repository.js", () => ({ createQuranReadRepository: vi.fn() }));
vi.mock("../logging/logger.js");

function repository(active = true): QuranReadRepository {
  return {
    getActiveDataset: vi.fn().mockResolvedValue(active ? { id: "active-dataset", version: "v1.0.0" } : undefined),
    listSurahs: vi.fn().mockResolvedValue({
      rows: [{ surahNumber: 1, nameAr: "ا", nameId: "Test", ayahCount: 1, revelationType: "MAKKI" }], total: 1,
    }),
    findSurah: vi.fn().mockResolvedValue(undefined),
    findVerse: vi.fn().mockResolvedValue({ verseKey: "1:1", ayahNumber: 1, textUthmani: "ا", textImlaei: null }),
    findTranslations: vi.fn().mockResolvedValue([{ language: "id", title: "Test", source: "local", edition: "v1", text: "Test" }]),
    findTransliterations: vi.fn().mockResolvedValue([{ language: "id", text: "A", source: "local", version: "v1", status: "APPROVED" }]),
    findWords: vi.fn().mockResolvedValue([{ position: 1, textArabic: "ا" }]),
    findAudio: vi.fn().mockResolvedValue([{ assetUrl: "https://example.test/1.mp3", durationMs: 1000, startMs: 0, endMs: 1000, checksum: "hash", reciter: { name: "Test", source: "local", licenseNote: "test" } }]),
  };
}

describe("Quran read API services", () => {
  it("paginates surahs from the active dataset only", async () => {
    const store = repository();
    const result = await listSurahs(store, { page: "2", limit: "10" });

    expect(store.listSurahs).toHaveBeenCalledWith("active-dataset", 10, 10);
    expect(result.meta).toEqual({ datasetVersion: "v1.0.0", page: 2, limit: 10, total: 1 });
  });

  it("does not return Quran Core data when no dataset is active", async () => {
    await expect(getVerse(repository(false), "1:1")).rejects.toMatchObject({
      code: "QURAN_DATASET_UNAVAILABLE", status: 503,
    });
  });

  it("returns verse learning aids, words, and audio from the active dataset", async () => {
    const store = repository();
    const [verse, words, audio] = await Promise.all([
      getVerse(store, "1:1"), getVerseWords(store, "1:1"), getVerseAudio(store, "1:1"),
    ]);

    expect(verse.data).toMatchObject({ verseKey: "1:1", textUthmani: "ا", translations: [{ language: "id" }] });
    expect(words.data).toEqual([{ position: 1, textArabic: "ا" }]);
    expect(audio.data).toMatchObject([{ reciter: { name: "Test" } }]);
    expect(store.findWords).toHaveBeenCalledWith("active-dataset", "1:1");
    expect(store.findAudio).toHaveBeenCalledWith("active-dataset", "1:1");
  });
});

describe("Quran HTTP endpoints", () => {
  const base = "https://example.test/api/v1/quran";

  it("rejects non-GET requests before a Quran resolver can run", async () => {
    const response = await surahs.fetch(new Request(`${base}/surahs`, { method: "POST" }));

    expect(createQuranReadRepository).not.toHaveBeenCalled();
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("GET");
    expect(await response.json()).toMatchObject({ error: { code: "METHOD_NOT_ALLOWED", requestId: expect.any(String) } });
  });

  it("passes pagination through once and rejects duplicate query parameters", async () => {
    const store = repository();
    vi.mocked(createQuranReadRepository).mockReturnValue(store);
    const response = await surahs.fetch(new Request(`${base}/surahs?page=2&limit=10`));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      data: [{ surahNumber: 1 }],
      meta: { page: 2, limit: 10, total: 1, datasetVersion: "v1.0.0", requestId: expect.any(String) },
    });
    const invalid = await surahs.fetch(new Request(`${base}/surahs?page=1&page=2`));
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
    expect(store.listSurahs).toHaveBeenCalledExactlyOnceWith("active-dataset", 10, 10);
  });

  it("reads the surah number from the path and preserves validation and not-found responses", async () => {
    const store = repository();
    vi.mocked(createQuranReadRepository).mockReturnValue(store);
    const missing = await surah.fetch(new Request(`${base}/surahs/78?number=112`));
    expect(missing.status).toBe(404);
    expect(await missing.json()).toMatchObject({ error: { code: "QURAN_RESOURCE_NOT_FOUND" } });
    const invalid = await surah.fetch(new Request(`${base}/surahs/115`));
    expect(invalid.status).toBe(400);
    expect(store.findSurah).toHaveBeenCalledExactlyOnceWith("active-dataset", 78);
  });

  it.each([
    ["1:1", verse],
    ["1%3A1/words", words],
    ["1:1/audio/", audio],
  ] as const)("resolves the verse key at /verses/%s", async (path, handler) => {
    const store = repository();
    vi.mocked(createQuranReadRepository).mockReturnValue(store);
    const response = await handler.fetch(new Request(`${base}/verses/${path}`));
    expect(response.status).toBe(200);
    expect(store.findVerse).toHaveBeenCalledWith("active-dataset", "1:1");
    expect(await response.json()).toMatchObject({ meta: { datasetVersion: "v1.0.0", requestId: expect.any(String) } });
  });
});
