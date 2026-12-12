import { useEffect, useRef, useState } from 'react';
import type { ParameterSeduh, ResepTersimpan } from '../types/brew.ts';
import { susunCsvResep, terjemahkanKodeRacikan } from '../utils/polaKodeRacikan.ts';

interface PropertiBukuResep {
  daftarResep: ResepTersimpan[];
  onTerapkanKeMejaSeduh: (parameter: ParameterSeduh) => void;
  onHapusResep: (id: string) => void;
  onBukaMejaSeduh: () => void;
  onMuatResepBawaan: () => void;
}

export function TabBukuResep({
  daftarResep,
  onTerapkanKeMejaSeduh,
  onHapusResep,
  onBukaMejaSeduh,
  onMuatResepBawaan,
}: PropertiBukuResep) {
  const [resepAkanDihapus, setResepAkanDihapus] = useState<ResepTersimpan | null>(null);
  const [pesanEkspor, setPesanEkspor] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const elemenDialog = dialogRef.current;
    if (!elemenDialog) {
      return;
    }

    if (resepAkanDihapus) {
      if (!elemenDialog.open) {
        elemenDialog.showModal();
      }
    } else if (elemenDialog.open) {
      elemenDialog.close();
    }
  }, [resepAkanDihapus]);

  const eksporKeCsv = () => {
    if (daftarResep.length === 0) {
      return;
    }
    const isiCsv = susunCsvResep(daftarResep);
    const blob = new Blob([isiCsv], { type: 'text/csv;charset=utf-8;' });
    const tautanUrl = URL.createObjectURL(blob);
    const jangkar = document.createElement('a');
    jangkar.href = tautanUrl;
    jangkar.download = `zeambut-buku-resep-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(jangkar);
    jangkar.click();
    document.body.removeChild(jangkar);
    URL.revokeObjectURL(tautanUrl);
    setPesanEkspor(`Berhasil mengekspor ${daftarResep.length} resep racikan ke berkas CSV.`);
  };

  const konfirmasiHapus = () => {
    if (!resepAkanDihapus) {
      return;
    }
    onHapusResep(resepAkanDihapus.id);
    setResepAkanDihapus(null);
  };

  return (
    <section
      aria-labelledby="judul-buku-resep"
      className="bg-surface border border-borderWarm rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-paper">
        <div>
          <h2 id="judul-buku-resep" className="font-serif text-2xl font-bold text-espresso">
            Arsip Buku Resep Kedai
          </h2>
          <p className="text-roast mt-1">
            Kumpulan parameter kalibrasi beserta terjemahan kode racikan untuk menjaga konsistensi seduhan antar-shift.
          </p>
        </div>

        <button
          type="button"
          onClick={eksporKeCsv}
          disabled={daftarResep.length === 0}
          className="min-h-[44px] px-5 py-2.5 rounded-lg font-semibold bg-caramel text-surface border border-caramel hover:bg-espresso hover:border-espresso active:translate-y-px disabled:opacity-50"
        >
          Ekspor CSV Resep
        </button>
      </div>

      {pesanEkspor && (
        <p
          role="status"
          className="mt-5 rounded-lg border border-okInk bg-okBg text-okInk px-4 py-3 text-sm font-semibold"
        >
          {pesanEkspor}
        </p>
      )}

      {daftarResep.length === 0 ? (
        <div className="mt-6 rounded-xl border border-borderWarm bg-paper p-8 text-center">
          <h3 className="font-serif text-xl font-bold text-espresso">Buku Resep Masih Kosong</h3>
          <p className="text-roast mt-2 max-w-xl mx-auto">
            Belum ada racikan yang disimpan. Buka tab Meja Seduh, atur komposisi blend, rasio, serta suhu air, lalu tekan tombol Simpan ke Buku Resep di panel kanan bawah.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onBukaMejaSeduh}
              className="min-h-[44px] px-5 py-2.5 rounded-lg font-semibold bg-caramel text-surface border border-caramel hover:bg-espresso hover:border-espresso active:translate-y-px"
            >
              Buka Meja Seduh
            </button>
            <button
              type="button"
              onClick={onMuatResepBawaan}
              className="min-h-[44px] px-5 py-2.5 rounded-lg font-semibold bg-surface text-espresso border border-borderWarm hover:bg-paper active:translate-y-px"
            >
              Muat 2 Resep Contoh Kedai
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {daftarResep.map((resep) => {
            const terjemahan = terjemahkanKodeRacikan(resep.kodeRacikan);
            const totalAir = Math.round(resep.parameter.gramasiKopi * resep.parameter.rasioAir);
            const gayaDiagnosis =
              resep.diagnosis === 'Ekstraksi Seimbang'
                ? 'bg-okBg text-okInk border-okInk'
                : resep.diagnosis === 'Cenderung Asam / Under-extracted'
                  ? 'bg-warnBg text-warnInk border-warnInk'
                  : 'bg-errBg text-errInk border-errInk';

            return (
              <article
                key={resep.id}
                className="rounded-xl border border-borderWarm bg-paper p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-caramel">{resep.kodeRacikan}</p>
                      <h3 className="font-serif text-xl font-bold text-espresso mt-0.5">
                        {resep.namaResep}
                      </h3>
                    </div>
                    <span className={`rounded-md border px-2.5 py-1 text-xs font-bold ${gayaDiagnosis}`}>
                      {resep.diagnosis}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-roast mt-2">{terjemahan.ringkasan}</p>

                  <dl className="grid grid-cols-2 gap-3 mt-4 text-sm bg-surface rounded-lg border border-borderWarm p-3.5">
                    <div>
                      <dt className="text-roast">Takaran &amp; Rasio</dt>
                      <dd className="font-semibold text-espresso tabular-nums">
                        {resep.parameter.gramasiKopi}g / 1:{resep.parameter.rasioAir} ({totalAir} ml)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-roast">Suhu &amp; Gilingan</dt>
                      <dd className="font-semibold text-espresso tabular-nums">
                        {resep.parameter.suhuAir} C, {resep.parameter.ukuranGilingan}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-roast">Acidity / Body / Bitter</dt>
                      <dd className="font-semibold text-espresso tabular-nums">
                        {resep.acidity} / {resep.body} / {resep.bitterness}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-roast">Estimasi Kafein</dt>
                      <dd className="font-semibold text-espresso tabular-nums">
                        {resep.estimasiKafeinMg} mg (Disimpan {resep.tanggalSimpan})
                      </dd>
                    </div>
                  </dl>

                  {resep.catatanBarista && (
                    <p className="text-sm text-espresso mt-3 italic">
                      Catatan: &quot;{resep.catatanBarista}&quot;
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-2 border-t border-borderWarm">
                  <button
                    type="button"
                    onClick={() => onTerapkanKeMejaSeduh(resep.parameter)}
                    className="flex-1 min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold bg-caramel text-surface border border-caramel hover:bg-espresso hover:border-espresso active:translate-y-px"
                  >
                    Terapkan ke Meja Seduh
                  </button>
                  <button
                    type="button"
                    onClick={() => setResepAkanDihapus(resep)}
                    className="min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold bg-errBg text-errInk border border-errInk hover:bg-errInk hover:text-surface active:translate-y-px"
                  >
                    Hapus Resep
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="judul-konfirmasi-hapus"
        onClose={() => setResepAkanDihapus(null)}
        className="rounded-xl border-2 border-borderWarm bg-surface text-espresso p-6 sm:p-8 max-w-md w-[calc(100%-2rem)] shadow-lg"
      >
        {resepAkanDihapus && (
          <div>
            <h3 id="judul-konfirmasi-hapus" className="font-serif text-xl font-bold text-espresso">
              Hapus Resep dari Arsip?
            </h3>
            <p className="text-roast mt-2">
              Anda akan menghapus resep <strong className="text-espresso">{resepAkanDihapus.namaResep}</strong> (
              <span className="font-mono">{resepAkanDihapus.kodeRacikan}</span>). Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex flex-wrap justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setResepAkanDihapus(null)}
                className="min-h-[44px] px-4 py-2 rounded-lg font-semibold border border-borderWarm bg-surface text-espresso hover:bg-paper active:translate-y-px"
              >
                Batal (Esc)
              </button>
              <button
                type="button"
                onClick={konfirmasiHapus}
                className="min-h-[44px] px-5 py-2 rounded-lg font-semibold border border-errInk bg-errInk text-surface hover:bg-espresso hover:border-espresso active:translate-y-px"
              >
                Ya, Hapus Resep
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
