# DESIGN.md: ZEAMBUT (Zona Eksperimen & Edukasi Analisis Meracik Blend & Brewing, Uji Takaran Kopi)

## Design Read

- **Produk**: Ruang kerja meja seduh untuk barista dan pemilik kedai kopi yang menggabungkan simulator ekstraksi house blend, timer tuang bertahap, kalkulator HPP cangkir, pencatatan stok bahan baku, dan buku resep racikan.
- **Karakter Visual**: Buku catatan meja bar sangrai yang tenang, hangat, lapang, dan terukur seperti kertas kalibrasi barista di pagi hari.
- **Dial**: `ENERGY 2 / RHYTHM 2 / MOTION 1`

## Alasan Satu Baris (R-31 Purpose-Gate)

- **Palet Warna**: Latar kertas krem hangat (`#F5EFE6`), tinta espresso pekat (`#341E12`), dan aksen karamel sangrai (`#8C4A1E`) diambil langsung dari pigmen logo ZEAMBUT agar antarmuka menyatu dengan aset merek tanpa gradien buatan.
- **Tipografi**: Serif klasik (`Georgia` / `Cambria`) dipakai khusus pada judul ruang kerja untuk memberi nuansa lembar jurnal kalibrasi kopi, sedangkan sans-serif sistem yang bersih dan angka `tabular-nums` dipakai pada kontrol parameter serta tabel rupiah agar pembacaan takaran presisi.
- **Tata Letak Tab Lapang**: Tiga fitur utama dipisah ke dalam tiga tab ARIA (`Meja Seduh`, `HPP & Stok Bahan`, `Buku Resep`) dengan wadah `max-w-5xl`, ruang napas `p-6 sm:p-8`, jarak antarseksi `gap-8`, dan maksimal dua kolom per pandangan supaya layar tidak pernah terasa padat walaupun seluruh fitur digabung.
- **Kartu dan Garis Tepi**: Kartu putih bersih (`#FFFFFF`) di atas kertas krem dengan garis tepi sangrai (`#7A6252`) memisahkan area input kalibrasi dari panel hasil diagnosis tanpa bayangan tebal yang berlebihan.
- **Gerak (MOTION 1)**: Perubahan visual dibatasi pada umpan balik `:hover`, `:active`, `:focus-visible`, dan indikator progres timer tuang tanpa animasi dekoratif berulang, serta berhenti penuh saat `prefers-reduced-motion: reduce` aktif.

## Verifikasi Kontras Warna (contrast-check.py, WCAG 2.2 AA)

Seluruh pasangan teks dan komponen interaktif telah diuji menggunakan `contrast-check.py`:

| Pasangan Elemen | Hex Depan | Hex Latar | Rasio | Status WCAG AA |
| --- | --- | --- | --- | --- |
| Teks utama espresso di atas kertas krem | `#341E12` | `#F5EFE6` | `13.71:1` | PASS (teks normal >= 4.5:1) |
| Teks utama espresso di atas kartu putih | `#341E12` | `#FFFFFF` | `15.67:1` | PASS (teks normal >= 4.5:1) |
| Teks sekunder roast di atas kertas krem | `#5C4335` | `#F5EFE6` | `7.96:1` | PASS (teks normal >= 4.5:1) |
| Teks sekunder roast di atas kartu putih | `#5C4335` | `#FFFFFF` | `9.09:1` | PASS (teks normal >= 4.5:1) |
| Teks putih di atas tombol karamel sangrai | `#FFFFFF` | `#8C4A1E` | `6.75:1` | PASS (teks normal >= 4.5:1) |
| Aksen karamel (fokus / tab aktif) di atas kertas krem | `#8C4A1E` | `#F5EFE6` | `5.90:1` | PASS (non-teks >= 3.0:1 & teks >= 4.5:1) |
| Aksen karamel di atas kartu putih | `#8C4A1E` | `#FFFFFF` | `6.75:1` | PASS (non-teks >= 3.0:1 & teks >= 4.5:1) |
| Garis batas kontrol (`borderWarm`) di atas kartu putih | `#7A6252` | `#FFFFFF` | `5.68:1` | PASS (batas input >= 3.0:1) |
| Garis batas kontrol (`borderWarm`) di atas kertas krem | `#7A6252` | `#F5EFE6` | `4.97:1` | PASS (batas input >= 3.0:1) |
| Status Aman / Seimbang | `#1E5631` | `#F1F8F3` | `8.01:1` | PASS (teks normal >= 4.5:1) |
| Status Menipis / Perhatian | `#78440C` | `#FFF8EE` | `7.57:1` | PASS (teks normal >= 4.5:1) |
| Status Habis / Galat / Bahaya | `#8D1F1F` | `#FDF3F2` | `8.21:1` | PASS (teks normal >= 4.5:1) |
| Tombol Hapus (teks putih di atas merah tua) | `#FFFFFF` | `#8D1F1F` | `8.94:1` | PASS (teks normal >= 4.5:1) |
