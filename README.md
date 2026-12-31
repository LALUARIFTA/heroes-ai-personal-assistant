# Heroes AI Personal Assistant

Dibuat oleh [Lalu Arif Trasna Ashari](https://github.com/LALUARIFTA) · [Portofolio](https://porto.laluarif.site/)

Template dashboard frontend untuk mengelola direktori AI tools, proyek, dokumen, tim, dan otomasi. Tampilan responsif, dengan tema terang/gelap dan grafik yang ikut berubah saat data diedit.

**[Buka demo publik](https://laluarifta.github.io/heroes-ai-personal-assistant/)** · **[Gunakan template ini](https://github.com/LALUARIFTA/heroes-ai-personal-assistant/generate)**

![Preview dashboard Heroes AI: kartu rekomendasi, grafik performa, dan direktori AI tools](docs/images/dashboard-preview.png)

## Jalankan secara lokal

Butuh Node.js 22.12+ dan npm. Buat repo dari **Use this template**, lalu clone repo tersebut dan jalankan:

```sh
npm ci
npm run dev
```

Buka `http://localhost:5173`. Untuk memeriksa versi produksi, jalankan `npm run build` lalu `npm run preview`. Hasil build ada di `dist/`.

## Struktur dan kustomisasi

```text
frontend/
├── index.html                    # Kerangka halaman dashboard
└── src/
    ├── data/demo-state.js         # Profil, AI tools, dan data contoh
    ├── features/dashboard/       # Dashboard, konfigurasi tabel/form, ikon, dan grafik
    └── styles/dashboard.css      # Gaya dashboard dan animasi
docs/images/                     # Gambar preview README
.github/workflows/pages.yml      # Build dan deploy GitHub Pages
```

Ubah data awal di `frontend/src/data/demo-state.js` dan palet warna di `tailwind.config.js`. Setelah mengubah data contoh, gunakan **Reset Data Default** dari menu profil untuk memuatnya lagi di browser yang sudah menyimpan data.

Demo ini tidak memerlukan akun, API key, atau backend. Perubahan data hanya disimpan di browser lewat `localStorage`. Tidak ada pemanggilan model AI, autentikasi, atau eksekusi otomasi. Foto contoh dimuat dari Unsplash; font, ikon, grafik, dan CSS dibundel bersama situs.

## Deploy salinan ke GitHub Pages

Di repo salinan, buka **Settings → Pages**, pilih **GitHub Actions** sebagai sumber, lalu jalankan workflow **Deploy GitHub Pages** dari tab **Actions** atau push ke `main`. Setelah deploy selesai, URL muncul di **Settings → Pages**. Folder `dist/` juga bisa dipublikasikan di hosting statis lain.
