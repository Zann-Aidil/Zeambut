import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analisisEkstraksiSeduh,
  bentukKodeRacikan,
  hitungHppPerCup,
  susunCsvResep,
  tentukanStatusStok,
  terjemahkanKodeRacikan,
} from '../src/utils/polaKodeRacikan.ts';

test('bentukKodeRacikan dan terjemahkanKodeRacikan menerjemahkan pola kode ZMB dengan akurat', () => {
  const kode = bentukKodeRacikan({
    metode: 'V60',
    persenArabika: 80,
    tingkatSangrai: 'Medium',
  });
  assert.equal(kode, 'ZMB-V60-A80-MED');

  const hasil = terjemahkanKodeRacikan(kode);
  assert.equal(hasil.valid, true);
  assert.equal(hasil.metode, 'V60');
  assert.equal(hasil.persenArabika, 80);
  assert.equal(hasil.persenRobusta, 20);
  assert.equal(hasil.tingkatSangrai, 'Medium');
  assert.match(hasil.ringkasan, /80% Arabika \/ 20% Robusta/);
});

test('terjemahkanKodeRacikan menolak format kode yang tidak sah', () => {
  const salahFormat = terjemahkanKodeRacikan('KOPI-123');
  assert.equal(salahFormat.valid, false);
  assert.equal(salahFormat.metode, null);

  const diLuarRentang = terjemahkanKodeRacikan('ZMB-ESP-A140-DRK');
  assert.equal(diLuarRentang.valid, false);
});

test('analisisEkstraksiSeduh membedakan ekstraksi seimbang, asam, dan pahit', () => {
  const seimbang = analisisEkstraksiSeduh({
    metode: 'V60',
    persenArabika: 80,
    tingkatSangrai: 'Medium',
    gramasiKopi: 15,
    rasioAir: 15,
    suhuAir: 92,
    ukuranGilingan: 'Sedang',
  });
  assert.equal(seimbang.diagnosis, 'Ekstraksi Seimbang');
  assert.equal(seimbang.totalAirMl, 225);
  assert.equal(seimbang.tahapanTimer.length, 3);

  const asam = analisisEkstraksiSeduh({
    metode: 'V60',
    persenArabika: 90,
    tingkatSangrai: 'Light',
    gramasiKopi: 16,
    rasioAir: 12,
    suhuAir: 83,
    ukuranGilingan: 'Kasar',
  });
  assert.equal(asam.diagnosis, 'Cenderung Asam / Under-extracted');

  const pahit = analisisEkstraksiSeduh({
    metode: 'French Press',
    persenArabika: 40,
    tingkatSangrai: 'Dark',
    gramasiKopi: 18,
    rasioAir: 17,
    suhuAir: 97,
    ukuranGilingan: 'Halus',
  });
  assert.equal(pahit.diagnosis, 'Cenderung Pahit / Over-extracted');
  assert.ok(pahit.estimasiKafeinMg > seimbang.estimasiKafeinMg);
});

test('hitungHppPerCup menghitung biaya bahan dan membulatkan rekomendasi harga jual ke kelipatan 500', () => {
  const hasil = hitungHppPerCup({
    gramasiKopi: 18,
    hargaBijiPerKg: 200000,
    volumeSusuMl: 120,
    hargaSusuPerLiter: 25000,
    biayaPemanisSirup: 1200,
    biayaCupKemasan: 1500,
    targetMarginPersen: 55,
  });

  assert.equal(hasil.biayaKopi, 3600);
  assert.equal(hasil.biayaSusu, 3000);
  assert.equal(hasil.biayaPendukung, 2700);
  assert.equal(hasil.hppPerCup, 9300);
  assert.equal(hasil.rekomendasiHargaJual, 21000);
  assert.equal(hasil.nilaiMargin, 11700);
});

test('tentukanStatusStok menetapkan ambang Aman, Menipis, dan Habis secara konsisten', () => {
  assert.equal(tentukanStatusStok(1500, 1000), 'Aman');
  assert.equal(tentukanStatusStok(1000, 1000), 'Menipis');
  assert.equal(tentukanStatusStok(250, 1000), 'Menipis');
  assert.equal(tentukanStatusStok(0, 1000), 'Habis');
});

test('susunCsvResep menghasilkan baris CSV dengan kutipan aman', () => {
  const csv = susunCsvResep([
    {
      id: 'uji-1',
      namaResep: 'V60 Sore "Manis"',
      catatanBarista: 'Rasa gula merah, hasil seduhan bersih',
      tanggalSimpan: '2026-04-01',
      parameter: {
        metode: 'V60',
        persenArabika: 75,
        tingkatSangrai: 'Medium',
        gramasiKopi: 15,
        rasioAir: 15,
        suhuAir: 91,
        ukuranGilingan: 'Sedang',
      },
      kodeRacikan: 'ZMB-V60-A75-MED',
      diagnosis: 'Ekstraksi Seimbang',
      acidity: 6,
      body: 5,
      bitterness: 4,
      estimasiKafeinMg: 185,
    },
  ]);

  const baris = csv.split('\n');
  assert.equal(baris.length, 2);
  assert.match(baris[1], /"ZMB-V60-A75-MED"/);
  assert.match(baris[1], /"V60 Sore ""Manis"""/);
});

test('tentukanStatusStok menangani batas tepat satu unit tersisa sebagai Menipis', () => {
  assert.equal(tentukanStatusStok(1, 500), 'Menipis');
});

test('susunCsvResep mengembalikan header saja ketika daftar resep masih kosong', () => {
  const csv = susunCsvResep([]);
  assert.equal(csv.split('\n').length, 1);
  assert.match(csv, /^"Kode Racikan","Nama Resep"/);
});
