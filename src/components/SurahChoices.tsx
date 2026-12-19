import { Link } from "react-router";
import type { Surah } from "../features/quran/types";
import { useCue } from "../lib/audio";
import { Icon } from "./Icon";

export function SurahChoices({ items }: { items: Surah[] }) {
  const cue = useCue();
  return (
    <>
      {cue.error && <p className="notice" role="alert">Suara belum terdengar. Periksa koneksi, lalu coba lagi.</p>}
      <ol className="surah-list" id="surah-results">
        {items.map((surah) => {
          const preview = surah.verses[0].audio;
          const playing = preview && cue.playing === preview.source;
          return (
            <li key={surah.number}>
              {preview && (
                <button className="round" type="button" aria-label={(playing ? "Hentikan " : "Dengar ayat pertama ") + surah.name}
                  onClick={() => playing ? cue.stop() : cue.play(preview)}>
                  <Icon name={playing ? "pause" : "sound"} />
                </button>
              )}
              <Link aria-label={"Buka " + surah.name + ", " + surah.verses.length + " ayat"} to={"/surah/" + surah.number}>
                <span className="surah-label"><strong>{surah.name}</strong><small>{surah.number} · {surah.verses.length} ayat</small></span>
                <span className="surah-arabic" lang="ar" dir="rtl">{surah.nameArabic}</span>
                <Icon name="next" />
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
