# Changelog

## [Unreleased]

- Memisahkan validasi konfigurasi database dari validasi masukan pengguna. API baca dan pemeriksaan kesehatan memakai koneksi Neon yang sama, termasuk saat integrasi menyediakan nama variabel alternatif.
- Mengganti nama aplikasi menjadi Hafalan Juz Amma. Setiap halaman memperoleh judul, deskripsi, alamat kanonis, data terstruktur, dan kartu berbagi dengan logo baru. Build juga menghasilkan peta situs, robots.txt, dan ikon layar utama.
- Memasang logo Hafalan Juz Amma di navigasi dan layar selesai hafalan. Tab peramban memakai favicon empat ukuran dari pemilik aplikasi. Logo Yahya Nursidik tetap tampil sendiri di bagian bawah.
- Menambahkan pengulangan tiap ayat secara terpisah dari pengulangan seluruh pilihan. Jeda meniru bisa mengikuti panjang ayat, menggunakan durasi tertentu, atau menunggu anak siap. Pemutar menandai giliran anak dan menyediakan tombol untuk menahan waktu atau lanjut lebih awal.
- Menambahkan **Surah penuh** dan **Pilih ayat**. Anak bisa mendengar satu surah atau mengulang rentang pilihan, berpindah satu ayat di dalamnya, dan membuka pilihan yang sama dari beranda atau tautan. Panduan suara menjelaskan kedua pilihan.
- Menyelaraskan sorotan Arab dan Latin dengan 2.308 segmen kata pada 564 ayat Juz Amma. Pemutar mengikuti jeda dan pengulangan, menyediakan sakelar sorotan, dan menghormati pengaturan pengurangan gerak.
- Menyesuaikan figur anak, burung, sapi, dan kuda tanpa mata, hidung, dan mulut. Petunjuk suara permainan mengikuti ikon kaca pembesar.
- Menambahkan pilihan 1, 2, atau 3 ayat untuk didengarkan dan diulang bersama. Panah, nomor ayat, sorotan, tautan, penanda beranda dan panduan suara mengikuti pilihan.
- Menampilkan hanya logo Yahya Nursidik di bagian bawah setiap halaman belajar.
- Mendesain ulang beranda dan navigasi anak dengan ilustrasi layar lebar dan ponsel, panduan suara serta penanda ayat lokal.
- Menambahkan 30 contoh nama huruf dan gabungan, dua permainan tiga soal, sembilan gambar benda, dan latihan suku kata Indonesia.
- Menambahkan cuplikan ayat pertama dan filter surah pendek, menyederhanakan kontrol hafalan, dan memperbaiki batas pemutaran berulang.
- Mematikan telemetri Refine dan menambahkan pengujian kesesuaian teks tampilan untuk 564 ayat.
- Memperbarui runtime ke Node.js 26, React 19, React Router 8, Vite 8, TypeScript 7, ESLint 10, dan Vitest 5.
- Memigrasikan enam fungsi Vercel ke Fetch API serta memperbarui Neon, Drizzle, SDK S3, dan Zod.
- Memulihkan dua snapshot Drizzle agar generator mengenali skema lama tanpa membuat ulang tabel.
- Memisahkan data Juz Amma dari bundel aplikasi dan mempertahankan dukungan browser sebelumnya.
- Memisahkan laporan simulasi unggahan audio dari hasil unggahan dan menolak simulasi sebagai sumber verifikasi.

## [0.2.0] - 2026-10-08

### Added
- Halaman `/hijaiyah`: 28 huruf dasar, Hamzah dan gabungan Lam-alif.
- Nama Arab, pelafalan nama dalam Latin, penjelasan bentuk, dan rujukan materi.
- Pilihan huruf berurutan, navigasi keyboard, serta akses dari beranda dan menu utama.
- Pencarian surah Juz Amma berdasarkan nama, nomor, atau arti.

### Improved
- Empat warna pastel yang konsisten antara kartu dan panel huruf terpilih.
- Grid huruf fleksibel mengikuti lebar panel, termasuk layar ponsel 320–430px.
- Metrik font khusus hijaiyah dan ruang glyph terpisah agar ekor huruf tidak menimpa label.
- Latin besar secara default pada pemutar hafalan, kelompok kontrol yang lebih jelas, dan navigasi ayat lebih ringkas.
- Tata letak daftar surah dan navigasi seluler.

### Notes
- Warna hijaiyah adalah bantuan visual, bukan klasifikasi makhraj atau tajwid.
- Pelafalan hijaiyah masih tertulis; rilis ini tidak menambah audio hijaiyah.
- Tidak mengubah teks/dataset Quran, backend, atau file font Quran.
- Perubahan metrik font hanya berlaku pada tampilan hijaiyah, memakai file font lokal yang sama.
- Versi aplikasi menggunakan SemVer. Fitur baru naik dari `0.1.0` ke `0.2.0`; tag rilis: `v0.2.0`.
- Versi dataset Quran tetap terpisah dan tidak berubah dalam rilis aplikasi ini.

### Verification
- Lint, frontend/backend typecheck, 44 tes, dan production build.
- Pemeriksaan browser pada lebar 320, 375, 414, 768, dan 1280 px: tidak ada overflow horizontal.
- Huruf ber-ekor (termasuk Ghain) tetap berada di ruang glyph; label kartu memiliki jarak terpisah.
- Build masih memberi peringatan ukuran bundle JavaScript di atas 500 kB, tanpa kegagalan build.

## [0.1.0]

- Fondasi aplikasi mencakup pembelajaran Juz Amma, pemutar hafalan, dan antarmuka ramah anak.
- Font Quran lokal untuk konsistensi huruf dan tanda baca lintas perangkat.
