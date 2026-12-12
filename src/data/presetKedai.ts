import type { BahanBaku, ParameterSeduh, ResepTersimpan } from '../types/brew.ts';
import { analisisEkstraksiSeduh } from '../utils/polaKodeRacikan.ts';

export const PARAMETER_SEDUH_AWAL: ParameterSeduh = {
  metode: 'V60',
  persenArabika: 80,
  tingkatSangrai: 'Medium',
  gramasiKopi: 15,
  rasioAir: 15,
  suhuAir: 92,
  ukuranGilingan: 'Sedang',
};

export const STOK_BAHAN_AWAL: BahanBaku[] = [
  {
    id: 'bhn-arabika-gayo',
    nama: 'Biji Arabika Gayo Semi-Wash',
    kategori: 'Biji Kopi',
    stokSaatIni: 2400,
    batasMinimum: 1000,
    satuan: 'g',
    hargaPerSatuanBeli: 240000,
    keteranganSatuanBeli: 'per 1 kg',
  },
  {
    id: 'bhn-robusta-sidikalang',
    nama: 'Biji Robusta Sidikalang Fine',
    kategori: 'Biji Kopi',
    stokSaatIni: 850,
    batasMinimum: 1000,
    satuan: 'g',
    hargaPerSatuanBeli: 135000,
    keteranganSatuanBeli: 'per 1 kg',
  },
  {
    id: 'bhn-susu-segar',
    nama: 'Susu Segar Pasteurisasi Barista',
    kategori: 'Susu & Krimer',
    stokSaatIni: 6000,
    batasMinimum: 2000,
    satuan: 'ml',
    hargaPerSatuanBeli: 24000,
    keteranganSatuanBeli: 'per 1 liter',
  },
  {
    id: 'bhn-gula-aren',
    nama: 'Gula Aren Cair Organik',
    kategori: 'Pemanis',
    stokSaatIni: 450,
    batasMinimum: 600,
    satuan: 'ml',
    hargaPerSatuanBeli: 42000,
    keteranganSatuanBeli: 'per 1 liter',
  },
  {
    id: 'bhn-filter-v60',
    nama: 'Paper Filter V60 Ukuran 02',
    kategori: 'Perlengkapan',
    stokSaatIni: 0,
    batasMinimum: 25,
    satuan: 'lembar',
    hargaPerSatuanBeli: 75000,
    keteranganSatuanBeli: 'per 100 lembar',
  },
];

function buatResepBawaan(
  id: string,
  namaResep: string,
  catatanBarista: string,
  tanggalSimpan: string,
  parameter: ParameterSeduh,
): ResepTersimpan {
  const hasil = analisisEkstraksiSeduh(parameter);
  return {
    id,
    namaResep,
    catatanBarista,
    tanggalSimpan,
    parameter,
    kodeRacikan: hasil.kodeRacikan,
    diagnosis: hasil.diagnosis,
    acidity: hasil.acidity,
    body: hasil.body,
    bitterness: hasil.bitterness,
    estimasiKafeinMg: hasil.estimasiKafeinMg,
  };
}

export const RESEP_BAWAAN: ResepTersimpan[] = [
  buatResepBawaan(
    'rsp-pagi-gayo',
    'Filter Pagi Gayo Bersih',
    'Tuang tiga tahap setelah blooming 35 detik untuk menjaga keasaman sitrus tetap jernih.',
    '2026-03-14',
    {
      metode: 'V60',
      persenArabika: 80,
      tingkatSangrai: 'Medium',
      gramasiKopi: 15,
      rasioAir: 15,
      suhuAir: 92,
      ukuranGilingan: 'Sedang',
    },
  ),
  buatResepBawaan(
    'rsp-house-espresso',
    'House Blend Kopi Susu Kedai',
    'Basis espresso tebal untuk dicampur 130 ml susu dingin dan 15 ml gula aren.',
    '2026-03-18',
    {
      metode: 'Espresso',
      persenArabika: 60,
      tingkatSangrai: 'Medium',
      gramasiKopi: 18,
      rasioAir: 2,
      suhuAir: 93,
      ukuranGilingan: 'Halus',
    },
  ),
];
