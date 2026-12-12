import { useEffect, useState } from 'react';
import type {
  HasilAnalisisSeduh,
  MetodeSeduh,
  ParameterSeduh,
  TingkatSangrai,
  UkuranGilingan,
} from '../types/brew.ts';
import { terjemahkanKodeRacikan } from '../utils/polaKodeRacikan.ts';

interface PropertiMejaSeduh {
  parameter: ParameterSeduh;
  hasil: HasilAnalisisSeduh;
  onUbahParameter: (parameterBaru: ParameterSeduh) => void;
  onSimpanResep: (namaResep: string, catatanBarista: string) => void;
  onKirimGramasiKeHpp: (gramasi: number) => void;
}

const DAFTAR_METODE: MetodeSeduh[] = ['V60', 'Espresso', 'French Press', 'Tubruk'];
const DAFTAR_SANGRAI: TingkatSangrai[] = ['Light', 'Medium', 'Dark'];
const DAFTAR_GILINGAN: UkuranGilingan[] = ['Halus', 'Sedang', 'Kasar'];

function formatDetikKeMenit(totalDetik: number): string {
  const menit = Math.floor(totalDetik / 60);
  const detik = totalDetik % 60;
  return `${String(menit).padStart(2, '0')}:${String(detik).padStart(2, '0')}`;
}

export function TabMejaSeduh({
  parameter,
  hasil,
  onUbahParameter,
  onSimpanResep,
  onKirimGramasiKeHpp,
}: PropertiMejaSeduh) {
  const [detikBerjalan, setDetikBerjalan] = useState(0);
  const [sedangBerjalan, setSedangBerjalan] = useState(false);
  const [namaResepBaru, setNamaResepBaru] = useState('');
  const [catatanBaristaBaru, setCatatanBaristaBaru] = useState('');
  const [pesanSimpan, setPesanSimpan] = useState<string | null>(null);
  const [galatSimpan, setGalatSimpan] = useState<string | null>(null);

  const totalDurasiTimer = hasil.tahapanTimer.reduce((jumlah, tahap) => jumlah + tahap.durasiDetik, 0);

  useEffect(() => {
    setSedangBerjalan(false);
    setDetikBerjalan(0);
  }, [parameter.metode]);

  useEffect(() => {
    if (!sedangBerjalan) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setDetikBerjalan((sebelumnya) => {
        if (sebelumnya + 1 >= totalDurasiTimer) {
          setSedangBerjalan(false);
          return totalDurasiTimer;
        }
        return sebelumnya + 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [sedangBerjalan, totalDurasiTimer]);

  let akumulasiTahap = 0;
  let indeksTahapAktif = hasil.tahapanTimer.length - 1;
  for (let i = 0; i < hasil.tahapanTimer.length; i += 1) {
    akumulasiTahap += hasil.tahapanTimer[i].durasiDetik;
    if (detikBerjalan < akumulasiTahap) {
      indeksTahapAktif = i;
      break;
    }
  }

  const tahapAktif = hasil.tahapanTimer[indeksTahapAktif];
  const selesaiSeduh = totalDurasiTimer > 0 && detikBerjalan >= totalDurasiTimer;
  const persenTimer = totalDurasiTimer > 0 ? Math.min(100, Math.round((detikBerjalan / totalDurasiTimer) * 100)) : 0;
  const terjemahanKode = terjemahkanKodeRacikan(hasil.kodeRacikan);
  const persenRobusta = 100 - parameter.persenArabika;

  const perbaruiSatuField = <K extends keyof ParameterSeduh>(kunci: K, nilai: ParameterSeduh[K]) => {
    onUbahParameter({
      ...parameter,
      [kunci]: nilai,
    });
  };

  const ubahMetodeDenganPresetRasio = (metodeBaru: MetodeSeduh) => {
    if (metodeBaru === 'Espresso') {
      onUbahParameter({
        ...parameter,
        metode: metodeBaru,
        rasioAir: 2,
        ukuranGilingan: 'Halus',
      });
      return;
    }

    const rasioDefault = metodeBaru === 'V60' ? 15 : metodeBaru === 'French Press' ? 14 : 13;
    const gilinganDefault: UkuranGilingan = metodeBaru === 'French Press' ? 'Kasar' : 'Sedang';
    onUbahParameter({
      ...parameter,
      metode: metodeBaru,
      rasioAir: parameter.metode === 'Espresso' ? rasioDefault : parameter.rasioAir,
      ukuranGilingan: gilinganDefault,
    });
  };

  const tanganiSubmitResep = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const namaBersih = namaResepBaru.trim();
    if (!namaBersih) {
      setGalatSimpan('Tuliskan nama resep terlebih dahulu agar mudah dicari di Buku Resep.');
      setPesanSimpan(null);
      return;
    }

    onSimpanResep(namaBersih, catatanBaristaBaru.trim());
    setNamaResepBaru('');
    setCatatanBaristaBaru('');
    setGalatSimpan(null);
    setPesanSimpan(`Resep "${namaBersih}" (${hasil.kodeRacikan}) tersimpan ke Buku Resep.`);
  };

  const gayaDiagnosis =
    hasil.diagnosis === 'Ekstraksi Seimbang'
      ? 'bg-okBg text-okInk border-okInk'
      : hasil.diagnosis === 'Cenderung Asam / Under-extracted'
        ? 'bg-warnBg text-warnInk border-warnInk'
        : 'bg-errBg text-errInk border-errInk';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <section
        aria-labelledby="judul-parameter-seduh"
        className="bg-surface border border-borderWarm rounded-xl p-6 sm:p-8"
      >
        <div className="mb-6">
          <h2 id="judul-parameter-seduh" className="font-serif text-2xl text-espresso font-bold">
            Kalibrasi Parameter Seduh
          </h2>
          <p className="text-roast mt-1">
            Atur komposisi biji, rasio air, suhu, dan gilingan untuk menguji keseimbangan ekstraksi.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label htmlFor="select-metode-seduh" className="block font-semibold text-espresso mb-2">
              Metode Seduh
            </label>
            <select
              id="select-metode-seduh"
              value={parameter.metode}
              onChange={(e) => ubahMetodeDenganPresetRasio(e.target.value as MetodeSeduh)}
              className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso"
            >
              {DAFTAR_METODE.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <label htmlFor="range-arabika" className="font-semibold text-espresso">
                Komposisi House Blend
              </label>
              <span className="text-sm font-semibold text-roast tabular-nums">
                {parameter.persenArabika}% Arabika / {persenRobusta}% Robusta
              </span>
            </div>
            <input
              id="range-arabika"
              type="range"
              min={0}
              max={100}
              step={5}
              value={parameter.persenArabika}
              onChange={(e) => perbaruiSatuField('persenArabika', Number(e.target.value))}
              className="w-full min-h-[44px]"
            />
            <div className="flex justify-between text-xs text-roast">
              <span>100% Robusta (0% Arabika)</span>
              <span>100% Arabika</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="select-tingkat-sangrai" className="block font-semibold text-espresso mb-2">
                Tingkat Sangrai
              </label>
              <select
                id="select-tingkat-sangrai"
                value={parameter.tingkatSangrai}
                onChange={(e) => perbaruiSatuField('tingkatSangrai', e.target.value as TingkatSangrai)}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso"
              >
                {DAFTAR_SANGRAI.map((tingkat) => (
                  <option key={tingkat} value={tingkat}>
                    {tingkat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="select-ukuran-gilingan" className="block font-semibold text-espresso mb-2">
                Ukuran Gilingan
              </label>
              <select
                id="select-ukuran-gilingan"
                value={parameter.ukuranGilingan}
                onChange={(e) => perbaruiSatuField('ukuranGilingan', e.target.value as UkuranGilingan)}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso"
              >
                {DAFTAR_GILINGAN.map((ukuran) => (
                  <option key={ukuran} value={ukuran}>
                    {ukuran}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <label htmlFor="input-gramasi-kopi" className="font-semibold text-espresso">
                Gramasi Kopi (gram)
              </label>
              <button
                type="button"
                onClick={() => onKirimGramasiKeHpp(parameter.gramasiKopi)}
                className="min-h-[44px] px-3 py-1.5 text-sm font-semibold rounded-lg border border-borderWarm text-espresso bg-paper hover:bg-caramel hover:text-surface hover:border-caramel active:translate-y-px"
              >
                Hitung HPP {parameter.gramasiKopi}g
              </button>
            </div>
            <input
              id="input-gramasi-kopi"
              type="number"
              min={5}
              max={60}
              step={1}
              value={parameter.gramasiKopi}
              onChange={(e) =>
                perbaruiSatuField('gramasiKopi', Math.max(1, Math.min(100, Number(e.target.value) || 1)))
              }
              className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso tabular-nums"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <label htmlFor="range-rasio-seduh" className="font-semibold text-espresso">
                Rasio Seduh
              </label>
              <span className="text-sm font-semibold text-roast tabular-nums">
                1:{parameter.rasioAir} (Total air {hasil.totalAirMl} ml)
              </span>
            </div>
            <input
              id="range-rasio-seduh"
              type="range"
              min={2}
              max={18}
              step={1}
              value={parameter.rasioAir}
              onChange={(e) => perbaruiSatuField('rasioAir', Number(e.target.value))}
              className="w-full min-h-[44px]"
            />
            <div className="flex justify-between text-xs text-roast tabular-nums">
              <span>1:2 (Pekat)</span>
              <span>1:10</span>
              <span>1:18 (Ringan)</span>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <label htmlFor="range-suhu-air" className="font-semibold text-espresso">
                Suhu Air Seduh
              </label>
              <span className="text-sm font-semibold text-roast tabular-nums">{parameter.suhuAir} C</span>
            </div>
            <input
              id="range-suhu-air"
              type="range"
              min={80}
              max={98}
              step={1}
              value={parameter.suhuAir}
              onChange={(e) => perbaruiSatuField('suhuAir', Number(e.target.value))}
              className="w-full min-h-[44px]"
            />
            <div className="flex justify-between text-xs text-roast tabular-nums">
              <span>80 C</span>
              <span>90 C</span>
              <span>98 C</span>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-8">
        <section
          aria-labelledby="judul-diagnosis-seduh"
          className="bg-surface border border-borderWarm rounded-xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-paper">
            <div>
              <p className="text-sm font-semibold text-roast">Kode Racikan Otomatis</p>
              <p className="font-mono text-2xl font-bold text-espresso tracking-tight mt-0.5">
                {hasil.kodeRacikan}
              </p>
              <p className="text-sm text-roast mt-1">{terjemahanKode.ringkasan}</p>
            </div>
            <div className={`rounded-lg border px-3.5 py-2 text-sm font-bold ${gayaDiagnosis}`}>
              {hasil.diagnosis}
            </div>
          </div>

          <div className="mt-5">
            <h2 id="judul-diagnosis-seduh" className="font-serif text-xl font-bold text-espresso">
              Profil Sensorik &amp; Takaran Cairan
            </h2>
            <p className="text-roast mt-1">{hasil.catatanKalibrasi}</p>
          </div>

          <dl className="grid grid-cols-2 gap-4 mt-6">
            <div className="rounded-lg bg-paper p-4 border border-borderWarm">
              <dt className="text-sm text-roast">Target Air Seduh</dt>
              <dd className="text-xl font-bold text-espresso tabular-nums mt-0.5">{hasil.totalAirMl} ml</dd>
            </div>
            <div className="rounded-lg bg-paper p-4 border border-borderWarm">
              <dt className="text-sm text-roast">Estimasi Kafein</dt>
              <dd className="text-xl font-bold text-espresso tabular-nums mt-0.5">
                {hasil.estimasiKafeinMg} mg
              </dd>
            </div>
          </dl>

          <div className="space-y-4 mt-6">
            {[
              { label: 'Acidity (Keasaman)', nilai: hasil.acidity },
              { label: 'Body (Kekentalan)', nilai: hasil.body },
              { label: 'Bitterness (Kepahitan)', nilai: hasil.bitterness },
            ].map((atribut) => (
              <div key={atribut.label}>
                <div className="flex justify-between text-sm font-semibold text-espresso mb-1.5">
                  <span>{atribut.label}</span>
                  <span className="tabular-nums">{atribut.nilai} / 10</span>
                </div>
                <div
                  role="meter"
                  aria-label={atribut.label}
                  aria-valuemin={1}
                  aria-valuemax={10}
                  aria-valuenow={atribut.nilai}
                  className="w-full h-3 rounded-full bg-paper border border-borderWarm overflow-hidden"
                >
                  <div
                    className="h-full bg-caramel"
                    style={{ width: `${Math.min(100, atribut.nilai * 10)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="judul-timer-tuang"
          className="bg-surface border border-borderWarm rounded-xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="judul-timer-tuang" className="font-serif text-xl font-bold text-espresso">
              Timer Seduh Bertahap
            </h2>
            <span className="font-mono text-2xl font-bold text-espresso tabular-nums" aria-live="off">
              {formatDetikKeMenit(detikBerjalan)} / {formatDetikKeMenit(totalDurasiTimer)}
            </span>
          </div>

          <div className="mt-4 rounded-lg bg-paper border border-borderWarm p-4" aria-live="polite">
            <p className="text-sm font-bold text-espresso">
              {selesaiSeduh
                ? 'Seduhan Selesai: Sajikan segera selagi suhu cangkir stabil.'
                : `Tahap Aktif: ${tahapAktif?.nama ?? '-'}`}
            </p>
            <p className="text-sm text-roast mt-1">
              {selesaiSeduh
                ? 'Seluruh tahapan waktu tuang telah terpenuhi. Tekan Ulang untuk memulai kalibrasi berikutnya.'
                : tahapAktif?.panduan}
            </p>
            <div className="w-full h-2.5 rounded-full bg-surface border border-borderWarm overflow-hidden mt-3">
              <div className="h-full bg-caramel" style={{ width: `${persenTimer}%` }} />
            </div>
          </div>

          <ol className="mt-5 space-y-2.5">
            {hasil.tahapanTimer.map((tahap, idx) => {
              const aktif = !selesaiSeduh && idx === indeksTahapAktif;
              return (
                <li
                  key={tahap.nama}
                  className={`flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 border text-sm ${
                    aktif
                      ? 'bg-paper border-caramel font-bold text-espresso'
                      : 'bg-surface border-borderWarm text-roast'
                  }`}
                >
                  <span>
                    {idx + 1}. {tahap.nama}
                  </span>
                  <span className="font-mono tabular-nums">{tahap.durasiDetik} dtk</span>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap gap-3 mt-6">
            <button
              type="button"
              disabled={sedangBerjalan || selesaiSeduh}
              onClick={() => setSedangBerjalan(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-lg font-semibold bg-caramel text-surface border border-caramel hover:bg-espresso hover:border-espresso active:translate-y-px disabled:opacity-50"
            >
              Mulai
            </button>
            <button
              type="button"
              disabled={!sedangBerjalan}
              onClick={() => setSedangBerjalan(false)}
              className="min-h-[44px] px-5 py-2.5 rounded-lg font-semibold bg-surface text-espresso border border-borderWarm hover:bg-paper active:translate-y-px disabled:opacity-50"
            >
              Jeda
            </button>
            <button
              type="button"
              disabled={detikBerjalan === 0 && !sedangBerjalan}
              onClick={() => {
                setSedangBerjalan(false);
                setDetikBerjalan(0);
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-lg font-semibold bg-surface text-espresso border border-borderWarm hover:bg-paper active:translate-y-px disabled:opacity-50"
            >
              Ulang
            </button>
          </div>
        </section>

        <section
          aria-labelledby="judul-simpan-resep"
          className="bg-surface border border-borderWarm rounded-xl p-6 sm:p-8"
        >
          <h2 id="judul-simpan-resep" className="font-serif text-xl font-bold text-espresso">
            Simpan ke Buku Resep
          </h2>
          <p className="text-sm text-roast mt-1">
            Catat nama racikan dan pengamatan cangkir agar barista shift berikutnya menggunakan takaran yang sama.
          </p>

          <form onSubmit={tanganiSubmitResep} className="space-y-4 mt-5" noValidate>
            <div>
              <label htmlFor="input-nama-resep" className="block font-semibold text-espresso mb-1.5">
                Nama Resep Racikan
              </label>
              <input
                id="input-nama-resep"
                type="text"
                placeholder="Contoh: V60 Sore Gayo Manis"
                value={namaResepBaru}
                onChange={(e) => setNamaResepBaru(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso"
              />
            </div>

            <div>
              <label htmlFor="input-catatan-barista" className="block font-semibold text-espresso mb-1.5">
                Catatan Uji Takaran (Opsional)
              </label>
              <textarea
                id="input-catatan-barista"
                rows={2}
                placeholder="Contoh: Tuang perlahan di tengah pada detik ke-40 untuk menonjolkan body."
                value={catatanBaristaBaru}
                onChange={(e) => setCatatanBaristaBaru(e.target.value)}
                className="w-full rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso"
              />
            </div>

            {galatSimpan && (
              <p role="alert" className="rounded-lg border border-errInk bg-errBg text-errInk px-3.5 py-2.5 text-sm font-semibold">
                {galatSimpan}
              </p>
            )}

            {pesanSimpan && (
              <p role="status" className="rounded-lg border border-okInk bg-okBg text-okInk px-3.5 py-2.5 text-sm font-semibold">
                {pesanSimpan}
              </p>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-lg font-semibold bg-caramel text-surface border border-caramel hover:bg-espresso hover:border-espresso active:translate-y-px"
            >
              Simpan ke Buku Resep
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
