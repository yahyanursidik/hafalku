import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router";
import { Icon } from "../components/Icon";
import { ReadingPicker } from "../components/quran/ReadingPicker";
import { VerseList } from "../components/quran/VerseDisplay";
import { QuranAudioPlayer } from "../components/quran/QuranAudioPlayer";
import { getSurah } from "../features/quran/fixtures";
import { indexAtTime, readingFromParams, readingParams, verseGroup, type Reading } from "../features/quran/groups";
import { bookmark, clearBookmark } from "../features/quran/bookmark";
import type { Surah } from "../features/quran/types";

export function MemorizationPlayer() {
  const { surahNumber } = useParams();
  const surah = getSurah(Number(surahNumber));
  if (!surah) return <Navigate replace to="/surah" />;
  return <Lesson key={surah.number} surah={surah} />;
}

function Lesson({ surah }: { surah: Surah }) {
  const [params, setParams] = useSearchParams();
  const [finished, setFinished] = useState(false);
  const [editing, setEditing] = useState(false);
  const [latin, setLatin] = useState(false);
  const [translation, setTranslation] = useState(false);
  const [large, setLarge] = useState(true);
  const [colors, setColors] = useState(false);
  const [focus, setFocus] = useState(false);
  const [sync, setSync] = useState(true);
  const [pencil, setPencil] = useState(true);
  const mediaRef = useRef<HTMLAudioElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const total = surah.verses.length;
  const selected = useMemo(() => readingFromParams(surah.verses, params), [surah, params]);
  const group = selected ?? verseGroup(surah.verses, 0, 1);
  const { mode } = group;
  const continuous = typeof mode === "string";

  useEffect(() => {
    if (finished) clearBookmark();
    else if (selected) bookmark(surah.number, selected);
  }, [finished, selected, surah.number]);

  function showSettings() {
    heading.current?.focus({ preventScroll: true });
    document.documentElement.scrollTop = 0;
  }

  useEffect(() => {
    if (document.activeElement?.closest(".group-size")) {
      if (continuous && window.innerHeight < 700) heading.current?.scrollIntoView?.({ block: "start" });
    } else showSettings();
  }, [group.start, group.end, mode, finished, continuous]);

  function showGroup(reading: Reading) {
    setEditing(false);
    setFinished(false);
    if (selected?.mode !== reading.mode || selected.start !== reading.start || selected.end !== reading.end) {
      setParams(readingParams(reading, params), { replace: true });
    }
  }

  function currentIndex() {
    return group.start + indexAtTime(group.items, mediaRef.current?.currentTime ?? 0);
  }

  if (finished) return (
    <main className="wrap finish" tabIndex={-1}>
      <img className="lesson-logo" src="/brand/logo-hafalan-juz-amma.png" width="1536" height="1024" alt="" />
      <h1 tabIndex={-1} ref={heading}>Selesai berlatih!</h1>
      <p>{continuous ? "Kamu sudah berlatih " + surah.name + " ayat " + group.range + "." :
        "Kita sudah sampai di akhir surah " + surah.name + "."} Yuk, istirahat.</p>
      <div className="actions">
        <Link className="primary" to="/"><Icon name="home" />Ke beranda</Link>
        <button type="button" className="secondary"
          onClick={() => showGroup(continuous ? group : verseGroup(surah.verses, 0, mode))}>
          <Icon name="again" />Dari awal
        </button>
      </div>
    </main>
  );

  const hasLatin = group.items.every((verse) => !!verse.transliteration);
  const canSync = group.audio && group.items.every((verse) => !!verse.audio?.segments?.length);
  const last = continuous || group.end === total;
  const position = mode === "surah" ? "Semua " + total + " ayat" : "Ayat " + group.range + " dari " + total;
  const previous = !continuous && (
    <button type="button" className="secondary" disabled={group.start === 0}
      aria-label="Sebelumnya" onClick={() => showGroup(verseGroup(surah.verses, group.start - mode, mode))}>
      <Icon name="back" /><span>Sebelumnya</span>
    </button>
  );
  const next = (
    <button type="button" className="secondary" aria-label={last ? "Selesai" : "Berikutnya"}
      onClick={() => last ? setFinished(true) : showGroup(verseGroup(surah.verses, group.end, mode))}>
      <span>{last ? "Selesai" : "Berikutnya"}</span><Icon name={last ? "check" : "next"} />
    </button>
  );
  const notes = !focus && (
    <details className="notes">
      <summary>Bantuan baca dan arti</summary>
      <p>Surah <span lang="ar" dir="rtl">{surah.nameArabic}</span> · {surah.meaning}</p>
      <p>Mulai dari kanan. Arahkan kursor atau geser jari ke kiri di tulisan Arab.
        <strong> Pensil baca</strong> menandai kata dan bacaan Latinnya dengan garis hijau.</p>
      <p>Dengan papan ketik, tekan Tab sampai ke ayat. Panah kiri untuk maju, panah kanan untuk kembali.
        Tekan Esc untuk menyembunyikan pensil.</p>
      <p>Ketuk Surah penuh untuk mendengarkan semua ayat. Ketuk Pilih ayat untuk menentukan awal dan akhir hafalan.</p>
      <p>Di ponsel, ketuk <strong>Ulang dan jeda</strong>. Coba dengarkan tiap ayat dua kali. Pilih <strong>Semua</strong> jika ingin mengulang seluruh bagian.</p>
      <p>Di <strong>Jeda meniru</strong>, pilih jumlah detik atau <strong>Sesuai ayat</strong> agar waktumu sama panjang dengan bacaan qari. Ketuk angka detik untuk menjeda atau melanjutkan hitung mundur.</p>
      <p>Kalau ingin meniru tanpa diburu waktu, pilih <strong>Tunggu saya</strong>. Ketuk <strong>Lanjut</strong> saat siap atau <strong>Sudah</strong> setelah bacaan terakhir.</p>
      <div className="toggles">
        {canSync && <button type="button" aria-pressed={sync} onClick={() => setSync(!sync)}>Sorot bacaan</button>}
        <button type="button" aria-pressed={!latin || !hasLatin} onClick={() => setLatin(false)}>Fokus Arab</button>
        <button type="button" aria-pressed={latin && hasLatin} disabled={!hasLatin} onClick={() => { setLatin(true); setColors(true); }}>Fokus Latin</button>
        <button type="button" aria-pressed={translation} onClick={() => setTranslation(!translation)}>Tampilkan arti</button>
        <button type="button" aria-pressed={large} disabled={!hasLatin} onClick={() => setLarge(!large)}>Latin besar</button>
        <button type="button" aria-pressed={colors} onClick={() => setColors(!colors)}>Kelompok warna</button>
      </div>
      {sync && canSync && (
        <p>Ikuti kata yang berwarna kuning. Bacalah tulisan Arab dari kanan dan tulisan Latin dari kiri.</p>
      )}
      {colors && <p>Warna kelompok kata membantu membaca sedikit demi sedikit. Saat sorotan aktif, warna ini kembali setelah bacaan selesai.</p>}
    </details>
  );
  const display = (feedback?: { imitateAyah?: number; showCursor: boolean }) => (
    <VerseList key={[group.start, group.end, mode, sync].join(":")} verses={group.items} numbered={mode !== 1}
      {...feedback}
      surahNumber={surah.number} mediaRef={sync && canSync ? mediaRef : undefined} pencil={pencil}
      showTransliteration={!focus} showTranslation={!focus && translation}
      largeTransliteration={large} showColorGroups={colors}
      focusLanguage={latin && hasLatin && !focus ? "latin" : "arabic"} />
  );

  return (
    <main className={"wrap lesson" + (focus ? " focused" : "")} aria-labelledby="player-title" tabIndex={-1}>
      <div className="lesson-tools">
        <Link className="text-link" to="/surah"><Icon name="back" />Daftar surah</Link>
        <button type="button" className="pencil-toggle" aria-pressed={pencil} aria-label="Pensil baca"
          title="Pensil baca" onClick={() => setPencil(!pencil)}>
          <img src="/art/pensil-baca.svg" alt="" width="36" height="20" />
          <span>Pensil baca</span>
          <Icon name="check" />
        </button>
        <button type="button" className="secondary" aria-pressed={focus} onClick={() => setFocus(!focus)}>
          <Icon name={focus ? "close" : "focus"} />{focus ? "Keluar fokus" : "Mode fokus"}
        </button>
      </div>
      <section className="reading">
        <header>
          <h1 id="player-title" tabIndex={-1} ref={heading}>{surah.name}</h1>
          <span role="status">{editing || !selected ? total + " ayat" : position}</span>
          {!continuous && !editing && selected &&
            <progress aria-label="Posisi ayat" aria-valuetext={position} value={group.end} max={total} />}
        </header>
        {!selected && <p role="alert">Pilihan ayat tidak tersedia. Pilih ayat antara 1 dan {total}.</p>}
        <ReadingPicker group={group} verses={surah.verses} onChange={showGroup} currentIndex={currentIndex}
          editing={editing} onEdit={setEditing} />
        {selected && <div hidden={editing}>
          {continuous && notes}
          {group.audio ? (
            <QuranAudioPlayer {...group.audio} mediaRef={mediaRef} mode={mode} verses={group.items} editing={editing}
              previous={previous} next={next} range={mode !== 1 ? group.range : undefined}
              selection={continuous ? { onFinish: () => setFinished(true), onSettings: showSettings } : undefined}>
              {display}
            </QuranAudioPlayer>
          ) : (
            <>
              {display()}
              <p className="audio-status" role="status">Suara belum tersedia. Ayo baca bersama pendamping.</p>
              <nav className="verse-navigation" aria-label="Pindah ayat">{previous}{next}</nav>
            </>
          )}
        </div>}
      </section>
      {selected && !editing && !continuous && notes}
    </main>
  );
}
