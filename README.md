# Presensi Tahsin Sekawan 6

Website publik, hanya baca. Data diambil dari satu dokumen Google, tanpa database dan tanpa login.

## Struktur

    index.html                  halaman + pemulih tema
    server/document.js          proxy (LINK DOKUMEN ADA DI SINI)
    api/document.js             adapter Vercel
    functions/api/document.js   adapter Cloudflare Pages
    vite.config.ts              proxy untuk dev/preview lokal
    src/lib/parseDocx.ts        pembaca tabel dan kalkulasi
    src/useAttendance.ts        ambil data, refresh, pesan error
    src/components/             tabel dan kotak rekap
    src/App.tsx, styles.css     tampilan

## Menjalankan

    npm install
    npm run dev

## Konfigurasi link dokumen

1. Di Drive: Bagikan → "Siapa saja yang memiliki link" → Pelihat. Jangan nonaktifkan unduhan.
2. Ganti `DEFAULT_DOC_URL` di `server/document.js`, atau isi environment variable `DOC_URL` di hosting.
3. File .docx di Drive maupun Google Docs asli sama-sama dicoba. Jika Anda mengonversi file ke Google Docs, link-nya berubah, jadi perbarui konfigurasi.

## Deploy

Website ini butuh `/api/document` (Google tidak mengizinkan browser mengambil file langsung karena CORS).
Hosting statis saja tidak cukup.

- **Vercel:** impor repo, preset Vite. Selesai.
- **Cloudflare Pages:** build `npm run build`, output `dist`.
- **Grok Build:** unggah proyek lalu minta: "Buat server route GET /api/document memakai handleDocument() dari
  server/document.js. Jangan ubah src/lib/parseDocx.ts." Dukungan server route di Grok Build belum saya verifikasi.
  Jika tidak tersedia, ekspor ke GitHub lalu deploy di Vercel.

## Aturan pembacaan

- Yang diproses: tabel pertama berkolom "Nama" sebelum pemisah halaman pertama.
- Kolom presensi: kolom bertanggal atau di bawah header "Tanggal". Kolom No, Nama, Jumlah/Ket tidak dihitung.
- Jika satu tanggal punya dua sub-kolom (mis. M dan S), masing-masing dihitung sendiri.
- ✓ ✔ √ = Hadir, I = Izin, S = Sakit, A = Alpa (huruf kecil juga diterima).
- Isi lain (mis. "✓✓", "H", "-") tidak dihitung dan diberi peringatan.
- Baris tanpa nama dan tanpa isian ditampilkan di tabel, tanpa kotak rekap.

## Batasan

- Dokumen Word tidak menyimpan posisi halaman secara pasti. Pemisah halaman/section eksplisit dipatuhi.
  Letakkan tabel presensi di halaman 1 dan beri page break sebelum konten halaman berikutnya.
- Simbol yang dibuat sebagai gambar atau bentuk (shape) tidak dihitung dan ditandai tidak dikenal.
- Warna sel, lebar kolom, dan jenis huruf asli tidak ditiru.
- Seluruh isi file .docx terkirim ke browser melalui `/api/document`, termasuk halaman lain. Jangan taruh data rahasia di dokumen itu.
