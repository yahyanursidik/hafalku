# Pemeriksaan teknis antarmuka Hafalan Juz Amma

19 Desember 2026 · Pendamping [audit untuk PAUD dan SD awal](audit-paud.md)

## Bukti interaksi

| Kontrol yang dicoba | Hasil | Cara pemeriksaan |
| --- | --- | --- |
| Logo, Beranda, Surah, Hijaiyah, Bermain | Empat halaman anak dapat dicapai. Logo dan Beranda membuka halaman awal. | Peramban dan tes rute |
| Logo Hafalan Juz Amma dan favicon | Logo horizontal membawa pengguna dari Hijaiyah ke beranda. Pada 28 lebar dari 320 hingga 1440 piksel, logo, navigasi dan Panduan tetap terpisah. Pada lebar 320 piksel, tombol Hentikan masih berjarak 8 piksel dari logo. Logo utama tampil di atas Selesai berlatih. Dua PNG dan favicon dalam hasil build identik dengan lampiran pemilik. | Pratinjau produksi, App, LearningFlow, learning-assets dan perbandingan berkas |
| Mulai Al-Ikhlas, Lanjut, Hapus penanda ayat | Membuka ayat pertama, memulihkan ayat kedua dalam tes, dan kembali ke awal sesudah penghapusan. | Peramban dan LearningFlow |
| Panduan, Hentikan, Dengar | Panduan mengambil alih suara. Membuka rute lain menghentikan klip. | Peramban dan LearningFlow |
| Semua surah, 3–7 ayat, Semua | 37 surah, lalu 12 hasil pendek, kemudian 37 lagi. | Peramban |
| Cari surah, Hapus pencarian, Lihat semua surah | 112 menemukan Al-Ikhlas. Pencarian yang tidak cocok menawarkan pemulihan dan mengembalikan fokus. | Peramban dan SurahList |
| Ikon suara, buka surah, daftar surah | Cuplikan ayat pertama memakai batas waktu sumber. Tautan membuka pemutar dan dapat kembali ke daftar. | Peramban dan LearningFlow |
| Dengar, Jeda, Dengar lagi | Pemutar kembali ke keadaan selesai sesudah setiap putaran Al-Ikhlas ayat satu, termasuk putaran kedua. | Peramban dan QuranAudioPlayer |
| 1 ayat, 2 ayat, 3 ayat | Pengujian atas 37 surah memastikan 564 ayat tampil berurutan tepat satu kali pada setiap ukuran. Al-Ikhlas berakhir dengan ayat 4 setelah 1–3. Al-Bayyinah berakhir dengan 7–8 setelah 4–6. | Peramban dan groups |
| Surah penuh, Atur, Selesai | Al-Ikhlas diputar dari ayat 1 sampai 4. Panah kanan nonaktif di akhir. Atur menjeda dan kembali ke pilihan. An-Naba’ memuat 40 ayat. | Peramban, groups dan MemorizationPlayer |
| Pilih ayat, Terapkan, Batal | Pada An-Naba’ 3–7, lima ayat tampil dan pilihan tetap sama setelah halaman dimuat ulang atau dibuka lewat beranda. Ayat 40 bisa dipilih sendiri. Tautan dengan batas terbalik menawarkan perbaikan. Pengujian mencakup batas waktu 7.174 rentang. | Peramban, groups, MemorizationPlayer dan LearningFlow |
| Panah dan pengulangan sebagian | Pada Al-Ikhlas 2–3, putaran kedua kembali ke ayat 2. Panah berpindah satu ayat dan berhenti di kedua batas. Tombol Dari awal membuka kembali ayat 2–3. | Peramban dan MemorizationPlayer |
| Pemutar di layar pendek | Pada 320 × 568, pengulangan tetap terjangkau di atas pemutar. Pada 24 lebar dari 320 sampai 1280 piksel, dua mode baru tidak meluap dan target sentuh terkecil berukuran 44 piksel CSS. | Pratinjau produksi |
| Pemutar mendatar | Pada 740 × 360, tulisan Arab dan Latin yang disorot terlihat di atas satu baris kontrol. Label Dengar lagi sempat terpotong pada lebar 560 dan 568 piksel. Setelah tombol diperlebar, pengukuran ulang pada 12 lebar dari 560 hingga 932 piksel dengan tinggi 320 piksel tidak menemukan label terpotong. | Pratinjau produksi |
| Ulangi 3 kali, Jeda, Lanjut | Sorotan berpindah mengikuti ayat. Pada Al-Ikhlas 1–2, pengulangan kembali ke ayat pertama. Nomor putaran terlihat di tombol Jeda. Memuat ulang atau melanjutkan dari beranda mengembalikan 3–4 saat pasangan itu dipilih. | Peramban, MemorizationPlayer dan LearningFlow |
| Nomor ayat dan bilah pemutar | Nomor di kanan menghemat ruang vertikal. Di 390 × 844, Al-Ikhlas 1–3 dan Latin terlihat bersama. Pada 320 × 640, tiap kata yang disorot tampil di atas tombol Jeda. Pada 22 lebar layar, Al-Ikhlas 1–3 dan Al-Bayyinah 4–6 dengan Latin besar serta arti tidak meluap dan sasaran sentuh minimal 44 piksel. | Pratinjau produksi |
| Sorot bacaan | Pada Al-Ikhlas ayat 1, kedua tulisan berhenti pada posisi 18,39% di kata kedua. Mematikan lalu menyalakan sorotan mempertahankan posisi. Setelah pemutaran selesai, sorotan hilang. | Pratinjau build produksi dan MemorizationPlayer |
| Kata yang bersambung, pengulangan dan ayat panjang | Pergantian sorotan di tengah huwallāhu mempertahankan ejaan. Ulangan Al-Ikhlas ayat 2 kembali ke kata pertama. Awal Al-Bayyinah ayat 8 dalam dua tulisan muncul bersama pada 320 × 700. Gulir manual menghentikan penyesuaian posisi. | Peramban, wordSync dan MemorizationPlayer |
| Ilustrasi dan tanda pengenal | Figur anak, burung, sapi dan kuda tetap ada tanpa mata, hidung atau mulut. Bagian bawah hanya menampilkan logo. Nama tersedia bagi pembaca layar. Berkas SVG identik dengan lampiran. | Inspeksi aset, peramban, perbandingan berkas dan App |
| 1×, 3×, 5×, 10× | Jumlah yang dipilih ditandai. Tes 3× menghitung tiga pemutaran dan tiga penghentian. | Peramban dan QuranAudioPlayer |
| Ulang dan jeda | Untuk Al-Ikhlas 1–2, pilihan dua bacaan tiap ayat dan jeda sepuluh detik menghasilkan urutan 1, 1, 2, 2. Tombol terakhir bertuliskan Sudah. Dalam tes, dua ayat, dua bacaan dan tiga putaran menghasilkan 12 bacaan serta 12 jeda. | Peramban, playback dan MemorizationPlayer |
| Sesuai ayat, Tunggu saya, hitung mundur | Waktu meniru ayat 2 mengikuti rekaman 4.480 milidetik. Sesudah ditahan pada 1.525 milidetik, hitung mundur menyisakan 2.955 milidetik. Tunggu saya tetap menunggu hingga ada tindakan. | Peramban dan tes waktu playback |
| Navigasi dalam jeda | Berpindah ayat, mengubah pengaturan, membuka pilihan, menjalankan panduan, keluar atau mengalami gangguan audio tidak membuat bacaan lama diputar kembali secara otomatis. | Peramban, playback dan MemorizationPlayer |
| Tampilan saat giliran anak | Pengaturan dan tombol Dengar terlihat bersama di 320 × 568. Ayat 2 Al-Ikhlas terlihat utuh saat hitung mundur ditahan. Pengukuran pada 24 lebar layar dan 12 lebar mendatar tidak menemukan label tombol terpotong atau gulir horizontal. Sasaran sentuh terkecil berukuran 44 piksel CSS. | Pratinjau produksi |
| Berikutnya, Sebelumnya, Selesai, Dari awal | Posisi berpindah, tidak bisa mundur di awal, layar selesai tidak memuat pemutar. | Peramban dan LearningFlow |
| Fokus Arab, Fokus Latin, Latin besar, Tampilkan arti, Kelompok warna | Pilihan mengubah tata baca sesuai label. Hasil render 564 ayat dibandingkan karakter demi karakter. | Peramban, MemorizationPlayer dan VerseDisplay |
| Mode fokus, Keluar fokus | Latin dan arti tersembunyi ketika fokus. Pilihan sebelumnya kembali setelah keluar. | Peramban dan LearningFlow |
| Pilih huruf, Dengar, panah, Kembali ke Alif | Bentuk, nama, suara dan tanda pilihan berubah bersama. Sesudah Lam-alif tersedia jalan kembali ke awal. | Peramban dan HijaiyahPage |
| Sumber materi dan catatan pelafalan | Panel membuka penjelasan dan tautan rujukan. Tes memeriksa alamat Madinah Arabic. | HijaiyahPage |
| Gambar, Hijaiyah, Dengarkan, Lihat contoh | Mengganti jenis mengatur ulang soal. Kegagalan suara memunculkan bantuan visual. | Peramban dan PlayPage |
| Jawaban, suku kata, Lanjut, Selesai, Main lagi | Pilihan yang keliru bisa diperbaiki. Tombol ro dan ti bisa diketuk. Tiga tebakan menuju istirahat dan mulai ulang kembali ke soal satu. | Peramban dan PlayPage |

## Gerbang pemeriksaan

### 1. Persyaratan utama

| Aturan | Status | Bukti |
| --- | --- | --- |
| R-02 | PASS | Label, bantuan, dan judul rujukan tidak memuat tanda pisah panjang. Teks sumber ayat dipertahankan. |
| R-03 | PASS | Beranda diuji pada lebar 320, 360, 375, 390, 412, 430, 479, 520, 580, 599, 600, 680, 767, 768, 800, 840, 920, 940, 980, 1010, 1100 dan 1280 piksel. Lebar dokumen sama dengan lebar layar. |
| R-17 | PASS | Angka surah dan ayat berasal dari data Juz Amma. Penunjuk putaran dihitung dari soal yang ditampilkan. |
| R-18 | PASS | Tidak ada testimoni. |
| R-23 | PASS | Permintaan mencakup perbaikan ikon, aset dan ilustrasi. Empat WebP lokal, lambang buku dan ikon SVG dapat diperiksa di proyek. |
| R-24 | PASS | Semua tujuan menu terdaftar di AppRoutes. Halaman surah juga menandai menu Surah aktif. |
| R-25 | PASS | Kontras isi 11,42∶1, tombol utama 5,46∶1, ayat 13,71∶1 dan judul tiga pilihan 6,17, 5,96 serta 6,58∶1. Kontras sapuan kuning 6,19∶1 pada bagian yang sudah dibaca dan 12,13∶1 pada bagian berikutnya. Komposisi di atas langit ditinjau secara visual. |
| R-26 | PASS | Tombol menjalankan aksi, tautan memiliki tujuan, dan panel bantuan dapat dibuka serta ditutup. Lihat tabel interaksi. |
| R-27 | PASS | Ada pencarian kosong, status memuat, jeda, pesan gagal, contoh visual saat klip permainan gagal, dan pilihan mencoba kembali. |
| R-28 | PASS | Bantuan membahas tindakan pendamping saat belajar, cara memakai audio, dan penanda bersama. |
| R-32 | PASS | Tab dari area utama mencapai Mulai Al-Ikhlas. Garis fokus ungu selebar 3 piksel terlihat. Judul huruf memperoleh fokus saat kartu dipilih. |
| R-33 | PASS | Komponen React, CSS dan rute berada di sumber proyek. Tidak ada penyisipan antarmuka pascabuild. |
| R-34 | PASS | Satu tema terang. Font Latin dan Arab disajikan dari aplikasi. |
| R-35 | PASS | Lint, dua pemeriksaan tipe, 98 tes, build, serta pemeriksaan selisih Git lulus. Tidak ada galat atau peringatan konsol pada pengujian kelompok, surah penuh dan rentang di pratinjau produksi. |
| R-36 | PASS | Tidak ada skor efektivitas, klaim sertifikasi atau angka performa rekaan. Web Vitals lapangan belum diukur. |
| R-37 | PASS | Arah yang ditetapkan sebelum pengerjaan berupa buku cerita bergambar dengan kegiatan mendengar, mengikuti dan mencocokkan. |
| R-38 | PASS | Aktivitas menggunakan berkas yang tersedia. Suara sintetis dibedakan dari tilawah pada bantuan pendamping. |
| R-39 | PASS | Kontrol utama berupa tombol, tautan, masukan pencarian dan panel bawaan. Target terkecil yang terukur 44 piksel CSS pada tombol pengulangan. Status pilihan dan kontrol nonaktif ditandai. |
| R-40 | PASS | Gambar utama menggunakan picture, dimensi eksplisit dan prioritas tinggi. Ikon serta ilustrasi memiliki ruang yang dicadangkan. Tidak ada skrip pihak ketiga di kepala dokumen. |

### 2. Alasan pilihan visual

| Aturan | Status | Bukti |
| --- | --- | --- |
| R-01 | PASS | Latar menggunakan warna rata. Langit dan bukit menyatu dalam lukisan taman. |
| R-04 | PASS | Rumah, buku, balok dan pengendali permainan menandai tujuan. Ikon suara, kaca pembesar dan panah menunjukkan fungsi tombol. |
| R-06 | PASS | Baloo 2 untuk bentuk judul membulat, Nunito untuk petunjuk singkat dan Amiri Quran untuk tanda baca Arab. Penyesuaian metrik hanya berlaku untuk bentuk huruf tunggal. |
| R-07 | PASS | Latar bersih menjaga titik huruf mudah dibedakan. |
| R-08 | PASS | Panah menandai tujuan yang bisa dibuka dan perpindahan ayat atau huruf. |
| R-09 | PASS | Tiga angka di permainan berubah menjadi centang mengikuti soal. Tidak ada lencana promosi. |
| R-10 | PASS | Latar navigasi padat menjaga keterbacaan saat halaman bergulir. |
| R-12 | PASS | Tepi bawah pendek memperjelas bidang yang bisa diketuk. |
| R-13 | PASS | Penanda fokus dan pilihan menggunakan garis serta tanda centang tanpa cahaya dekoratif. |
| R-14 | PASS | Tiga jalur kegiatan setara. Kartu huruf dan pilihan jawaban menggunakan ukuran yang sama agar mudah dibandingkan. |
| R-19 | PASS | Umpan balik gerak dibatasi pada interaksi. Preferensi pengurangan gerak mematikan transisi dan mengganti sapuan dengan sorotan tetap pada satu kata. Mode warna paksa memakai garis tepi. |
| R-22 | PASS | Anak membaca bersama di taman. Gambar benda menjadi bahan pertanyaan dan jawaban. |

### 3. Suasana

- PASS · Energi 2, ritme 2, gerak 1 ditetapkan di awal.
- PASS · Warna lebih beragam di pilihan aktivitas. Pemutar memakai latar tenang dan gerak singkat hanya saat interaksi.
- PASS · Fokus tiap halaman adalah tombol mulai, pilihan surah, bentuk huruf, teks ayat atau contoh yang dicari.
- PASS · Jarak antarkegiatan, ruang untuk harakat serta ruang aman di atas navigasi bawah dipisahkan.
- PASS · Hijau kebiruan menandai tindakan utama. Kuning hangat menandai langkah aktif permainan.
- PASS · Huruf membulat pada logo Hafalan Juz Amma selaras dengan judul. Ikon buku tetap menandai menu Surah.
- PASS · Hambatan membaca dan kebutuhan audio dipetakan sebelum penggantian antarmuka.

### 4. Mutu pengerjaan

| Aturan | Status | Bukti |
| --- | --- | --- |
| C-1 | PASS | Warna, posisi tombol dan tipografi punya fungsi yang dijabarkan di bagian 2. |
| C-2 | PASS | Alur lengkap dan keadaan gagal diuji di peramban atau tes otomatis sesuai tabel. |
| C-3 | PASS | Bantuan pendamping dilipat agar anak dapat langsung memilih tugas. |
| C-4 | PASS | Layar kecil, tablet, desktop, navigasi papan ketik dan pemulihan kegagalan suara permainan diperiksa. |
| C-5 | PASS | Hasil tes perangkat lunak dipisahkan dari evaluasi anak dan guru yang masih diperlukan. |
| R-05 | PASS | Penanda ayat, tiga kegiatan dan tiga surah merupakan pintu langsung ke latihan. |
| R-11 | PASS | Ikon dengar berbentuk lingkaran, tombol beradius 14–18 piksel dan bidang utama 20–30 piksel. |
| R-15 | PASS | Tindakan spesifik mencakup Mulai Al-Ikhlas, Dengar Ba, Lihat contoh dan Dari awal. |
| R-16 | PASS | Petunjuk menggunakan kata kerja Indonesia yang sesuai dengan tindakan. |
| R-20 | PASS | Balok hijaiyah, qari, tampilan ayat dan susunan huruf dari kanan memberi identitas Hafalan Juz Amma. |
| R-21 | PASS | Latar kertas terang membantu menjaga kontras tulisan Arab. |
| R-29 | PASS | Biru tua, hijau kebiruan dan putih hangat menjadi dasar. Warna tambahan membedakan tiga kegiatan, empat kelompok visual kartu, dan kelompok kata. |
| R-30 | PASS | Ikon dibuat dalam SVG dan ilustrasi dibuat khusus untuk Hafalan Juz Amma. |
| R-31 | PASS | Alasan pemilihan bentuk, ukuran, letak, warna, navigasi dan gerak dicatat di bagian 2 dan 3. |

## Batas pemeriksaan

Pemeriksaan dilakukan di peramban dalam aplikasi dan lingkungan tes lokal. Pengujian langsung pada perangkat fisik, pembaca layar, sesi bersama anak, dan validasi pelafalan oleh guru belum dilakukan. Konten tilawah tetap mengikuti manifes verifikasi proyek. Pratinjau akhir belum diterbitkan ke layanan publik.
