import type {
  DiagnosisEkstraksi,
  HasilAnalisisSeduh,
  HasilKalkulatorHpp,
  InputKalkulatorHpp,
  MetodeSeduh,
  ParameterSeduh,
  ResepTersimpan,
  StatusStokBahan,
  TahapTimerSeduh,
  TerjemahanKodeRacikan,
  TingkatSangrai,
  UkuranGilingan,
} from '../types/brew.ts';

const KODE_METODE: Record<MetodeSeduh, string> = {
  V60: 'V60',
  Espresso: 'ESP',
  'French Press': 'FRP',
  Tubruk: 'TBR',
};

const METODE_DARI_KODE: Record<string, MetodeSeduh> = {
  V60: 'V60',
  ESP: 'Espresso',
  FRP: 'French Press',
  TBR: 'Tubruk',
};

const KODE_SANGRAI: Record<TingkatSangrai, string> = {
  Light: 'LGT',
  Medium: 'MED',
  Dark: 'DRK',
};

const SANGRAI_DARI_KODE: Record<string, TingkatSangrai> = {
  LGT: 'Light',
  MED: 'Medium',
  DRK: 'Dark',
};

function jepitNilai(nilai: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, nilai));
}

export function bentukKodeRacikan(
  parameter: Pick<ParameterSeduh, 'metode' | 'persenArabika' | 'tingkatSangrai'>,
): string {
  const arabikaBulat = Math.round(jepitNilai(parameter.persenArabika, 0, 100));
  return `ZMB-${KODE_METODE[parameter.metode]}-A${arabikaBulat}-${KODE_SANGRAI[parameter.tingkatSangrai]}`;
}

export function terjemahkanKodeRacikan(kode: string): TerjemahanKodeRacikan {
  const bersih = kode.trim().toUpperCase();
  const cocok = /^ZMB-(V60|ESP|FRP|TBR)-A(\d{1,3})-(LGT|MED|DRK)$/.exec(bersih);

  if (!cocok) {
    return {
      valid: false,
      kodeRacikan: bersih,
      metode: null,
      persenArabika: 0,
      persenRobusta: 0,
      tingkatSangrai: null,
      ringkasan: 'Format kode racikan tidak dikenali',
    };
  }

  const [, tokenMetode, tokenArabika, tokenSangrai] = cocok;
  const persenArabika = Number(tokenArabika);

  if (persenArabika < 0 || persenArabika > 100) {
    return {
      valid: false,
      kodeRacikan: bersih,
      metode: null,
      persenArabika: 0,
      persenRobusta: 0,
      tingkatSangrai: null,
      ringkasan: 'Persentase Arabika di luar rentang 0 sampai 100',
    };
  }

  const metode = METODE_DARI_KODE[tokenMetode];
  const tingkatSangrai = SANGRAI_DARI_KODE[tokenSangrai];
  const persenRobusta = 100 - persenArabika;

  return {
    valid: true,
    kodeRacikan: bersih,
    metode,
    persenArabika,
    persenRobusta,
    tingkatSangrai,
    ringkasan: `${metode}, Blend ${persenArabika}% Arabika / ${persenRobusta}% Robusta, Sangrai ${tingkatSangrai}`,
  };
}

export function susunTahapanTimer(metode: MetodeSeduh, totalAirMl: number): TahapTimerSeduh[] {
  if (metode === 'Espresso') {
    return [
      {
        nama: 'Pre-infusion',
        durasiDetik: 7,
        panduan: 'Basahi puck kopi secara merata pada tekanan rendah sebelum ekstraksi penuh.',
      },
      {
        nama: 'Tuangan Utama (Ekstraksi)',
        durasiDetik: 21,
        panduan: `Jaga aliran konstan hingga target cairan sekitar ${totalAirMl} ml tercapai.`,
      },
      {
        nama: 'Tunggu Tetesan Akhir',
        durasiDetik: 4,
        panduan: 'Biarkan sisa tetesan berhenti sebelum memindahkan cangkir dari drip tray.',
      },
    ];
  }

  if (metode === 'French Press') {
    const airBlooming = Math.round(totalAirMl * 0.25);
    const airUtama = Math.max(0, totalAirMl - airBlooming);
    return [
      {
        nama: 'Blooming',
        durasiDetik: 35,
        panduan: `Tuang ${airBlooming} ml air panas untuk melepas gas CO2 dan aduk perlahan permukaan kopi.`,
      },
      {
        nama: 'Tuangan Utama & Perendaman',
        durasiDetik: 165,
        panduan: `Tambahkan sisa ${airUtama} ml air panas lalu tutup plunger tanpa ditekan.`,
      },
      {
        nama: 'Tekan Plunger & Tunggu Tetesan',
        durasiDetik: 40,
        panduan: 'Tekan plunger perlahan hingga dasar dan tuang segera agar tidak over-extracted.',
      },
    ];
  }

  if (metode === 'Tubruk') {
    const airBlooming = Math.round(totalAirMl * 0.2);
    const airUtama = Math.max(0, totalAirMl - airBlooming);
    return [
      {
        nama: 'Blooming',
        durasiDetik: 30,
        panduan: `Basahi bubuk kopi dengan ${airBlooming} ml air panas agar gas awal keluar merata.`,
      },
      {
        nama: 'Tuangan Utama',
        durasiDetik: 45,
        panduan: `Tuang ${airUtama} ml air panas melingkar lalu aduk empat kali secara konsisten.`,
      },
      {
        nama: 'Tunggu Endapan Turun',
        durasiDetik: 135,
        panduan: 'Diamkan cangkir hingga ampas kopi mengendap sempurna di dasar gelas.',
      },
    ];
  }

  const airBlooming = Math.round(totalAirMl * 0.22);
  const airUtama = Math.max(0, totalAirMl - airBlooming);
  return [
    {
      nama: 'Blooming',
      durasiDetik: 35,
      panduan: `Tuang ${airBlooming} ml air melingkar dari tengah ke tepi tanpa menyentuh kertas filter.`,
    },
    {
      nama: 'Tuangan Utama',
      durasiDetik: 75,
      panduan: `Lanjutkan tuangan bertahap sebesar ${airUtama} ml dengan debit air stabil.`,
    },
    {
      nama: 'Tunggu Tetesan',
      durasiDetik: 45,
      panduan: 'Tunggu seluruh air turun melewati bed kopi hingga permukaan ampas tampak rata.',
    },
  ];
}

function skorGilinganIdeal(metode: MetodeSeduh, ukuran: UkuranGilingan): number {
  const petaSkor: Record<MetodeSeduh, Record<UkuranGilingan, number>> = {
    Espresso: { Halus: 0, Sedang: -1.8, Kasar: -3.2 },
    V60: { Halus: 1.5, Sedang: 0, Kasar: -1.5 },
    Tubruk: { Halus: 1.1, Sedang: 0, Kasar: -1.3 },
    'French Press': { Halus: 2.3, Sedang: 0.9, Kasar: 0 },
  };
  return petaSkor[metode][ukuran];
}

export function analisisEkstraksiSeduh(parameter: ParameterSeduh): HasilAnalisisSeduh {
  const arabika = jepitNilai(parameter.persenArabika, 0, 100);
  const robusta = 100 - arabika;
  const gramasi = Math.max(1, parameter.gramasiKopi);
  const rasio = jepitNilai(parameter.rasioAir, 2, 18);
  const suhu = jepitNilai(parameter.suhuAir, 80, 98);
  const totalAirMl = Math.round(gramasi * rasio);

  const rasioIdeal: Record<MetodeSeduh, number> = {
    Espresso: 2.2,
    V60: 15,
    'French Press': 14,
    Tubruk: 13,
  };
  const suhuIdeal: Record<MetodeSeduh, number> = {
    Espresso: 93,
    V60: 92,
    'French Press': 93,
    Tubruk: 94,
  };
  const faktorRasio: Record<MetodeSeduh, number> = {
    Espresso: 0.9,
    V60: 0.35,
    'French Press': 0.32,
    Tubruk: 0.32,
  };

  const koreksiSangrai =
    parameter.tingkatSangrai === 'Dark' ? 0.55 : parameter.tingkatSangrai === 'Light' ? -0.55 : 0;

  // Indeks 0 menandakan titik seimbang; deviasi melampaui +-1.25 menggeser profil ekstraksi.
  const indeksMentah =
    (suhu - suhuIdeal[parameter.metode]) * 0.22 +
    (rasio - rasioIdeal[parameter.metode]) * faktorRasio[parameter.metode] +
    skorGilinganIdeal(parameter.metode, parameter.ukuranGilingan) +
    koreksiSangrai;

  const indeksEkstraksi = Number(indeksMentah.toFixed(2));

  let diagnosis: DiagnosisEkstraksi = 'Ekstraksi Seimbang';
  let catatanKalibrasi =
    'Suhu, ukuran gilingan, dan rasio berada di rentang ideal untuk menonjolkan manis alami biji kopi.';

  if (indeksEkstraksi < -1.25) {
    diagnosis = 'Cenderung Asam / Under-extracted';
    catatanKalibrasi =
      'Pelarutan senyawa manis belum tuntas. Coba naikkan suhu air 2 C, perhalus gilingan satu tingkat, atau perpanjang rasio air.';
  } else if (indeksEkstraksi > 1.25) {
    diagnosis = 'Cenderung Pahit / Over-extracted';
    catatanKalibrasi =
      'Senyawa pahit ikut terlarut berlebih. Coba turunkan suhu air 2 C, perkasar ukuran gilingan, atau kurangi rasio air.';
  }

  const sangraiAcidity =
    parameter.tingkatSangrai === 'Light' ? 1.8 : parameter.tingkatSangrai === 'Medium' ? 0.4 : -1.3;
  const sangraiBitterness =
    parameter.tingkatSangrai === 'Dark' ? 2.1 : parameter.tingkatSangrai === 'Medium' ? 0.3 : -1.1;
  const metodeBody =
    parameter.metode === 'Espresso'
      ? 2.4
      : parameter.metode === 'French Press'
        ? 1.5
        : parameter.metode === 'Tubruk'
          ? 1.3
          : -0.6;

  const acidity = Math.round(
    jepitNilai(4.2 + (arabika / 100) * 3.1 + sangraiAcidity - indeksEkstraksi * 0.7, 1, 10),
  );
  const body = Math.round(
    jepitNilai(4.4 + (robusta / 100) * 2.4 + metodeBody - (rasio - 10) * 0.14, 1, 10),
  );
  const bitterness = Math.round(
    jepitNilai(3.5 + (robusta / 100) * 2.8 + sangraiBitterness + indeksEkstraksi * 0.85, 1, 10),
  );

  // Arabika rata-rata melepas ~11.5 mg kafein/g, Robusta ~21.5 mg kafein/g dengan efisiensi metode seduh.
  const kafeinPerGram = (arabika / 100) * 11.5 + (robusta / 100) * 21.5;
  const efisiensiMetode =
    parameter.metode === 'Espresso'
      ? 0.82
      : parameter.metode === 'V60'
        ? 0.88
        : parameter.metode === 'French Press'
          ? 0.86
          : 0.9;
  const estimasiKafeinMg = Math.round(gramasi * kafeinPerGram * efisiensiMetode);

  return {
    kodeRacikan: bentukKodeRacikan(parameter),
    totalAirMl,
    indeksEkstraksi,
    diagnosis,
    catatanKalibrasi,
    acidity,
    body,
    bitterness,
    estimasiKafeinMg,
    tahapanTimer: susunTahapanTimer(parameter.metode, totalAirMl),
  };
}

export function hitungHppPerCup(input: InputKalkulatorHpp): HasilKalkulatorHpp {
  const gramasi = Math.max(0, input.gramasiKopi);
  const hargaBiji = Math.max(0, input.hargaBijiPerKg);
  const susuMl = Math.max(0, input.volumeSusuMl);
  const hargaSusu = Math.max(0, input.hargaSusuPerLiter);
  const pemanis = Math.max(0, input.biayaPemanisSirup);
  const kemasan = Math.max(0, input.biayaCupKemasan);
  const marginPersen = jepitNilai(input.targetMarginPersen, 0, 90);

  const biayaKopi = Math.round((gramasi / 1000) * hargaBiji);
  const biayaSusu = Math.round((susuMl / 1000) * hargaSusu);
  const biayaPendukung = Math.round(pemanis + kemasan);
  const hppPerCup = biayaKopi + biayaSusu + biayaPendukung;

  // Harga jual dihitung dari HPP / (1 - margin) lalu dibulatkan ke kelipatan Rp 500 terdekat untuk menu kasir.
  const pembagiMargin = 1 - marginPersen / 100;
  const hargaMentah = pembagiMargin > 0 ? hppPerCup / pembagiMargin : hppPerCup;
  const rekomendasiHargaJual = hppPerCup === 0 ? 0 : Math.ceil(hargaMentah / 500) * 500;
  const nilaiMargin = Math.max(0, rekomendasiHargaJual - hppPerCup);

  return {
    biayaKopi,
    biayaSusu,
    biayaPendukung,
    hppPerCup,
    nilaiMargin,
    rekomendasiHargaJual,
  };
}

export function tentukanStatusStok(stokSaatIni: number, batasMinimum: number): StatusStokBahan {
  if (stokSaatIni <= 0) {
    return 'Habis';
  }
  if (stokSaatIni <= batasMinimum) {
    return 'Menipis';
  }
  return 'Aman';
}

export function formatRupiah(nominal: number): string {
  const bulat = Math.round(nominal);
  return `Rp ${bulat.toLocaleString('id-ID')}`;
}

export function susunCsvResep(daftarResep: ResepTersimpan[]): string {
  const tajuk = [
    'Kode Racikan',
    'Nama Resep',
    'Metode',
    'Arabika (%)',
    'Robusta (%)',
    'Sangrai',
    'Gramasi (g)',
    'Rasio',
    'Suhu (C)',
    'Gilingan',
    'Diagnosis',
    'Acidity',
    'Body',
    'Bitterness',
    'Kafein (mg)',
    'Tanggal Simpan',
    'Catatan Barista',
  ];

  const amankanSel = (teks: string | number): string => {
    const nilai = String(teks).replace(/"/g, '""');
    return `"${nilai}"`;
  };

  const baris = daftarResep.map((item) => [
    item.kodeRacikan,
    item.namaResep,
    item.parameter.metode,
    item.parameter.persenArabika,
    100 - item.parameter.persenArabika,
    item.parameter.tingkatSangrai,
    item.parameter.gramasiKopi,
    `1:${item.parameter.rasioAir}`,
    item.parameter.suhuAir,
    item.parameter.ukuranGilingan,
    item.diagnosis,
    item.acidity,
    item.body,
    item.bitterness,
    item.estimasiKafeinMg,
    item.tanggalSimpan,
    item.catatanBarista,
  ]);

  return [tajuk.map(amankanSel).join(','), ...baris.map((kolom) => kolom.map(amankanSel).join(','))].join(
    '\n',
  );
}
