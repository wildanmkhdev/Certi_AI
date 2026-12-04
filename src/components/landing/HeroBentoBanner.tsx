'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, FileCheck2, Sparkles } from 'lucide-react';

interface SampleScenario {
  id: string;
  tab: string;
  fileName: string;
  title: string;
  category: string;
  detail: string;
  weight: string;
  confidence: string;
  approved: boolean;
}

const SCENARIOS: SampleScenario[] = [
  {
    id: 'workshop',
    tab: 'Workshop',
    fileName: 'Sertifikat-Pelatihan-Jurnalistik.pdf',
    title: 'Pelatihan Jurnalistik Kampus',
    category: 'Workshop',
    detail: 'Lokal · 8 Jam',
    weight: '1',
    confidence: '96%',
    approved: true,
  },
  {
    id: 'seminar',
    tab: 'Seminar',
    fileName: 'Seminar-Nasional-TI-2026.pdf',
    title: 'Seminar Nasional Teknologi Informasi',
    category: 'Seminar',
    detail: 'Nasional · 6 Jam',
    weight: '2',
    confidence: '94%',
    approved: false,
  },
  {
    id: 'kompetisi',
    tab: 'Kompetisi',
    fileName: 'Piagam-KTI-Internasional.png',
    title: 'Juara II Karya Tulis Ilmiah',
    category: 'Kompetisi',
    detail: 'Internasional · Finalis',
    weight: '4',
    confidence: '98%',
    approved: true,
  },
];

function HeroMainTile() {
  return (
    <div className="lg:col-span-7 bento-card p-7 sm:p-10 flex flex-col justify-between gap-8">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="bento-eyebrow text-[var(--ink)]">UIN SUMATERA UTARA · SKPI</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mint)] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--green)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
            Gratis untuk Sivitas
          </span>
        </div>

        <h1 className="mt-5 font-display text-[clamp(34px,4.2vw,54px)] font-extrabold leading-[1.06] tracking-tight text-[var(--ink)]">
          Sistem mengusulkan,
          <span className="mt-1.5 inline-block rounded-2xl bg-[var(--bento-yellow)] px-3.5 py-0.5 text-[var(--bento-accent-ink)]">
            dosen memutuskan.
          </span>
        </h1>

        <p className="mt-5 max-w-[54ch] text-[15.5px] leading-relaxed text-[var(--soft)]">
          Unggah sertifikat kegiatan mahasiswa dalam satu langkah. CertiAI membaca kategori, durasi,
          dan merekomendasikan bobot sesuai pedoman SKPI, sementara dosen tetap memegang keputusan
          akhir.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          <Link href="/register" className="btn-primary px-6 min-h-[46px]">
            Daftar Gratis
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="#alur" className="btn-secondary px-6 min-h-[46px]">
            Lihat Cara Kerja
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-5 border-t border-[var(--line)]">
        {[
          ['Format Berkas', 'PDF, JPG, PNG'],
          ['Ukuran Maksimal', '10 MB per berkas'],
          ['Keputusan Akhir', '100% oleh Dosen'],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] px-3.5 py-2.5"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
              {label}
            </p>
            <p className="mt-0.5 font-display text-[14px] font-bold text-[var(--ink)]">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeroInteractivePreview() {
  const [activeId, setActiveId] = useState<string>(SCENARIOS[0].id);
  const current = SCENARIOS.find((item) => item.id === activeId) ?? SCENARIOS[0];

  return (
    <div className="bento-card p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="bento-eyebrow text-[var(--ink)]">
          <Sparkles className="h-3 w-3" />
          Simulasi Ekstraksi
        </span>
        <span className="font-mono text-[11px] font-semibold text-[var(--soft)] tabular-nums">
          Akurasi {current.confidence}
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Pilih contoh sertifikat SKPI"
        className="grid grid-cols-3 gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface-alt)] p-1"
      >
        {SCENARIOS.map((item) => {
          const isActive = item.id === current.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(item.id)}
              className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--edge)]'
                  : 'text-[var(--soft)] hover:text-[var(--ink)] border border-transparent'
              }`}
            >
              {item.tab}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[11px] text-[var(--soft)] truncate">{current.fileName}</p>
            <p className="mt-1 font-display text-[17px] font-bold leading-snug text-[var(--ink)]">
              {current.title}
            </p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)]">
            <FileCheck2 className="h-4 w-4" />
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
              Kategori &amp; Skala
            </p>
            <p className="mt-0.5 text-[13px] font-semibold text-[var(--ink)]">{current.detail}</p>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
              Rekomendasi Bobot
            </p>
            <p className="mt-0.5 font-display text-[16px] font-extrabold text-[var(--ink)] tabular-nums">
              {current.weight} Poin SKPI
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[12px] text-[var(--soft)]">Status verifikasi</span>
          {current.approved ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--mint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--green)]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Disetujui Dosen
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-bg)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--amber)]">
              <Clock className="h-3.5 w-3.5" />
              Menunggu Tinjauan
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function HeroBentoBanner() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <HeroMainTile />

      <div className="lg:col-span-5 flex flex-col gap-4">
        <HeroInteractivePreview />

        <div className="grid grid-cols-2 gap-4">
          <div className="bento-yellow p-4 sm:p-5 flex flex-col justify-between gap-2">
            <span className="bento-eyebrow">Alur Ringkas</span>
            <div>
              <p className="font-display text-[22px] font-extrabold leading-none tabular-nums">
                3 Langkah
              </p>
              <p className="mt-1 text-[12.5px] leading-snug opacity-85">
                Unggah, ekstrak, lalu disetujui dosen.
              </p>
            </div>
          </div>

          <div className="bento-sage border-[1.25px] !border-[var(--edge)] p-4 sm:p-5 flex flex-col justify-between gap-2">
            <span className="bento-eyebrow text-[var(--ink)]">Pedoman SKPI</span>
            <div>
              <p className="font-display text-[22px] font-extrabold leading-none text-[var(--ink)] tabular-nums">
                4 Tingkat
              </p>
              <p className="mt-1 text-[12.5px] leading-snug text-[var(--soft)]">
                Lokal hingga skala internasional.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
