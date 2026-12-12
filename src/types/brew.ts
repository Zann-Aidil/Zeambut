export type MetodeSeduh = 'V60' | 'Espresso' | 'French Press' | 'Tubruk';
export type TingkatSangrai = 'Light' | 'Medium' | 'Dark';
export type UkuranGilingan = 'Halus' | 'Sedang' | 'Kasar';
export type DiagnosisEkstraksi =
  | 'Ekstraksi Seimbang'
  | 'Cenderung Asam / Under-extracted'
  | 'Cenderung Pahit / Over-extracted';

export interface ParameterSeduh {
  metode: MetodeSeduh;
  persenArabika: number;
  tingkatSangrai: TingkatSangrai;
  gramasiKopi: number;
  rasioAir: number;
  suhuAir: number;
  ukuranGilingan: UkuranGilingan;
}

export interface TahapTimerSeduh {
  nama: string;
  durasiDetik: number;
  panduan: string;
}

export interface HasilAnalisisSeduh {
  kodeRacikan: string;
  totalAirMl: number;
  indeksEkstraksi: number;
  diagnosis: DiagnosisEkstraksi;
  catatanKalibrasi: string;
  acidity: number;
  body: number;
  bitterness: number;
  estimasiKafeinMg: number;
  tahapanTimer: TahapTimerSeduh[];
}

export interface TerjemahanKodeRacikan {
  valid: boolean;
  kodeRacikan: string;
  metode: MetodeSeduh | null;
  persenArabika: number;
  persenRobusta: number;
  tingkatSangrai: TingkatSangrai | null;
  ringkasan: string;
}

export interface InputKalkulatorHpp {
  gramasiKopi: number;
  hargaBijiPerKg: number;
  volumeSusuMl: number;
  hargaSusuPerLiter: number;
  biayaPemanisSirup: number;
  biayaCupKemasan: number;
  targetMarginPersen: number;
}

export interface HasilKalkulatorHpp {
  biayaKopi: number;
  biayaSusu: number;
  biayaPendukung: number;
  hppPerCup: number;
  nilaiMargin: number;
  rekomendasiHargaJual: number;
}

export type StatusStokBahan = 'Aman' | 'Menipis' | 'Habis';
export type FilterStatusStok = 'Semua' | StatusStokBahan;

export interface BahanBaku {
  id: string;
  nama: string;
  kategori: 'Biji Kopi' | 'Susu & Krimer' | 'Pemanis' | 'Perlengkapan';
  stokSaatIni: number;
  batasMinimum: number;
  satuan: string;
  hargaPerSatuanBeli: number;
  keteranganSatuanBeli: string;
}

export interface ResepTersimpan {
  id: string;
  namaResep: string;
  catatanBarista: string;
  tanggalSimpan: string;
  parameter: ParameterSeduh;
  kodeRacikan: string;
  diagnosis: DiagnosisEkstraksi;
  acidity: number;
  body: number;
  bitterness: number;
  estimasiKafeinMg: number;
}
