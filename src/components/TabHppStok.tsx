import { useMemo, useState } from 'react';
import type { BahanBaku, FilterStatusStok, InputKalkulatorHpp } from '../types/brew.ts';
import { formatRupiah, hitungHppPerCup, tentukanStatusStok } from '../utils/polaKodeRacikan.ts';

interface PropertiHppStok {
  gramasiDariMejaSeduh: number;
  daftarBahan: BahanBaku[];
  statusMuatStok: 'loading' | 'ready' | 'error';
  pesanGalatStok: string | null;
  onMuatUlangStok: () => void;
  onSimulasiGalatStok: () => void;
  onPulihkanStokBawaan: () => void;
  onKosongkanSemuaStok: () => void;
  onTambahBahan: (bahanBaru: Omit<BahanBaku, 'id'>) => void;
  onSesuaikanStok: (id: string, selisih: number) => void;
  onHapusBahan: (id: string) => void;
}

const FILTER_STOK: FilterStatusStok[] = ['Semua', 'Aman', 'Menipis', 'Habis'];

export function TabHppStok({
  gramasiDariMejaSeduh,
  daftarBahan,
  statusMuatStok,
  pesanGalatStok,
  onMuatUlangStok,
  onSimulasiGalatStok,
  onPulihkanStokBawaan,
  onKosongkanSemuaStok,
  onTambahBahan,
  onSesuaikanStok,
  onHapusBahan,
}: PropertiHppStok) {
  const [inputHpp, setInputHpp] = useState<InputKalkulatorHpp>({
    gramasiKopi: gramasiDariMejaSeduh,
    hargaBijiPerKg: 210000,
    volumeSusuMl: 120,
    hargaSusuPerLiter: 24000,
    biayaPemanisSirup: 1200,
    biayaCupKemasan: 1500,
    targetMarginPersen: 55,
  });

  const [kataKunci, setKataKunci] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatusStok>('Semua');

  const [namaBahanBaru, setNamaBahanBaru] = useState('');
  const [kategoriBaru, setKategoriBaru] = useState<BahanBaku['kategori']>('Biji Kopi');
  const [stokAwalBaru, setStokAwalBaru] = useState('1000');
  const [batasMinBaru, setBatasMinBaru] = useState('300');
  const [satuanBaru, setSatuanBaru] = useState('g');
  const [hargaBeliBaru, setHargaBeliBaru] = useState('185000');
  const [ketSatuanBaru, setKetSatuanBaru] = useState('per 1 kg');
  const [galatFormBahan, setGalatFormBahan] = useState<string | null>(null);
  const [infoFormBahan, setInfoFormBahan] = useState<string | null>(null);
  const [langkahPenyesuaian, setLangkahPenyesuaian] = useState<Record<string, number>>({});

  const hasilHpp = useMemo(() => hitungHppPerCup(inputHpp), [inputHpp]);

  const daftarTersaring = useMemo(() => {
    const kueri = kataKunci.trim().toLowerCase();
    return daftarBahan.filter((item) => {
      const status = tentukanStatusStok(item.stokSaatIni, item.batasMinimum);
      const cocokStatus = filterStatus === 'Semua' || status === filterStatus;
      const cocokKueri =
        kueri.length === 0 ||
        item.nama.toLowerCase().includes(kueri) ||
        item.kategori.toLowerCase().includes(kueri);
      return cocokStatus && cocokKueri;
    });
  }, [daftarBahan, kataKunci, filterStatus]);

  const ubahFieldHpp = <K extends keyof InputKalkulatorHpp>(kunci: K, nilai: number) => {
    setInputHpp((lama) => ({
      ...lama,
      [kunci]: Number.isFinite(nilai) ? Math.max(0, nilai) : 0,
    }));
  };

  const tanganiTambahBahan = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const namaBersih = namaBahanBaru.trim();
    const satuanBersih = satuanBaru.trim();
    const ketBersih = ketSatuanBaru.trim();
    const angkaStok = Number(stokAwalBaru);
    const angkaBatas = Number(batasMinBaru);
    const angkaHarga = Number(hargaBeliBaru);

    if (!namaBersih || !satuanBersih) {
      setGalatFormBahan('Nama bahan dan satuan takar wajib diisi sebelum menyimpan stok baru.');
      setInfoFormBahan(null);
      return;
    }

    if (!Number.isFinite(angkaStok) || angkaStok < 0 || !Number.isFinite(angkaBatas) || angkaBatas < 0) {
      setGalatFormBahan('Stok awal dan batas minimum harus berupa angka nol atau positif.');
      setInfoFormBahan(null);
      return;
    }

    onTambahBahan({
      nama: namaBersih,
      kategori: kategoriBaru,
      stokSaatIni: Math.round(angkaStok),
      batasMinimum: Math.round(angkaBatas),
      satuan: satuanBersih,
      hargaPerSatuanBeli: Number.isFinite(angkaHarga) && angkaHarga >= 0 ? Math.round(angkaHarga) : 0,
      keteranganSatuanBeli: ketBersih || `per ${satuanBersih}`,
    });

    setNamaBahanBaru('');
    setGalatFormBahan(null);
    setInfoFormBahan(`Bahan "${namaBersih}" ditambahkan ke daftar inventaris bar.`);
  };

  const ambilNilaiLangkah = (bahan: BahanBaku): number => {
    if (langkahPenyesuaian[bahan.id] !== undefined) {
      return langkahPenyesuaian[bahan.id];
    }
    return bahan.satuan === 'lembar' ? 10 : 100;
  };

  return (
    <div>
      <section
        aria-labelledby="judul-kalkulator-hpp"
        className="bg-surface border border-borderWarm rounded-xl p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h2 id="judul-kalkulator-hpp" className="font-serif text-2xl font-bold text-espresso">
              Kalkulator HPP per Cangkir
            </h2>
            <p className="text-roast mt-1">
              Hitung modal bahan per sajian dan rekomendasi harga jual menu kedai dengan pembulatan kasir Rp 500.
            </p>
          </div>
          <button
            type="button"
            onClick={() => ubahFieldHpp('gramasiKopi', gramasiDariMejaSeduh)}
            className="min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold border border-borderWarm bg-paper text-espresso hover:bg-caramel hover:text-surface hover:border-caramel active:translate-y-px"
          >
            Ambil Gramasi Meja Seduh ({gramasiDariMejaSeduh}g)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="hpp-gramasi-kopi" className="block font-semibold text-espresso mb-1.5">
                Gramasi Kopi (g)
              </label>
              <input
                id="hpp-gramasi-kopi"
                type="number"
                min={0}
                step={1}
                value={inputHpp.gramasiKopi}
                onChange={(e) => ubahFieldHpp('gramasiKopi', Number(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="hpp-harga-biji" className="block font-semibold text-espresso mb-1.5">
                Harga Biji Sangrai (Rp/kg)
              </label>
              <input
                id="hpp-harga-biji"
                type="number"
                min={0}
                step={5000}
                value={inputHpp.hargaBijiPerKg}
                onChange={(e) => ubahFieldHpp('hargaBijiPerKg', Number(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="hpp-volume-susu" className="block font-semibold text-espresso mb-1.5">
                Tambahan Susu (ml)
              </label>
              <input
                id="hpp-volume-susu"
                type="number"
                min={0}
                step={10}
                value={inputHpp.volumeSusuMl}
                onChange={(e) => ubahFieldHpp('volumeSusuMl', Number(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="hpp-harga-susu" className="block font-semibold text-espresso mb-1.5">
                Harga Susu (Rp/liter)
              </label>
              <input
                id="hpp-harga-susu"
                type="number"
                min={0}
                step={1000}
                value={inputHpp.hargaSusuPerLiter}
                onChange={(e) => ubahFieldHpp('hargaSusuPerLiter', Number(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="hpp-biaya-pemanis" className="block font-semibold text-espresso mb-1.5">
                Pemanis / Sirup (Rp/cup)
              </label>
              <input
                id="hpp-biaya-pemanis"
                type="number"
                min={0}
                step={100}
                value={inputHpp.biayaPemanisSirup}
                onChange={(e) => ubahFieldHpp('biayaPemanisSirup', Number(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="hpp-biaya-kemasan" className="block font-semibold text-espresso mb-1.5">
                Cup, Tutup &amp; Filter (Rp)
              </label>
              <input
                id="hpp-biaya-kemasan"
                type="number"
                min={0}
                step={100}
                value={inputHpp.biayaCupKemasan}
                onChange={(e) => ubahFieldHpp('biayaCupKemasan', Number(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2.5 text-espresso tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex justify-between items-baseline mb-1.5">
                <label htmlFor="hpp-target-margin" className="font-semibold text-espresso">
                  Target Margin Kotor Kedai
                </label>
                <span className="text-sm font-bold text-roast tabular-nums">
                  {inputHpp.targetMarginPersen}%
                </span>
              </div>
              <input
                id="hpp-target-margin"
                type="range"
                min={15}
                max={80}
                step={1}
                value={inputHpp.targetMarginPersen}
                onChange={(e) => ubahFieldHpp('targetMarginPersen', Number(e.target.value))}
                className="w-full min-h-[44px]"
              />
              <div className="flex justify-between text-xs text-roast tabular-nums">
                <span>15% (Margin Tipis)</span>
                <span>55% (Standar Kedai)</span>
                <span>80%</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-paper border border-borderWarm p-6 space-y-5">
            <div>
              <p className="text-sm font-semibold text-roast">Modal HPP Pokok per Cangkir</p>
              <p className="text-3xl font-bold text-espresso tabular-nums mt-1">
                {formatRupiah(hasilHpp.hppPerCup)}
              </p>
            </div>

            <dl className="space-y-2.5 text-sm border-t border-b border-borderWarm py-4">
              <div className="flex justify-between gap-4">
                <dt className="text-roast">Biaya Biji Kopi ({inputHpp.gramasiKopi} g)</dt>
                <dd className="font-semibold text-espresso tabular-nums">{formatRupiah(hasilHpp.biayaKopi)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-roast">Biaya Susu ({inputHpp.volumeSusuMl} ml)</dt>
                <dd className="font-semibold text-espresso tabular-nums">{formatRupiah(hasilHpp.biayaSusu)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-roast">Pemanis, Sirup &amp; Kemasan</dt>
                <dd className="font-semibold text-espresso tabular-nums">
                  {formatRupiah(hasilHpp.biayaPendukung)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-roast">Estimasi Laba Kotor per Cup</dt>
                <dd className="font-semibold text-okInk tabular-nums">{formatRupiah(hasilHpp.nilaiMargin)}</dd>
              </div>
            </dl>

            <div className="rounded-lg bg-surface border border-caramel p-4">
              <p className="text-sm font-semibold text-roast">
                Rekomendasi Harga Jual (Target Margin {inputHpp.targetMarginPersen}%)
              </p>
              <p className="text-2xl font-bold text-caramel tabular-nums mt-0.5">
                {formatRupiah(hasilHpp.rekomendasiHargaJual)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="judul-stok-bahan"
        className="mt-8 bg-surface border border-borderWarm rounded-xl p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-paper">
          <div>
            <h2 id="judul-stok-bahan" className="font-serif text-2xl font-bold text-espresso">
              Stok Bahan Baku Bar
            </h2>
            <p className="text-roast mt-1">
              Pantau ketersediaan biji sangrai, susu, pemanis, dan kertas filter beserta batas pemesanan ulang.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onMuatUlangStok}
              disabled={statusMuatStok === 'loading'}
              className="min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-semibold border border-borderWarm bg-paper text-espresso hover:bg-caramel hover:text-surface hover:border-caramel active:translate-y-px disabled:opacity-50"
            >
              Segarkan Data
            </button>
            <button
              type="button"
              onClick={onSimulasiGalatStok}
              className="min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-semibold border border-borderWarm bg-surface text-roast hover:bg-errBg hover:text-errInk hover:border-errInk active:translate-y-px"
            >
              Uji Kondisi Galat
            </button>
          </div>
        </div>

        <form onSubmit={tanganiTambahBahan} className="mt-6 rounded-xl bg-paper border border-borderWarm p-5" noValidate>
          <h3 className="font-serif text-lg font-bold text-espresso">Tambah Bahan Baku Baru</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            <div className="sm:col-span-2">
              <label htmlFor="stok-nama-baru" className="block text-sm font-semibold text-espresso mb-1">
                Nama Bahan
              </label>
              <input
                id="stok-nama-baru"
                type="text"
                placeholder="Contoh: Biji Arabika Flores Bajawa"
                value={namaBahanBaru}
                onChange={(e) => setNamaBahanBaru(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3 py-2 text-espresso"
              />
            </div>

            <div>
              <label htmlFor="stok-kategori-baru" className="block text-sm font-semibold text-espresso mb-1">
                Kategori
              </label>
              <select
                id="stok-kategori-baru"
                value={kategoriBaru}
                onChange={(e) => setKategoriBaru(e.target.value as BahanBaku['kategori'])}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3 py-2 text-espresso"
              >
                <option value="Biji Kopi">Biji Kopi</option>
                <option value="Susu & Krimer">Susu &amp; Krimer</option>
                <option value="Pemanis">Pemanis</option>
                <option value="Perlengkapan">Perlengkapan</option>
              </select>
            </div>

            <div>
              <label htmlFor="stok-satuan-baru" className="block text-sm font-semibold text-espresso mb-1">
                Satuan Takar
              </label>
              <input
                id="stok-satuan-baru"
                type="text"
                placeholder="g / ml / lembar"
                value={satuanBaru}
                onChange={(e) => setSatuanBaru(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3 py-2 text-espresso"
              />
            </div>

            <div>
              <label htmlFor="stok-awal-baru" className="block text-sm font-semibold text-espresso mb-1">
                Stok Saat Ini
              </label>
              <input
                id="stok-awal-baru"
                type="number"
                min={0}
                value={stokAwalBaru}
                onChange={(e) => setStokAwalBaru(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3 py-2 text-espresso tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="stok-batas-baru" className="block text-sm font-semibold text-espresso mb-1">
                Batas Minimum Aman
              </label>
              <input
                id="stok-batas-baru"
                type="number"
                min={0}
                value={batasMinBaru}
                onChange={(e) => setBatasMinBaru(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3 py-2 text-espresso tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="stok-harga-baru" className="block text-sm font-semibold text-espresso mb-1">
                Harga Beli (Rp)
              </label>
              <input
                id="stok-harga-baru"
                type="number"
                min={0}
                step={1000}
                value={hargaBeliBaru}
                onChange={(e) => setHargaBeliBaru(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3 py-2 text-espresso tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="stok-ket-harga-baru" className="block text-sm font-semibold text-espresso mb-1">
                Keterangan Beli
              </label>
              <input
                id="stok-ket-harga-baru"
                type="text"
                placeholder="per 1 kg"
                value={ketSatuanBaru}
                onChange={(e) => setKetSatuanBaru(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3 py-2 text-espresso"
              />
            </div>
          </div>

          {galatFormBahan && (
            <p role="alert" className="mt-4 rounded-lg border border-errInk bg-errBg text-errInk px-3.5 py-2.5 text-sm font-semibold">
              {galatFormBahan}
            </p>
          )}

          {infoFormBahan && (
            <p role="status" className="mt-4 rounded-lg border border-okInk bg-okBg text-okInk px-3.5 py-2.5 text-sm font-semibold">
              {infoFormBahan}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-lg font-semibold bg-caramel text-surface border border-caramel hover:bg-espresso hover:border-espresso active:translate-y-px"
            >
              Tambah ke Stok Bar
            </button>
            {daftarBahan.length > 0 && (
              <button
                type="button"
                onClick={onKosongkanSemuaStok}
                className="min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold border border-borderWarm bg-surface text-roast hover:bg-errBg hover:text-errInk hover:border-errInk active:translate-y-px"
              >
                Kosongkan Daftar (Uji Kondisi Kosong)
              </button>
            )}
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <div>
            <label htmlFor="cari-bahan-baku" className="block text-sm font-semibold text-espresso mb-1.5">
              Cari Nama atau Kategori Bahan
            </label>
            <input
              id="cari-bahan-baku"
              type="search"
              placeholder="Ketik Gayo, Susu, atau Filter..."
              value={kataKunci}
              onChange={(e) => setKataKunci(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2 text-espresso"
            />
          </div>

          <div>
            <label htmlFor="filter-status-stok" className="block text-sm font-semibold text-espresso mb-1.5">
              Saring Status Ketersediaan
            </label>
            <select
              id="filter-status-stok"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as FilterStatusStok)}
              className="w-full min-h-[44px] rounded-lg border border-borderWarm bg-surface px-3.5 py-2 text-espresso"
            >
              {FILTER_STOK.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6">
          {statusMuatStok === 'loading' && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-borderWarm bg-paper p-8 text-center"
            >
              <p className="font-serif text-lg font-bold text-espresso">
                Memuat catatan inventaris bahan baku bar...
              </p>
              <p className="text-sm text-roast mt-1">
                Mohon tunggu sebentar, sistem sedang membaca saldo stok terakhir dari penyimpanan lokal.
              </p>
            </div>
          )}

          {statusMuatStok === 'error' && (
            <div
              role="alert"
              className="rounded-xl border border-errInk bg-errBg p-6 sm:p-8"
            >
              <h3 className="font-serif text-lg font-bold text-errInk">
                Gagal Membaca Data Stok Bahan Baku
              </h3>
              <p className="text-sm text-errInk mt-1">
                {pesanGalatStok ??
                  'Terjadi gangguan saat memuat catatan stok lokal. Periksa izin penyimpanan peramban atau muat ulang daftar.'}
              </p>
              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  type="button"
                  onClick={onMuatUlangStok}
                  className="min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold bg-errInk text-surface border border-errInk hover:bg-espresso hover:border-espresso active:translate-y-px"
                >
                  Coba Muat Ulang Stok
                </button>
                <button
                  type="button"
                  onClick={onPulihkanStokBawaan}
                  className="min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold bg-surface text-espresso border border-borderWarm hover:bg-paper active:translate-y-px"
                >
                  Pulihkan Stok Bawaan Kedai
                </button>
              </div>
            </div>
          )}

          {statusMuatStok === 'ready' && daftarBahan.length === 0 && (
            <div className="rounded-xl border border-borderWarm bg-paper p-8 text-center">
              <h3 className="font-serif text-xl font-bold text-espresso">
                Belum Ada Bahan Baku Tercatat
              </h3>
              <p className="text-roast mt-2 max-w-xl mx-auto">
                Inventaris kedai masih kosong. Tambahkan bahan pertama melalui formulir di atas atau muat daftar bahan bawaan kedai untuk mulai mencatat stok masuk dan keluar.
              </p>
              <button
                type="button"
                onClick={onPulihkanStokBawaan}
                className="mt-5 min-h-[44px] px-5 py-2.5 rounded-lg font-semibold bg-caramel text-surface border border-caramel hover:bg-espresso hover:border-espresso active:translate-y-px"
              >
                Muat 5 Bahan Bawaan Kedai
              </button>
            </div>
          )}

          {statusMuatStok === 'ready' && daftarBahan.length > 0 && daftarTersaring.length === 0 && (
            <div className="rounded-xl border border-borderWarm bg-paper p-8 text-center">
              <h3 className="font-serif text-xl font-bold text-espresso">
                Tidak Ada Bahan yang Cocok dengan Filter
              </h3>
              <p className="text-roast mt-2">
                Pencarian &quot;{kataKunci}&quot; pada status &quot;{filterStatus}&quot; tidak menemukan hasil. Atur ulang kata kunci atau tampilkan semua status stok.
              </p>
              <button
                type="button"
                onClick={() => {
                  setKataKunci('');
                  setFilterStatus('Semua');
                }}
                className="mt-4 min-h-[44px] px-5 py-2.5 rounded-lg font-semibold bg-surface text-espresso border border-borderWarm hover:bg-caramel hover:text-surface hover:border-caramel active:translate-y-px"
              >
                Reset Pencarian &amp; Filter
              </button>
            </div>
          )}

          {statusMuatStok === 'ready' && daftarTersaring.length > 0 && (
            <ul className="space-y-4">
              {daftarTersaring.map((bahan) => {
                const status = tentukanStatusStok(bahan.stokSaatIni, bahan.batasMinimum);
                const lencanaStatus =
                  status === 'Aman'
                    ? 'bg-okBg text-okInk border-okInk'
                    : status === 'Menipis'
                      ? 'bg-warnBg text-warnInk border-warnInk'
                      : 'bg-errBg text-errInk border-errInk';
                const langkah = ambilNilaiLangkah(bahan);

                return (
                  <li
                    key={bahan.id}
                    className="rounded-xl border border-borderWarm bg-surface p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-serif text-lg font-bold text-espresso">{bahan.nama}</h3>
                        <span className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${lencanaStatus}`}>
                          Status: {status}
                        </span>
                      </div>
                      <p className="text-sm text-roast">
                        Kategori: {bahan.kategori} | Harga acuan: {formatRupiah(bahan.hargaPerSatuanBeli)}{' '}
                        ({bahan.keteranganSatuanBeli})
                      </p>
                      <p className="text-sm font-semibold text-espresso tabular-nums">
                        Saldo Stok: {bahan.stokSaatIni.toLocaleString('id-ID')} {bahan.satuan}{' '}
                        <span className="font-normal text-roast">
                          (Batas minimum {bahan.batasMinimum.toLocaleString('id-ID')} {bahan.satuan})
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-end gap-2.5">
                      <div>
                        <label
                          htmlFor={`langkah-${bahan.id}`}
                          className="block text-xs font-semibold text-roast mb-1"
                        >
                          Jumlah ({bahan.satuan})
                        </label>
                        <input
                          id={`langkah-${bahan.id}`}
                          type="number"
                          min={1}
                          value={langkah}
                          onChange={(e) =>
                            setLangkahPenyesuaian((lama) => ({
                              ...lama,
                              [bahan.id]: Math.max(1, Number(e.target.value) || 1),
                            }))
                          }
                          className="w-24 min-h-[44px] rounded-lg border border-borderWarm bg-paper px-3 py-2 text-sm text-espresso tabular-nums"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => onSesuaikanStok(bahan.id, -langkah)}
                        disabled={bahan.stokSaatIni <= 0}
                        aria-label={`Kurangi stok ${bahan.nama} sebanyak ${langkah} ${bahan.satuan}`}
                        className="min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-semibold border border-borderWarm bg-surface text-espresso hover:bg-paper active:translate-y-px disabled:opacity-50"
                      >
                        Keluar (-{langkah})
                      </button>

                      <button
                        type="button"
                        onClick={() => onSesuaikanStok(bahan.id, langkah)}
                        aria-label={`Tambah stok ${bahan.nama} sebanyak ${langkah} ${bahan.satuan}`}
                        className="min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-semibold border border-caramel bg-caramel text-surface hover:bg-espresso hover:border-espresso active:translate-y-px"
                      >
                        Masuk (+{langkah})
                      </button>

                      <button
                        type="button"
                        onClick={() => onHapusBahan(bahan.id)}
                        aria-label={`Hapus bahan ${bahan.nama} dari daftar stok`}
                        className="min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-semibold border border-errInk bg-errBg text-errInk hover:bg-errInk hover:text-surface active:translate-y-px"
                      >
                        Hapus
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
