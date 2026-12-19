# Audit Hafalan Juz Amma untuk PAUD dan SD awal

**19 Desember 2026 · Pemeriksaan antarmuka, suara, dan alur belajar**

Versi awal masih menyulitkan anak yang belum membaca. Anak harus memahami petunjuk tertulis untuk memilih kegiatan, kartu huruf belum bisa memperdengarkan nama huruf, dan tombol mulai membawa anak ke An-Naba’ yang berisi 40 ayat. Versi baru memungkinkan anak memilih melalui gambar, mendengarkan contoh, lalu menirukan atau mencocokkan. Uji teknis berhasil. Kemandirian dan kenyamanan anak saat memakai aplikasi masih perlu diamati langsung.

## Temuan dan perbaikan

| Bagian | Hambatan yang ditemukan | Perubahan yang sudah diterapkan |
| --- | --- | --- |
| Beranda | Tombol mulai membawa semua anak ke awal Juz Amma. | Awal belajar memakai Al-Ikhlas dengan satu ayat. Anak dapat memilih dua atau tiga ayat untuk didengarkan bersama. Tombol utama juga dapat melanjutkan kelompok terakhir. |
| Ikon dan navigasi | Menu mengandalkan kemampuan membaca. | Empat tujuan tetap memakai ikon dan nama. Di ponsel menu berada di bawah. Tombol Panduan membacakan langkah di halaman aktif. |
| Ilustrasi | Anak perlu mengenali kegiatan sebelum bisa membaca namanya. | Buku dan penyuara telinga untuk hafalan, balok huruf untuk hijaiyah, kaca pembesar untuk mencocokkan. Ilustrasi taman punya komposisi sendiri di ponsel. |
| Pilihan surah | Anak sulit menemukan surah jika belum mengenali nama Latin atau Arab. | Ikon suara memutar ayat pertama. Ada pilihan surah 3–7 ayat serta pencarian berdasarkan nama, arti, dan nomor. |
| Panjang latihan | Pendamping harus berpindah berkali-kali untuk memperdengarkan satu surah atau mengulang bagian tertentu. | Ikon buku membuka Surah penuh. Pilih ayat memakai dua daftar angka dan menampilkan jumlah ayat sebelum diterapkan. Panah berhenti di batas pilihan. Tombol Atur menjeda dan kembali ke pengaturan. |
| Pendampingan hafalan | Banyak pengaturan tampil bersamaan. | Tombol Dengar dan perpindahan ayat tetap terlihat. Bantuan tulisan dan arti bisa dibuka seperlunya. Mode fokus menyisakan tulisan Arab dan kontrol belajar. |
| Menirukan bacaan | Anak perlu waktu sendiri sebelum qari maju ke ayat berikutnya. | Pilihan Ulang dan jeda memisahkan jumlah bacaan tiap ayat dari putaran seluruh bagian. Tombol dan ayat berwarna kuning menandai giliran anak. Pendamping dapat menahan hitung mundur atau menunggu sampai anak siap. |
| Mengikuti tilawah | Anak mudah kehilangan posisi kata di antara dua tulisan. | [Sorotan](sinkronisasi.md) mengikuti kata yang sama pada baris Arab dan Latin. Halaman membantu menampilkan kata yang sedang dibaca jika keluar dari layar. |
| Hijaiyah | Kartu lama bergantung pada contoh lisan dari orang dewasa. | Ketuk kartu untuk memperbesar huruf dan mendengar namanya. Tanda centang, judul dan warna mengikuti pilihan. Ada 28 huruf dasar, Hamzah dan Lam-alif. |
| Praliterasi bahasa Indonesia | Belum ada cara menghubungkan benda, bunyi, dan tulisan secara langsung. | Sembilan gambar dipasangkan dengan kata. Setelah mencocokkan, anak dapat mengetuk dua suku kata satu per satu, misalnya **sa** dan **pi**. |
| Praliterasi Arab | Sulit membedakan huruf yang bertitik mirip. | Anak dapat mendengar nama huruf dan memilih satu dari tiga bentuk. Ketuk ikon kaca pembesar untuk melihat contoh. Jika pilihan belum cocok, contoh muncul dan anak dapat mencoba lagi. |
| Kenyamanan | Tidak ada titik berhenti yang jelas dalam latihan. | Tiga tebakan per permainan dan penutup di akhir surah. Ada pilihan istirahat, tanpa batas waktu, kehilangan poin, atau putaran otomatis. |
| Suara | Putar ulang setelah selesai berisiko melewati batas ayat. | Setiap klip mengikuti batas waktunya. Panduan, suara huruf, cuplikan dan tilawah saling menghentikan saat berganti. |
| Perangkat bersama | Penanda anak sebelumnya dapat membingungkan anak berikutnya. | Peramban menyimpan surah, cara mendengarkan dan batas pilihan. Pendamping bisa menghapus penanda di beranda. Tombol Selesai juga menghapusnya. Telemetri Refine dimatikan. |

## Cara mendampingi

- **Anak yang belum mengenali tulisan** dapat mulai dengan gambar. Ketuk Panduan bersama anak. Biarkan anak mencoba tombol dengar dan gunakan contoh visual ketika ia memerlukan bantuan.
- **Anak yang mulai mengenali huruf** dapat membandingkan Ba dan Ta, menunjuk titik, lalu memainkan tebak huruf. Tunjukkan bahwa bentuk huruf di dalam kata bisa berbeda dari bentuk tunggal.
- **Anak yang mulai membaca** dapat mendengar satu kata, mengetuk kedua suku katanya, lalu mengucapkan kata secara utuh. Untuk hafalan, dengarkan qari dulu dan beri waktu untuk menirukan satu ayat. Tutup bantuan Latin jika anak sudah siap.
- **Saat anak ingin berhenti**, biarkan ia kembali ke beranda. Tidak perlu menyelesaikan satu surah atau mencapai jumlah latihan tertentu.

## Yang diperiksa

- Lint, pemeriksaan tipe frontend dan backend, 98 tes dalam 22 berkas, build produksi Vite, serta pemeriksaan selisih Git lulus dengan Node 26.15.1 dan npm 12.2.3. Audit npm melaporkan nol kerentanan saat dijalankan.
- Untuk 7.174 rentang yang mungkin pada 37 surah, tes membandingkan jumlah ayat serta batas waktu awal dan akhir dengan data rekaman. Pengujian pemutar di peramban mencakup Al-Ikhlas penuh, pengulangan Al-Ikhlas 2–3, dan An-Naba’ 3–7.
- Kepastian teks diperiksa pada 37 surah dan 564 ayat. Tes membandingkan seluruh karakter Arab hasil tampilan berwarna dengan sumber, termasuk spasi. Penggabungan kembali potongan Arab dan Latin menghasilkan teks asli. Sumber Arab, transliterasi, terjemahan dan rekaman qari dipertahankan. Batas ayat diperbarui bersama 2.308 segmen kata QUL.
- FFprobe berhasil membaca 62 MP3 lokal. Ada 30 klip nama huruf dan gabungan, sembilan kata, 14 suku kata unik, enam petunjuk dan tiga tanggapan permainan. Tilawah menggunakan rekaman Mahmoud Khalil Al Hosary yang diambil dari penyimpanan eksternal dan memerlukan koneksi internet.
- Pengukuran beranda pada 22 lebar dari 320 sampai 1280 piksel tidak menunjukkan gulir mendatar. Pengujian juga mencakup daftar surah, kartu huruf, dua permainan dan pemutar. Masalah gambar melampaui layar dan nama Al-Mutaffifin yang terlalu rapat pada 600 piksel telah diperbaiki dan diuji ulang.
- Acuan desain mencakup [ikon yang membantu pemahaman](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o1p07-icons-used/), [kebutuhan akses kognitif](https://www.w3.org/WAI/people-use-web/abilities-barriers/cognitive/), [sasaran sentuh 44 piksel CSS](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) dan [kontras minimum teks](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Pengujian ini belum mencakup sertifikasi aksesibilitas.

## Batas validasi dan uji lapangan

Suara nama huruf, kata dan petunjuk dibuat dengan sintesis suara. Guru perlu mendengarkan satu per satu, terutama pasangan Ha, Ta dan Tha, serta Dal dan Dhad. Kejelasan bagi penutur Indonesia, pelafalan yang dapat dicontoh, dan kecocokan tingkat kesulitan belum dinilai bersama guru atau anak. Rekaman tilawah tetap terpisah. [Kartu model suara Indonesia](https://huggingface.co/rhasspy/piper-voices/blob/main/id/id_ID/news_tts/medium/MODEL_CARD) menyebut lisensi nonkomersial pada data latih. Tinjau hak penggunaan audio sebelum distribusi komersial.

Uji berikutnya dapat dilakukan bersama pendamping tanpa merekam identitas anak. Beri satu tugas setiap kali dan amati apakah anak bisa melakukannya sendiri, perlu ditunjukkan sekali, atau perlu bantuan berulang.

1. Minta anak menemukan buku dan mendengarkan satu ayat, lalu memutarnya kembali.
2. Tunjukkan Ba dan Ta. Minta anak memilih, mendengarkan, dan menunjuk letak titik.
3. Minta anak menemukan satu benda dari bunyinya, melihat contoh jika perlu, dan mencoba kedua suku katanya.
4. Minta anak berhenti dan mencari beranda. Perhatikan tanda lelah, bagian yang membingungkan, dan kegiatan yang ingin ia ulangi atas kemauan sendiri.

Lihat [catatan pengujian teknis](pemeriksaan-antarmuka.md), [asal dan penggantian audio](../public/audio/README.md), dan [berkas serta arahan ilustrasi](ilustrasi-hafalku.md).
