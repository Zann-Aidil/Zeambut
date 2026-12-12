import { useEffect, useMemo, useRef, useState } from 'react';
import { TabBukuResep } from './components/TabBukuResep.tsx';
import { TabHppStok } from './components/TabHppStok.tsx';
import { TabMejaSeduh } from './components/TabMejaSeduh.tsx';
import { PARAMETER_SEDUH_AWAL, RESEP_BAWAAN, STOK_BAHAN_AWAL } from './data/presetKedai.ts';
import type { BahanBaku, ParameterSeduh, ResepTersimpan } from './types/brew.ts';
import { analisisEkstraksiSeduh, tentukanStatusStok } from './utils/polaKodeRacikan.ts';

type IdTab = 'meja-seduh' | 'hpp-stok' | 'buku-resep';

const KUNCI_STORAGE_STOK = 'zeambut_stok_bahan_v1';
const KUNCI_STORAGE_RESEP = 'zeambut_buku_resep_v1';

interface DefinisiTab {
  id: IdTab;
  label: string;
}

const DAFTAR_TAB: DefinisiTab[] = [
  { id: 'meja-seduh', label: 'Meja Seduh' },
  { id: 'hpp-stok', label: 'HPP & Stok Bahan' },
  { id: 'buku-resep', label: 'Buku Resep' },
];

export function App() {
  const [tabAktif, setTabAktif] = useState<IdTab>('meja-seduh');
  const [parameterSeduh, setParameterSeduh] = useState<ParameterSeduh>(PARAMETER_SEDUH_AWAL);
  const [daftarResep, setDaftarResep] = useState<ResepTersimpan[]>(() => {
    try {
      const mentah = window.localStorage.getItem(KUNCI_STORAGE_RESEP);
      if (!mentah) {
        return RESEP_BAWAAN;
      }
      const terurai = JSON.parse(mentah) as ResepTersimpan[];
      return Array.isArray(terurai) ? terurai : RESEP_BAWAAN;
    } catch {
      return RESEP_BAWAAN;
    }
  });

  const [daftarBahan, setDaftarBahan] = useState<BahanBaku[]>(STOK_BAHAN_AWAL);
  const [statusMuatStok, setStatusMuatStok] = useState<'loading' | 'ready' | 'error'>('loading');
  const [pesanGalatStok, setPesanGalatStok] = useState<string | null>(null);
  const [pengumumanGlobal, setPengumumanGlobal] = useState<string | null>(null);

  const tabRefs = useRef<Record<IdTab, HTMLButtonElement | null>>({
    'meja-seduh': null,
    'hpp-stok': null,
    'buku-resep': null,
  });

  const muatDataStokLokal = () => {
    setStatusMuatStok('loading');
    setPesanGalatStok(null);

    window.setTimeout(() => {
      try {
        const mentah = window.localStorage.getItem(KUNCI_STORAGE_STOK);
        if (!mentah) {
          setDaftarBahan(STOK_BAHAN_AWAL);
          setStatusMuatStok('ready');
          return;
        }
        const terurai = JSON.parse(mentah) as BahanBaku[];
        if (!Array.isArray(terurai)) {
          throw new Error('Format penyimpanan stok lokal rusak atau tidak sesuai skema.');
        }
        setDaftarBahan(terurai);
        setStatusMuatStok('ready');
      } catch (err) {
        setPesanGalatStok(
          err instanceof Error
            ? err.message
            : 'Data stok lokal tidak dapat diurai. Gunakan tombol pemulihan untuk memuat ulang.',
        );
        setStatusMuatStok('error');
      }
    }, 220);
  };

  useEffect(() => {
    muatDataStokLokal();
  }, []);

  useEffect(() => {
    if (statusMuatStok === 'ready') {
      try {
        window.localStorage.setItem(KUNCI_STORAGE_STOK, JSON.stringify(daftarBahan));
      } catch {
        setPesanGalatStok('Penyimpanan lokal peramban penuh sehingga perubahan belum tersimpan.');
        setStatusMuatStok('error');
      }
    }
  }, [daftarBahan, statusMuatStok]);

  useEffect(() => {
    try {
      window.localStorage.setItem(KUNCI_STORAGE_RESEP, JSON.stringify(daftarResep));
    } catch {
      // Abaikan kegagalan kuota pada penyimpanan arsip sekunder agar sesi kalibrasi tetap berjalan.
    }
  }, [daftarResep]);

  const hasilAnalisis = useMemo(() => analisisEkstraksiSeduh(parameterSeduh), [parameterSeduh]);

  const jumlahStokPerhatian = useMemo(
    () =>
      daftarBahan.filter(
        (item) => tentukanStatusStok(item.stokSaatIni, item.batasMinimum) !== 'Aman',
      ).length,
    [daftarBahan],
  );

  const tanganiNavigasiKeyboardTab = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    indeksSaatIni: number,
  ) => {
    if (
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }

    event.preventDefault();
    let indeksTujuan = indeksSaatIni;

    if (event.key === 'ArrowRight') {
      indeksTujuan = (indeksSaatIni + 1) % DAFTAR_TAB.length;
    } else if (event.key === 'ArrowLeft') {
      indeksTujuan = (indeksSaatIni - 1 + DAFTAR_TAB.length) % DAFTAR_TAB.length;
    } else if (event.key === 'Home') {
      indeksTujuan = 0;
    } else if (event.key === 'End') {
      indeksTujuan = DAFTAR_TAB.length - 1;
    }

    const idTujuan = DAFTAR_TAB[indeksTujuan].id;
    setTabAktif(idTujuan);
    tabRefs.current[idTujuan]?.focus();
  };

  const simpanResepBaru = (namaResep: string, catatanBarista: string) => {
    const resepBaru: ResepTersimpan = {
      id: `rsp-${Date.now()}`,
      namaResep,
      catatanBarista,
      tanggalSimpan: new Date().toISOString().slice(0, 10),
      parameter: { ...parameterSeduh },
      kodeRacikan: hasilAnalisis.kodeRacikan,
      diagnosis: hasilAnalisis.diagnosis,
      acidity: hasilAnalisis.acidity,
      body: hasilAnalisis.body,
      bitterness: hasilAnalisis.bitterness,
      estimasiKafeinMg: hasilAnalisis.estimasiKafeinMg,
    };

    setDaftarResep((lama) => [resepBaru, ...lama]);
    setPengumumanGlobal(`Resep "${namaResep}" berhasil dicatat ke Buku Resep.`);
  };

  const terapkanResepKeMejaSeduh = (parameterPilihan: ParameterSeduh) => {
    setParameterSeduh({ ...parameterPilihan });
    setTabAktif('meja-seduh');
    setPengumumanGlobal('Parameter resep telah dimuat ke Meja Seduh.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const kirimGramasiKeHpp = (gramasi: number) => {
    setParameterSeduh((lama) => ({ ...lama, gramasiKopi: gramasi }));
    setTabAktif('hpp-stok');
    setPengumumanGlobal(`Membuka Kalkulator HPP dengan takaran ${gramasi} gram kopi.`);
  };

  const tambahBahanBaru = (bahanInput: Omit<BahanBaku, 'id'>) => {
    const itemBaru: BahanBaku = {
      ...bahanInput,
      id: `bhn-${Date.now()}`,
    };
    setDaftarBahan((lama) => [itemBaru, ...lama]);
  };

  const sesuaikanStokBahan = (id: string, selisih: number) => {
    setDaftarBahan((lama) =>
      lama.map((item) =>
        item.id === id
          ? {
              ...item,
              stokSaatIni: Math.max(0, item.stokSaatIni + selisih),
            }
          : item,
      ),
    );
  };

  const hapusBahan = (id: string) => {
    setDaftarBahan((lama) => lama.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-paper text-espresso">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-caramel focus:px-4 focus:py-2.5 focus:font-semibold focus:text-surface"
      >
        Lewati ke area kerja utama
      </a>

      <header className="border-b border-borderWarm bg-paper">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 sm:pt-10 pb-6 flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="shrink-0">
            <img
              src="/zeambut-logo.jpg"
              alt="Logo ZEAMBUT Coffee Brew Lab"
              width={180}
              height={120}
              fetchPriority="high"
              className="w-[150px] sm:w-[180px] h-auto rounded-xl border border-borderWarm bg-paper"
            />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-espresso leading-snug">
              ZEAMBUT: Zona Eksperimen &amp; Edukasi Analisis Meracik Blend &amp; Brewing, Uji Takaran Kopi
            </h1>
            <p className="text-roast max-w-2xl">
              Meja kalibrasi ekstraksi biji kopi, penunjuk waktu tuang bertahap, hitungan HPP per cangkir, dan catatan bahan baku bar dalam satu lembar kerja yang tenang.
            </p>
          </div>
        </div>

        <nav aria-label="Navigasi Ruang Kerja Barista" className="max-w-5xl mx-auto px-5 sm:px-8 pb-6">
          <div
            role="tablist"
            aria-label="Ruang Kerja ZEAMBUT"
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            {DAFTAR_TAB.map((tab, indeks) => {
              const terpilih = tabAktif === tab.id;
              const keteranganTambahan =
                tab.id === 'hpp-stok' && jumlahStokPerhatian > 0
                  ? ` (${jumlahStokPerhatian} perhatian)`
                  : tab.id === 'buku-resep'
                    ? ` (${daftarResep.length})`
                    : '';

              return (
                <button
                  key={tab.id}
                  ref={(elemen) => {
                    tabRefs.current[tab.id] = elemen;
                  }}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={terpilih}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={terpilih ? 0 : -1}
                  onClick={() => setTabAktif(tab.id)}
                  onKeyDown={(e) => tanganiNavigasiKeyboardTab(e, indeks)}
                  className={`min-h-[48px] px-4 py-3 rounded-xl font-semibold text-left sm:text-center border transition-colors ${
                    terpilih
                      ? 'bg-caramel text-surface border-caramel'
                      : 'bg-surface text-espresso border-borderWarm hover:bg-paper'
                  }`}
                >
                  {tab.label}
                  {keteranganTambahan}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main id="konten-utama" className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {pengumumanGlobal && (
          <div
            role="status"
            aria-live="polite"
            className="mb-8 rounded-xl border border-borderWarm bg-surface px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm font-semibold text-espresso">{pengumumanGlobal}</p>
            <button
              type="button"
              onClick={() => setPengumumanGlobal(null)}
              className="min-h-[44px] px-3.5 py-1.5 rounded-lg text-sm font-semibold border border-borderWarm bg-paper text-espresso hover:bg-caramel hover:text-surface hover:border-caramel"
            >
              Tutup Pesan
            </button>
          </div>
        )}

        <div
          id="panel-meja-seduh"
          role="tabpanel"
          aria-labelledby="tab-meja-seduh"
          hidden={tabAktif !== 'meja-seduh'}
        >
          {tabAktif === 'meja-seduh' && (
            <TabMejaSeduh
              parameter={parameterSeduh}
              hasil={hasilAnalisis}
              onUbahParameter={setParameterSeduh}
              onSimpanResep={simpanResepBaru}
              onKirimGramasiKeHpp={kirimGramasiKeHpp}
            />
          )}
        </div>

        <div
          id="panel-hpp-stok"
          role="tabpanel"
          aria-labelledby="tab-hpp-stok"
          hidden={tabAktif !== 'hpp-stok'}
        >
          {tabAktif === 'hpp-stok' && (
            <TabHppStok
              gramasiDariMejaSeduh={parameterSeduh.gramasiKopi}
              daftarBahan={daftarBahan}
              statusMuatStok={statusMuatStok}
              pesanGalatStok={pesanGalatStok}
              onMuatUlangStok={muatDataStokLokal}
              onSimulasiGalatStok={() => {
                setPesanGalatStok(
                  'Simulasi gangguan pembacaan berkas inventaris diaktifkan. Tekan Coba Muat Ulang Stok untuk memulihkan.',
                );
                setStatusMuatStok('error');
              }}
              onPulihkanStokBawaan={() => {
                setDaftarBahan(STOK_BAHAN_AWAL);
                setPesanGalatStok(null);
                setStatusMuatStok('ready');
              }}
              onKosongkanSemuaStok={() => {
                setDaftarBahan([]);
                setStatusMuatStok('ready');
              }}
              onTambahBahan={tambahBahanBaru}
              onSesuaikanStok={sesuaikanStokBahan}
              onHapusBahan={hapusBahan}
            />
          )}
        </div>

        <div
          id="panel-buku-resep"
          role="tabpanel"
          aria-labelledby="tab-buku-resep"
          hidden={tabAktif !== 'buku-resep'}
        >
          {tabAktif === 'buku-resep' && (
            <TabBukuResep
              daftarResep={daftarResep}
              onTerapkanKeMejaSeduh={terapkanResepKeMejaSeduh}
              onHapusResep={(id) => setDaftarResep((lama) => lama.filter((item) => item.id !== id))}
              onBukaMejaSeduh={() => setTabAktif('meja-seduh')}
              onMuatResepBawaan={() => setDaftarResep(RESEP_BAWAAN)}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-borderWarm bg-paper">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-roast">
          <p className="font-semibold text-espresso">
            ZEAMBUT: Zona Eksperimen &amp; Edukasi Analisis Meracik Blend &amp; Brewing, Uji Takaran Kopi
          </p>
          <p>Data resep dan stok bahan tersimpan di penyimpanan lokal peramban Anda.</p>
        </div>
      </footer>
    </div>
  );
}
