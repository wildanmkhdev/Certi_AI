'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ScrollReveal } from '@/components/landing/ScrollReveal';

export function HeroBentoBanner() {
  return (
    <section className="py-8 sm:py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
        <ScrollReveal direction="up" className="lg:col-span-5 flex flex-col items-start text-left">
          <h1 className="font-display text-[clamp(36px,4.3vw,54px)] font-extrabold leading-[1.06] tracking-tight text-[var(--ink)]">
            Sistem mengusulkan,
            <span className="mt-1 inline-flex items-center gap-2.5">
              <span>dosen memutuskan.</span>
              <svg
                aria-hidden="true"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                className="shrink-0"
              >
                <path
                  d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5V3z"
                  fill="var(--bento-yellow)"
                  stroke="var(--edge)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-5 max-w-[44ch] text-[15.5px] sm:text-[16.5px] leading-relaxed text-[var(--soft)]">
            Unggah sertifikat kegiatan mahasiswa dalam satu langkah. CertiAI membaca kategori,
            durasi, dan merekomendasikan bobot sesuai pedoman SKPI, sementara dosen tetap memegang
            keputusan akhir.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/register" className="btn-primary px-6 min-h-[46px]">
              Daftar Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="#alur" className="btn-secondary px-6 min-h-[46px]">
              Lihat Cara Kerja
            </Link>
          </div>

          <p className="mt-10 font-mono text-[12px] tracking-wide text-[var(--muted)]">
            UIN Sumatera Utara · Sistem SKPI
          </p>
        </ScrollReveal>

        <ScrollReveal
          direction="scale"
          delay={110}
          className="lg:col-span-7 flex items-center justify-center lg:justify-end"
        >
          <div className="w-full max-w-[600px] [html[data-theme='dark']_&]:rounded-3xl [html[data-theme='dark']_&]:bg-[#EAEAE3] [html[data-theme='dark']_&]:p-5">
            <Image
              src="/images/hero-illustration.png"
              alt="Ilustrasi mahasiswa dan dosen meninjau sertifikat SKPI pada sistem CertiAI"
              width={886}
              height={716}
              priority
              className="w-full h-auto object-contain select-none"
            />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
