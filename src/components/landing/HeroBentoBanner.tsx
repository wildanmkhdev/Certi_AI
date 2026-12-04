'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const HERO_HIGHLIGHTS = [
  'Format PDF, JPG, PNG (Maks 10 MB)',
  '4 Tingkat Pedoman SKPI UINSU',
  'Keputusan Akhir 100% oleh Dosen',
];

export function HeroBentoBanner() {
  return (
    <section className="py-12 sm:py-16 lg:py-20 text-center">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span className="bento-eyebrow bg-[var(--surface)] text-[var(--ink)]">
            UIN SUMATERA UTARA · SKPI
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--mint)] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--green)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
            Gratis untuk Sivitas
          </span>
        </div>

        <h1 className="mt-6 font-display text-[clamp(38px,5.4vw,66px)] font-extrabold leading-[1.06] tracking-tight text-[var(--ink)]">
          Sistem mengusulkan,
          <br />
          <span className="mt-2 inline-block rounded-2xl bg-[var(--bento-yellow)] px-4 py-0.5 text-[var(--bento-accent-ink)]">
            dosen memutuskan.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-[58ch] text-[16px] sm:text-[18px] leading-relaxed text-[var(--soft)]">
          Unggah sertifikat kegiatan mahasiswa dalam satu langkah. CertiAI membaca kategori, durasi,
          dan merekomendasikan bobot sesuai pedoman SKPI, sementara dosen tetap memegang keputusan
          akhir.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/register" className="btn-primary w-full sm:w-auto px-7 min-h-[48px] text-[15px]">
            Daftar Gratis
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="#alur" className="btn-secondary w-full sm:w-auto px-7 min-h-[48px] text-[15px]">
            Lihat Cara Kerja
          </Link>
        </div>

        <ul className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-[var(--line)] pt-7 text-[13.5px] font-medium text-[var(--soft)]">
          {HERO_HIGHLIGHTS.map((item) => (
            <li key={item} className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--green)]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
