import { useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { SurahChoices } from "../components/SurahChoices";
import { surahs } from "../features/quran/fixtures";

function searchKey(value: string) {
  return value.toLocaleLowerCase("id").replace(/[^\p{L}\p{N}]/gu, "");
}

export function SurahList() {
  const [query, setQuery] = useState("");
  const [short, setShort] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const term = searchKey(query);
  const visibleSurahs = surahs.filter((surah) => (!short || surah.verses.length <= 7) &&
    [surah.name, surah.nameArabic, surah.meaning, String(surah.number)].some((value) => searchKey(value).includes(term)));

  function clear() {
    setQuery("");
    searchRef.current?.focus();
  }

  return (
    <main className="wrap" aria-labelledby="surah-title" tabIndex={-1}>
      <header className="page-heading choice-0">
        <span className="spot" aria-hidden="true" />
        <div><h1 id="surah-title">Pilih surah</h1>
          <p>Ketuk ikon suara untuk mendengar ayat pertama.</p>
        </div>
      </header>
      <div className="directory-tools">
        <div className="search">
          <Icon name="search" />
          <input aria-label="Cari surah" ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Nama, arti, atau nomor surah" autoComplete="off" aria-controls="surah-results" />
          {query && <button type="button" onClick={clear} aria-label="Hapus pencarian"><Icon name="close" /></button>}
        </div>
        <div className="segments" role="group" aria-label="Panjang surah">
          <button type="button" aria-pressed={!short} onClick={() => setShort(false)}>Semua</button>
          <button type="button" aria-pressed={short} onClick={() => setShort(true)}>3–7 ayat</button>
        </div>
      </div>
      <p className="count" role="status">{term || short ? visibleSurahs.length + " surah ditemukan" : "Juz Amma · " + surahs.length + " surah"}</p>
      <SurahChoices key={term + short} items={visibleSurahs} />
      {!visibleSurahs.length && (
        <div className="finish">
          <h2>Surah belum ditemukan.</h2><p>Coba nama lain atau nomor dari 78 sampai 114.</p>
          <button type="button" className="primary" onClick={() => { setShort(false); clear(); }}>Lihat semua surah</button>
        </div>
      )}
    </main>
  );
}
