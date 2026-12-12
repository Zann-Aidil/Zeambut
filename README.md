<p align="center">
  <img src="./public/zeambut-logo.jpg" alt="Logo ZEAMBUT Coffee Brew Lab" width="260" />
</p>

# ZEAMBUT: Zona Eksperimen & Edukasi Analisis Meracik Blend & Brewing, Uji Takaran Kopi

ZEAMBUT adalah aplikasi web meja kalibrasi barista dan operasional bar kopi berbasis React 18, TypeScript, Tailwind CSS, dan Vite. Seluruh fitur disusun dalam tiga tab ruang kerja yang lapang agar parameter seduhan, perhitungan biaya bahan per cangkir, dan arsip resep tetap mudah dibaca saat jam operasional kedai.

## Ruang Kerja Utama

1. **Meja Seduh (Simulator Ekstraksi, House Blend & Timer Tuang)**
   - Mengatur metode seduh (`V60`, `Espresso`, `French Press`, `Tubruk`), proporsi house blend (`% Arabika` dan `% Robusta`), tingkat sangrai (`Light`, `Medium`, `Dark`), gramasi kopi, rasio air (`1:2` sampai `1:18`), suhu seduh (`80` sampai `98` C), dan ukuran gilingan (`Halus`, `Sedang`, `Kasar`).
   - Menghasilkan kode racikan terstruktur seperti `ZMB-V60-A80-MED`, diagnosis ekstraksi (`Ekstraksi Seimbang`, `Cenderung Asam / Under-extracted`, `Cenderung Pahit / Over-extracted`), rincian skor `Acidity`, `Body`, `Bitterness` pada skala 1 sampai 10, estimasi kafein (mg), serta timer tuang bertahap dengan kontrol `Mulai`, `Jeda`, dan `Ulang`.

2. **HPP & Stok Bahan (Kalkulator Modal Sajian & Inventaris Bar)**
   - Menghitung modal pokok HPP per cangkir dari gramasi kopi, harga biji sangrai per kilogram, volume susu, pemanis/sirup, serta kemasan, lengkap dengan target margin kotor dan pembulatan rekomendasi harga jual ke kelipatan Rp 500.
   - Mencatat inventaris bahan baku kedai (pencarian nama/kategori, penyaringan status `Semua`, `Aman`, `Menipis`, `Habis`, penambahan bahan baru, pencatatan stok masuk/keluar, serta penanganan kondisi memuat, kosong, hasil filter nihil, dan galat).

3. **Buku Resep (Arsip Racikan & Ekspor CSV)**
   - Menyimpan resep hasil kalibrasi beserta terjemahan kode racikan `ZMB-*`, memuat kembali parameter pilihan langsung ke tab `Meja Seduh`, mengunduh seluruh arsip dalam format `.csv`, dan menghapus resep melalui dialog konfirmasi yang mendukung tombol `Escape`.

## Struktur Proyek

```text
Zeambut/
├── .github/workflows/ci.yml
├── public/zeambut-logo.jpg
├── src/
│   ├── components/
│   │   ├── TabBukuResep.tsx
│   │   ├── TabHppStok.tsx
│   │   └── TabMejaSeduh.tsx
│   ├── data/presetKedai.ts
│   ├── types/brew.ts
│   ├── utils/polaKodeRacikan.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tests/polaKodeRacikan.test.mjs
├── DESIGN.md
├── LICENSE
└── package.json
```

## Menjalankan Secara Lokal

Prasyarat: Node.js 22.6+ atau Node.js 24+.

```bash
npm install
npm run dev
```

Menjalankan pengujian unit rumus ekstraksi, pola kode racikan, HPP, dan ambang stok:

```bash
npm test
```

Membuat bundel produksi dan memeriksa tipe TypeScript:

```bash
npm run build
```

## Aksesibilitas & Arah Desain

Rincian alasan pemilihan palet krem kertas (`#F5EFE6`), tinta espresso (`#341E12`), aksen karamel sangrai (`#8C4A1E`), tata letak lapang dua kolom, serta hasil pengukuran rasio kontras WCAG 2.2 AA terdokumentasi di `DESIGN.md`. Navigasi tab mendukung penuh pola keyboard `ArrowLeft`, `ArrowRight`, `Home`, dan `End`.

## Lisensi

Proyek ini dilisensikan di bawah ketentuan MIT License. Lihat berkas `LICENSE` untuk teks lengkapnya.
