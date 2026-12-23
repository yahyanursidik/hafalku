# Hafalan Juz Amma

Aplikasi belajar hijaiyah dan hafalan Juz Amma untuk anak dan keluarga. Berkas lokal memuat 37 surah, 564 ayat, transliterasi, terjemahan, dan penanda waktu audio. Pemutar mengambil MP3 dari penyimpanan eksternal.

## Menjalankan aplikasi

Gunakan Node.js 26 sesuai [.nvmrc](.nvmrc). Lockfile dibuat dengan npm 12.2.3.

```sh
npm ci
npm run dev
```

Vite menampilkan alamat lokal di terminal. Beranda, halaman hijaiyah, permainan, daftar surah, dan pemutar bisa dibuka tanpa kredensial. Server Vite hanya menjalankan frontend.

## Nama situs dan pratinjau tautan

Nama **Hafalan Juz Amma**, judul, dan deskripsi halaman dikelola di [src/lib/site.ts](src/lib/site.ts). Saat build, [plugin Vite](build/sitePlugin.ts) menghasilkan beranda, daftar surah, hijaiyah, permainan, dan 37 halaman surah. Setiap berkas HTML sudah memuat tautan kanonis, Open Graph, Twitter Card, dan data terstruktur JSON-LD sebelum JavaScript berjalan. Kartu berbagi memakai [logo di tengah ilustrasi](public/brand/hafalan-juz-amma-share.jpg) agar terbaca dalam potongan lebar maupun persegi.

Alamat publik bawaan adalah `https://hafalku.vercel.app`, termasuk saat Vercel memilih alias lain untuk proyek ini. Jika domain berganti, pastikan domain baru bisa diakses publik, isi `VITE_SITE_URL` dengan alamat HTTPS tanpa jalur dan jalankan build kembali. Alamat ini juga dipakai di `/sitemap.xml` dan `/robots.txt`. Pengaturan `cleanUrls` di [vercel.json](vercel.json) mempertahankan URL tanpa akhiran `.html`.

Setelah publikasi, periksa sumber halaman `/surah/112?dari=2&sampai=3`. Judulnya harus memuat Al-Ikhlas, alamat kanonis berakhir dengan `/surah/112`, dan URL `og:image` harus bisa dibuka tanpa login. Anak yang membuka tautan tetap masuk ke latihan ayat 2–3.

## Alur belajar

- Beranda membuka Al-Ikhlas atau pilihan terakhir. Penanda menyimpan surah dan pilihan ayat. Pemutaran dimulai dari awal pilihan saat anak mengetuk **Dengar**. Pendamping dapat menghapus penanda lokal pada panel di bagian bawah.
- `/surah` menyediakan cuplikan ayat pertama dan filter surah 3–7 ayat. Pemutar mempertahankan teks Arab saat bantuan Latin atau arti dipilih.
- Di `/surah/112`, pilih **1 ayat**, **2 ayat**, atau **3 ayat** lalu ketuk **Dengar**. Panah berpindah satu kelompok. Pilih **3×** untuk mendengarkan seluruh kelompok tiga kali. Di akhir surah, pemutar hanya memutar ayat yang tersisa.
- Tautan `/surah/112?jumlah=2&ayat=3` membuka Al-Ikhlas ayat 3–4. Tautan `/surah/112?jumlah=3` membuka ayat 1–3.
- Ketuk **Surah penuh** lalu **Dengar** untuk mendengarkan dari ayat pertama hingga terakhir. Contohnya `/surah/112?mode=surah`.
- Untuk menghafal sebagian, ketuk **Pilih ayat**. Pilih **Dari ayat** dan **Sampai ayat**, lalu ketuk **Terapkan** dan **Dengar**. Contohnya `/surah/78?dari=3&sampai=7` memutar lima ayat An-Naba’. Memilih nomor yang sama memutar satu ayat.
- Di kedua mode tersebut, panah berpindah satu ayat dalam pilihan dan tombol **Atur** menjeda bacaan untuk kembali ke pengaturan. Pilihan **1×**, **3×**, **5×** dan **10×** berlaku untuk seluruh bagian. Ketuk **Selesai** untuk menutup latihan dan menghapus penanda.
- Di ponsel, ketuk **Ulang dan jeda**. Coba **Tiap ayat** 2 kali, **Jeda meniru** 5 detik, dan **Semua** 1×. Setelah setiap bacaan qari, ayat ditandai kuning selama lima detik. Anak meniru dua kali sebelum berpindah ayat. Untuk satu ayat, pilih jumlah bacaan langsung pada tombol angka.
- **Sesuai ayat** memberi waktu sepanjang rekaman ayat tersebut. **Tunggu saya** memberi anak waktu sampai **Lanjut** atau **Sudah** diketuk. Pada jeda otomatis, ketuk angka detik untuk menahan atau melanjutkan hitung mundur. Setelan latihan berlaku selama halaman surah itu terbuka.
- Sorotan kuning mengikuti suara qari dari kanan ke kiri pada tulisan Arab dan dari kiri ke kanan pada tulisan Latin. Buka **Bantuan baca dan arti** untuk mematikan **Sorot bacaan**. Pilih **Mode fokus** untuk mengikuti tulisan Arab saja.
- **Pensil baca** aktif saat membuka surah. Arahkan kursor ke kata Arab atau ketuk dan geser jari untuk mengikuti bacaan. Garis hijau menandai kata Arab dan pasangan Latinnya tanpa mengubah posisi audio. Ketuk di luar ayat untuk menghapus tanda atau gunakan tombol bergambar pensil untuk menonaktifkannya.
- Dengan papan ketik, tekan Tab sampai ke kelompok bacaan. Panah kiri bergerak ke kata berikutnya, panah kanan kembali. Home dan End memilih kata pertama dan terakhir dalam ayat. Esc menyembunyikan pensil.
- `/hijaiyah` memuat 28 huruf dasar, Hamzah dan Lam-alif. Ketuk kartu untuk memperdengarkan nama huruf.
- `/bermain` memuat tiga tebakan gambar per sesi dan pemutaran suku kata. `/bermain?jenis=huruf` membuka latihan bentuk dan nama huruf.

Panduan, contoh nama huruf, kata, dan suku kata menggunakan klip sintetis lokal. Tilawah memakai rekaman qari. Lihat [cara kerja sorotan](reports/sinkronisasi.md), [ilustrasi Hafalan Juz Amma](reports/ilustrasi-hafalku.md), [audit untuk PAUD dan SD awal](reports/audit-paud.md) dan [asal, catatan lisensi serta cara mengganti audio](public/audio/README.md).

## Pemeriksaan

```sh
npm run lint
npm test
npm run build
npm run preview
```

Build memeriksa tipe frontend, konfigurasi, API, dan skrip impor sebelum menghasilkan `dist/`. Vitest menjalankan tes frontend di jsdom dan tes backend di Node.js. Gunakan `npm run test:backend` untuk menjalankan tes server saja.

## API dan data

Fungsi di [api/v1](api/v1) memakai [handler Fetch Vercel](https://vercel.com/docs/functions/runtimes/node-js). Untuk menjalankan API, siapkan `.env` lokal berdasarkan [.env.example](.env.example) dengan `DATABASE_URL` milik database pengembangan Neon. Rahasia server harus tetap di luar variabel `VITE_*`. Kredensial S3 hanya diperlukan untuk alat unggah audio.

Di Vercel, hubungkan database Neon proyek ini ke lingkungan Production. API membaca nilai pertama yang terisi dari `DATABASE_URL`, `HAFALKU_DATABASE_URL`, `NEON_DATABASE_URL`, `POSTGRES_URL`, `DATABASE_URL_UNPOOLED`, lalu `POSTGRES_URL_NON_POOLING`. Nilai yang tidak valid menghentikan koneksi agar API tidak berpindah database tanpa sengaja. Alat impor dan migrasi tetap memerlukan `DATABASE_URL` eksplisit. Deploy ulang setelah mengubah variabel.

`GET /api/v1/health` menguji hasil `SELECT 1` melalui koneksi yang sama dengan API baca. Jika menerima 503, periksa kode galat berikut.

| Kode | Pemeriksaan |
| --- | --- |
| `DATABASE_NOT_CONFIGURED` | Pastikan variabel server terisi untuk lingkungan deploy yang aktif. |
| `DATABASE_CONFIG_INVALID` | Periksa format URL PostgreSQL dari Neon, termasuk pengguna, host, dan nama database. |
| `SERVICE_UNAVAILABLE` | Periksa status layanan Neon, jaringan, dan hak akses koneksi. |
| `QURAN_DATASET_UNAVAILABLE` | Koneksi berhasil, tetapi belum ada versi data aktif. Ikuti alur peninjauan sebelum aktivasi. |

- `npm run db:generate` membandingkan model dengan snapshot Drizzle tanpa koneksi database.
- `npm run db:migrate` menerapkan migrasi ke database yang ditunjuk `DATABASE_URL`. Drizzle Kit menggunakan driver `pg`, sedangkan API menggunakan Neon HTTP.
- Endpoint Al-Qur’an hanya menerima GET dan membaca dataset berstatus `ACTIVE`. Tanpa versi aktif, API mengembalikan `503 QURAN_DATASET_UNAVAILABLE`.
- Untuk menyiapkan versi 37 surah dari data aplikasi, jalankan `npm run quran:prepare:juz-amma -- ./juz-amma-v1.0.0`. Perintah ini bekerja lokal tanpa menulis ke database. Lihat [format dan alur verifikasi dataset](datasets/quran/README.md) sebelum mengimpor data. Validasi umum tetap mensyaratkan 114 surah.
- `npm run quran:audio:contabo -- --dry-run --source <direktori-mp3>` membuat laporan `*.dry-run.json` terpisah. Status `planned` tidak bisa dipakai untuk memverifikasi waktu ayat.

## Catatan dependensi

Perintah `tsc` memakai TypeScript 7. Paket kompatibilitas TypeScript 6 menyediakan API untuk ESLint melalui [alias npm yang disarankan Microsoft](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/).

Drizzle Kit 0.31 masih menarik dua paket lama `@esbuild-kit`. Override pada `@esbuild-kit/core-utils` menyamakan versi esbuild dengan versi yang digunakan Drizzle Kit. Pertahankan dependensi opsional saat memasang paket agar binary untuk platform lokal tersedia tanpa skrip instalasi.
