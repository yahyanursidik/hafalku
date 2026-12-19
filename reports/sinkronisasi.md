# Mengikuti bacaan qari di Hafalan Juz Amma

**19 Desember 2026 · 37 surah, 564 ayat, 2.308 segmen kata**

## Cara memakai

Buka Al-Ikhlas. Pilih **1 ayat**, **2 ayat** atau **3 ayat**, lalu ketuk **Dengar**. Ikuti kata yang diberi latar kuning. Warna bergerak dari kanan pada baris Arab dan dari kiri pada baris Latin. **Jeda** menahan posisi pada kedua tulisan. **Dengar** melanjutkan, sedangkan **Dengar lagi** kembali ke awal kelompok setelah pemutaran selesai.

Kelompok dihitung dari awal surah. Pada Al-Ikhlas, pilihan dua ayat membagi latihan menjadi 1–2 dan 3–4. Pilihan tiga ayat menghasilkan 1–3, lalu ayat 4. Panah memindahkan satu kelompok. Saat ukuran diganti di tengah bacaan, kelompok baru mencakup ayat yang sedang terdengar.

Untuk mendengarkan semua ayat, ketuk **Surah penuh** lalu **Dengar**. Untuk latihan sebagian, ketuk **Pilih ayat**, tentukan **Dari ayat** dan **Sampai ayat**, lalu ketuk **Terapkan**. Kedua batas ikut diputar. Pilihan An-Naba’ 3–7 memuat lima ayat. Angka akhir selalu sama dengan atau lebih besar dari angka awal. **Batal** atau tombol Escape mengembalikan pilihan sebelumnya.

Dalam dua mode ini, nomor ayat dan bilah posisi mengikuti rekaman. Panah berpindah satu ayat dan berhenti di batas pilihan. **Atur** menjeda bacaan dan kembali ke pengaturan di atas. **Selesai** menutup latihan. **Dari awal** membuka kembali bagian yang sama.

Tanpa pengulangan tiap ayat atau jeda tambahan, satu pemutar menggunakan waktu awal ayat pertama sampai waktu akhir ayat terakhir dalam pilihan. Jeda asli antarayat tetap terdengar. Hanya ayat aktif yang mendapat sorotan. Beranda menyimpan pilihan terakhir sampai latihan ditutup lewat **Selesai** atau penanda dihapus. Saat dibuka lagi, **Dengar** memulai dari awal pilihan. Penanda versi lama dibuka dalam mode satu ayat.

## Mendengar dan menirukan

Di layar kecil, buka **Ulang dan jeda**. Di layar besar, pengaturan tersedia langsung. Latihan baru dimulai dengan satu bacaan per ayat, satu putaran dan tanpa jeda tambahan.

| Pengaturan | Cara memakai |
| --- | --- |
| Tiap ayat | Pilih 1, 2, 3, 5 atau 10 bacaan. Saat berlatih satu ayat, gunakan tombol angka. |
| Jeda meniru | Pilih 3, 5, 10, 15, 20 atau 30 detik. Pilihan Sesuai ayat memakai selisih waktu akhir dan awal ayat dalam milidetik. Angka detik di layar dibulatkan ke atas. |
| Tunggu saya | Pemutar menunggu tanpa batas waktu. Ketuk Lanjut untuk bacaan berikutnya atau Sudah setelah bacaan terakhir. |
| Semua | Untuk beberapa ayat, pilih 1, 3, 5 atau 10 putaran seluruh bagian. |

Misalnya, pilih Al-Ikhlas 2–3, dua bacaan per ayat, jeda lima detik dan satu putaran. Urutannya **2, 2, 3, 3**. Setelah setiap bacaan, termasuk bacaan terakhir, anak mendapat lima detik untuk meniru. Seluruh ayat ditandai kuning selama giliran anak. Ketuk angka detik untuk menahan waktu dan ketuk lagi untuk melanjutkan. Tombol kuning mengakhiri jeda lebih awal. Saat qari membaca, angka di tombol Jeda mengacu pada pengulangan ayat jika aktif, atau pada putaran seluruh bagian.

Mengubah pengaturan saat berlatih menghentikan suara dan membawa pemutar ke awal ayat yang sedang dilatih. Ketuk **Dengar** untuk memulai lagi. Panah, panel pemilihan ayat, panduan suara dan perpindahan halaman membatalkan kelanjutan otomatis yang tertunda. Jumlah bacaan per ayat dan durasi jeda dipertahankan saat berpindah pilihan dalam satu sesi surah. Memuat ulang halaman mengembalikan pengaturan awal.

Di **Bantuan baca dan arti**, pendamping dapat mematikan **Sorot bacaan**, mengutamakan tulisan Latin, atau menampilkan arti. **Mode fokus** mempertahankan tulisan Arab dan kontrol pemutar. Jika perangkat memakai pengurangan gerak, latar kuning berpindah per kata tanpa sapuan. Pengelompokan warna yang dipilih kembali setelah pemutaran selesai.

## Sumber dan batas ketepatan

- Rekaman memakai [Mahmoud Khalil Al-Husary, Murattal](https://qul.tarteel.ai/resources/recitation/mahmoud-khaleel-al-husary-murattal), riwayat Hafs, nomor rekaman 6 di QUL/Tarteel. Aplikasi tetap mengambil MP3 dari alamat penyimpanan semula sehingga tilawah memerlukan internet.
- [Format segmen QUL](https://qul.tarteel.ai/docs/with-segments) memuat nomor kata, waktu mulai dan waktu akhir dalam milidetik. Lihat [data Al-Ikhlas](https://qul.tarteel.ai/surah_audio_files/6/segments.json?chapter_id=112). Aplikasi memakai posisi audio dalam satu surah. Sorotan tidak maju ketika audio berhenti dan tidak memilih kata berikutnya selama jeda antarkata.
- Waktu tersedia per kata. Di dalam kata, lebar sapuan mengikuti persentase durasi yang sudah berjalan. Panjang bunyi tiap huruf dan hukum tajwid tidak diukur. Gunakan suara qari sebagai acuan pelafalan.
- Berkas [EQuran.id yang tersedia di proyek](../src/features/quran/fixtures/juz-amma.equran.json) tetap menjadi sumber Arab, Latin, dan terjemahan. Tanda berhenti atau sujud yang berdiri sendiri tidak mendapat nomor kata. Tidak ada teks ayat yang disalin dari respons penanda waktu.

## Menyelaraskan dua tulisan

Pada 327 ayat, jumlah potongan Latin yang dipisah spasi berbeda dari jumlah segmen suara. Pada Al-Ikhlas ayat 1, dua kata Arab dibaca sebagai rangkaian Latin **huwallāhu**. Sorotan berganti dari **huwa** ke **llāhu** tepat pada 2.113 milidetik tanpa menyisipkan spasi. Di ayat 3, **wa lam** disorot sebagai satu unit.

[Peta posisi](../src/features/quran/fixtures/juz-amma.latin-offsets.json) memuat batas akhir potongan Latin sebelum kata terakhir. Indeks mulai dari nol dan mengikuti `String.slice` JavaScript. Batas ditentukan dengan mencocokkan ejaan Latin yang tersedia dengan urutan kata pada [rujukan quran-json 3.1.2](../src/features/quran/fixtures/juz-amma.transliteration.quran-json.json), termasuk pemisahan pada tanda hubung dan pemeriksaan bacaan yang menyatu. Rujukan itu mencantumkan Tanzil.net dan CC BY-SA 4.0. Peta hanya menyimpan angka dan identitas versi teks.

Bila edisi berubah, tinjau ulang batas setiap ayat yang berubah sebelum memperbarui `contentSha256`. Peta dengan identitas versi yang berbeda tidak dipakai. Bila potongan Arab tidak cocok dengan jumlah segmen, ayat tetap dapat dibaca dan didengarkan tanpa sorotan. Bila hanya pemetaan Latin yang tidak cocok, sorotan Arab tetap bekerja.

## Verifikasi dan pemeliharaan

Pada 19 Desember, data `segments` untuk surah 78–114 digabungkan berdasarkan kunci ayat. Alamat `fileUrl` dan `publishedUrl` diperiksa terhadap jalur rekaman Husary di QUL. Durasi MP3 diukur dengan FFprobe. SHA-256 setiap berkas referensi cocok dengan [manifes unggahan untuk 37 MP3](audio/mahmoud-khalil-al-hosary.qul-tarteel.juz-amma.json). Waktu awal dan akhir ayat diperbarui bersama segmen kata karena 455 ayat memiliki bagian kata di luar batas lama.

[Prosedur impor](../datasets/quran/README.md#husary-full-surah-timing-activation) menghasilkan [laporan](audio/mahmoud-khalil-al-hosary.qul-tarteel.juz-amma.timings.json) dan [data pemutar](../src/features/quran/fixtures/juz-amma.audio-timings.json) yang identik. Jalankan `npm test` setelah perubahan. Tes memeriksa urutan, durasi, kecocokan dengan data teks, jeda, pengulangan, pergantian ayat dan pemulihan setelah gangguan suara.

Di layar kecil, posisi halaman mengikuti kata yang keluar dari area baca. Menggulir sendiri menghentikan penyesuaian itu hingga pemutaran dilanjutkan. Jika kedua tulisan tidak muat sekaligus, tulisan yang dipilih sebagai fokus didahulukan. Pengujian teknis dan contoh pemutaran tidak mencakup penilaian setiap kata oleh guru Al-Qur’an.
