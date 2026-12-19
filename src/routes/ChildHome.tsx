import { useState } from "react";
import { Link } from "react-router";
import { Icon } from "../components/Icon";
import { SurahChoices } from "../components/SurahChoices";
import { getSurah, surahs } from "../features/quran/fixtures";
import { clearBookmark, lastVerse } from "../features/quran/bookmark";
import { readingParams } from "../features/quran/groups";

const activities = [
  ["/surah", "Hafalan", "Dengar dan ikuti"],
  ["/hijaiyah", "Hijaiyah", "Kenali huruf Arab"],
  ["/bermain", "Bermain", "Cocokkan bunyi"],
] as const;

const shortSurahs = surahs.filter(({ number }) => number >= 112);

export function ChildHome() {
  const [last, setLast] = useState(lastVerse);
  const first = last?.surah ?? getSurah(112)!;
  const resume = last?.group;
  const search = resume ? readingParams(resume).toString() : "";
  return (
    <main className="wrap home" tabIndex={-1}>
      <section className="story">
        <picture>
          <source media="(max-width: 599px)" srcSet="/art/taman-ponsel.webp" width="960" height="960" />
          <img fetchPriority="high" src="/art/taman.webp" width="2172" height="724" alt="Dua anak mendengarkan dan membaca bersama di taman." />
        </picture>
        <div className="welcome">
          <p>Assalamu’alaikum!</p>
          <h1>Yuk, menghafal!</h1>
          <p>{resume?.mode === "surah" ? "Dengarkan satu surah penuh." :
            resume ? "Kita lanjut dari ayat " + resume.range + ", ya." : "Mulai dari satu ayat pendek."}</p>
          <Link className="primary" to={{ pathname: "/surah/" + first.number, search }}>
            <Icon name="play" />{last ? "Lanjut " : "Mulai "}{first.name}
          </Link>
        </div>
      </section>
      <section aria-labelledby="activities">
        <h2 id="activities">Mau belajar apa?</h2>
        <div className="activities">
          {activities.map(([path, title, action], index) => (
            <Link key={path} className={"activity choice-" + index} to={path}>
              <span aria-hidden="true" className="spot" />
              <span><strong>{title}</strong><span>{action}</span></span>
              <Icon name="next" />
            </Link>
          ))}
        </div>
      </section>
      <section aria-labelledby="short-surahs">
        <div className="section-top">
          <h2 id="short-surahs">Surah pendek</h2>
          <Link className="text-link" to="/surah">Semua surah <Icon name="next" /></Link>
        </div>
        <SurahChoices items={shortSurahs} />
      </section>
      <details className="notes family">
        <summary>Untuk orang tua dan guru</summary>
        <p>Mulai dengan satu ayat. Jika anak sudah siap, pilih 2 ayat atau 3 ayat. Beri waktu untuk menirukan. Mode fokus menyembunyikan tulisan Latin dan arti.</p>
        <p>Ketuk Surah penuh untuk mendengarkan dari awal hingga akhir. Untuk menghafal sebagian, ketuk Pilih ayat, tentukan ayat awal dan akhir, lalu ketuk Terapkan dan Dengar.</p>
        <p>Di ponsel, buka Ulang dan jeda. Coba 2 kali tiap ayat dan pilih Jeda meniru sesuai panjang ayat. Ajak anak menirukan saat tombol berubah kuning. Jika anak butuh waktu lebih lama, pilih Tunggu saya.</p>
        <p>Di Hijaiyah, bandingkan titik pada Ba dan Ta. Saat bermain, gunakan Lihat contoh untuk mencocokkan bentuk. Setelah anak menemukan gambar, ketuk suku katanya bergantian, lalu ucapkan kata lengkapnya.</p>
        <p>Tilawah menggunakan rekaman Mahmoud Khalil Al Hosary dan memerlukan internet. Panduan, kata Indonesia, dan nama huruf memakai suara sintetis. Dampingi pelafalan dan beri jeda saat anak mulai lelah.</p>
        <p>Peramban ini mengingat surah dan pilihan ayat. Anak yang berbagi perangkat memakai penanda yang sama.</p>
        {last && <button type="button" className="secondary" onClick={() => { clearBookmark(); setLast(null); }}>Hapus penanda ayat</button>}
      </details>
    </main>
  );
}
