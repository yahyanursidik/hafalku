# Suara belajar Hafalan Juz Amma

Berkas MP3 di sini dibuat secara lokal dengan Piper 1.9.2 dan dikodekan dengan FFmpeg pada 24 kHz mono. Aplikasi tidak mengirim permintaan ke mesin sintesis suara saat dipakai. Tidak ada rekaman anak. Semua 62 berkas hanya untuk kegiatan pengenalan, instruksi, dan umpan balik.

## Nama huruf

Folder `huruf` memuat 28 nama huruf dan dua contoh tambahan. Nama berkas mengikuti `id` pada `src/features/hijaiyah/letters.ts`. Nama huruf dilafalkan melalui [suara Kareem bahasa Arab](https://huggingface.co/rhasspy/piper-voices/blob/main/ar/ar_JO/kareem/medium/MODEL_CARD) dari [data AliMokhammad](https://github.com/AliMokhammad/arabicttstrain). Nama dipisahkan dari kalimat pengantar, dipotong di sela suara dan dinormalkan. Contoh Lam-alif menggabungkan nama Lam dan Alif. Minta guru memeriksa setiap contoh sebelum dipakai sebagai acuan pelafalan formal, khususnya pasangan bunyi yang berdekatan.

## Bahasa Indonesia

Folder `id` memuat sembilan kata, 14 suku kata unik, enam panduan, serta tiga respons untuk permainan. Urutan sembilan kata mengikuti gambar `kata.webp`. Lihat `src/features/play/words.ts` bila mengganti gambar atau audio.

Suara berasal dari [Piper news_tts bahasa Indonesia](https://huggingface.co/rhasspy/piper-voices/blob/main/id/id_ID/news_tts/medium/MODEL_CARD). Kartu model mencantumkan [korpus berita s-sakti](https://github.com/s-sakti/data_indsp_news_tts) dengan [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Tinjau hak penggunaan keluaran suara sebelum distribusi komersial. Rekaman pendamping yang disetujui dapat menggantikan setiap klip dengan nama berkas yang sama.

## Tilawah

Tilawah tetap memakai pemutar terpisah dan tautan MP3 qari dari manifes `juz-amma.audio-timings.json`. Jangan mengisi kekosongan tilawah dengan suara sintetis. Setelah mengganti klip belajar, jalankan tes dan dengarkan satu per satu untuk memeriksa bunyi awal, akhir, pelafalan, dan kesesuaian tombol.
