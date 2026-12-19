import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { verifiedAudioTimingManifestSchema } from "../server/audio/timings.js";
import { hijaiyahLetters } from "../src/features/hijaiyah/letters.js";
import { words } from "../src/features/play/words.js";

it("ships the Juz Amma logos at their original aspect ratios and a multi-size favicon", () => {
  for (const [name, width, height] of [["navbar", 1324, 290], ["logo-hafalan-juz-amma", 1536, 1024]] as const) {
    const png = readFileSync("public/brand/" + name + ".png");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width, height]);
  }
  const icon = readFileSync("public/favicon.ico");
  expect(icon.readUInt16LE(2)).toBe(1);
  expect(Array.from({ length: icon.readUInt16LE(4) }, (_, i) => icon[6 + i * 16])).toEqual([16, 32, 48, 64]);
  expect(readFileSync("index.html", "utf8")).toContain('href="/favicon.ico"');
});

it("ships the verified recording timings and the Latin map for exactly this text edition", () => {
  const path = "src/features/quran/fixtures/juz-amma.";
  const text = JSON.parse(readFileSync(path + "equran.json", "utf8"));
  const alignment = JSON.parse(readFileSync(path + "latin-offsets.json", "utf8"));
  const digest = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
  expect(digest({ surahs: text.surahs })).toBe(text.contentSha256);
  expect(alignment.contentSha256).toBe(text.contentSha256);

  const timings = readFileSync(path + "audio-timings.json", "utf8");
  expect(timings).toBe(readFileSync("reports/audio/mahmoud-khalil-al-hosary.qul-tarteel.juz-amma.timings.json", "utf8"));
  const manifest = verifiedAudioTimingManifestSchema.parse(JSON.parse(timings));
  const rows = manifest.entries.map(({ verseKey, source, startMs, endMs, segments }) =>
    [verseKey, source, startMs, endMs, segments]);
  expect(digest(rows)).toBe(manifest.contentHashSha256);
});

it("ships audio for every card, word, syllable, instruction and feedback message", () => {
  const prompts = ["beranda", "surah", "ayat", "huruf", "gambar", "tebak", "coba", "cocok", "selesai"];
  const sounds = new Set([...prompts, ...words.flatMap(({ name, parts }) => [name, ...parts])]);
  expect(words.map((word) => word.name)).toEqual(["bola", "buku", "baju", "susu", "sapi", "sapu", "kuda", "topi", "roti"]);
  for (const clip of [...hijaiyahLetters.map(({ id }) => "huruf/" + id), ...Array.from(sounds, (id) => "id/" + id)]) {
    expect(statSync("public/audio/" + clip + ".mp3").size, clip).toBeGreaterThan(1000);
  }
});
