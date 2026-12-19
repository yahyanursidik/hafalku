import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Icon } from "../components/Icon";
import { hijaiyahLetters, hijaiyahSources } from "../features/hijaiyah/letters";
import { useCue } from "../lib/audio";

const tones = ["rose", "sky", "sand", "mint"];

export function HijaiyahPage() {
  const [index, setIndex] = useState(0);
  const panel = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const letter = hijaiyahLetters[index];
  const cue = useCue();
  const last = index === hijaiyahLetters.length - 1;

  function showDetail() {
    panel.current?.scrollIntoView?.({ block: "nearest" });
    heading.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (moveFocus.current) showDetail();
    moveFocus.current = false;
  }, [index]);

  function select(next: number, fromGrid = false) {
    cue.play("huruf/" + hijaiyahLetters[next].id);
    if (fromGrid && index === next) showDetail();
    moveFocus.current = fromGrid && index !== next;
    setIndex(next);
  }

  function tiles(kind: "letter" | "extra") {
    return (
      <div className="alphabet" dir="rtl">
        {hijaiyahLetters.map((item, i) => item.kind === kind && (
          <button className="hijaiyah-letter-button" data-tone={tones[i % tones.length]} key={item.id}
            type="button" aria-label={"Pelajari " + item.name} aria-pressed={index === i} aria-controls="letter-detail"
            onClick={() => select(i, true)}>
            <span className="hijaiyah-tile-glyph glyph" lang="ar">{item.glyph}</span>
            <span className="hijaiyah-tile-label" dir="ltr">{item.name}</span>
            {index === i && <Icon name="check" />}
          </button>
        ))}
      </div>
    );
  }

  return (
    <main className="wrap" aria-labelledby="hijaiyah-title" tabIndex={-1}>
      <header className="page-heading choice-1">
        <span className="spot" aria-hidden="true" />
        <div><h1 id="hijaiyah-title">Huruf hijaiyah</h1>
          <p>Ketuk satu huruf, lalu tirukan namanya.</p></div>
      </header>
      <div className="workbook">
        <section className="letter-detail" data-tone={tones[index % tones.length]} aria-labelledby="letter-title" id="letter-detail" ref={panel}>
          <p role="status">Kartu {index + 1} dari {hijaiyahLetters.length}</p>
          <div className="letter-controls">
            <button type="button" className="round" aria-label="Sebelumnya" disabled={index === 0} onClick={() => select(index - 1)}><Icon name="back" /></button>
            <span className="letter-large glyph" lang="ar" dir="rtl">{letter.glyph}</span>
            <button type="button" className="round" aria-label="Berikutnya" disabled={last} onClick={() => select(index + 1)}><Icon name="next" /></button>
          </div>
          <h2 id="letter-title" tabIndex={-1} ref={heading}>{letter.name}</h2>
          <p className="pronunciation">
            <span lang="ar" dir="rtl">{letter.nameArabic}</span>
            {letter.pronunciationLatin !== letter.name && <span>{letter.pronunciationLatin}</span>}
          </p>
          <button type="button" className="primary" onClick={() => select(index)}>
            <Icon name="sound" />Dengar {letter.name}
          </button>
          {cue.error && <p role="alert">Suara belum terdengar. Coba lagi bersama pendamping.</p>}
          <p className="letter-hint">{letter.explanation}</p>
          {last && <button type="button" className="text-link" onClick={() => select(0)}><Icon name="again" />Kembali ke Alif</button>}
        </section>
        <section aria-labelledby="pick-letter">
          <h2 id="pick-letter">Pilih hurufnya</h2>
          <p>Mulai dari kanan, lalu ke kiri.</p>
          {tiles("letter")}
          <h3>Hamzah dan Lam-alif</h3>
          {tiles("extra")}
          <Link className="text-link" to="/bermain?jenis=huruf"><Icon name="game" />Main tebak huruf <Icon name="next" /></Link>
        </section>
      </div>
      <details className="notes">
        <summary>Sumber materi dan catatan pelafalan</summary>
        <p>Suara sintetis di sini memperkenalkan nama huruf. Bunyi huruf dalam kata mengikuti harakat. Minta guru mencontohkan cara mengucapkannya, khususnya untuk dua huruf Ha.</p>
        <p>Huruf ganda seperti aa dan ii membantu menandai vokal panjang dalam nama huruf. Warna tidak menunjukkan kelompok makhraj atau aturan tajwid.</p>
        <ul>{hijaiyahSources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a></li>)}</ul>
        <Link to="/surah">Lihat surah Juz Amma</Link>
      </details>
    </main>
  );
}
