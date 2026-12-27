# Konteks Project

## Status
- Stage 0 disetujui. M1.1: 1.1a selesai; 1.1b (skema v1, repository, unit test) menunggu uji pengguna.
- Berikutnya: 1.1c (Project, poster, Dashboard), 1.1d (backup, restore). Branch: m1.1-fondasi.
- Setelah M1.1: P1 (prototipe editor), lalu M1.2.

## Keputusan
- React + TypeScript + Vite + React Router (hash). Dexie/IndexedDB mulai 1.1b.
- Naskah = sumber utama; Scene penghubung modul; adegan terhapus berstatus "terlepas".
- CSS Modules + design tokens; UI bahasa Indonesia, istilah film bahasa Inggris.
- Dependency dipasang saat dibutuhkan, versi persis.

## Aturan AI coding
1. Ubah hanya file dalam daftar milestone; selain itu minta persetujuan (file, alasan, dampak).
2. package.json, skema database, router, dan tokens hanya diubah jika tercantum.
3. Tanpa refactor, format ulang, atau upgrade sambil lewat.
4. Dependency baru: alasan, versi, lisensi, persetujuan.
5. Bug di luar scope dilaporkan, tidak diperbaiki diam-diam.
6. Pakai isi file terbaru dari pengguna, bukan ingatan.
7. Bedakan yang sudah diuji dan belum.
