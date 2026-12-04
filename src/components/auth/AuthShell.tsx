'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, BookOpen, Zap } from 'lucide-react';
import {
  BrandMark,
  BentoDonut,
  BentoBarChart,
  ThemeToggleButton,
} from '@/components/ui';

export interface AuthShellProps {
  children: React.ReactNode;
  title: React.ReactNode;
  subtitle: string;
}

export function AuthShell({ children, title, subtitle }: AuthShellProps) {
  return (
    <div className="min-h-svh bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      {/* Topbar */}
      <header className="bento-topbar">
        <div className="container-page flex items-center justify-between py-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <BrandMark size="sm" />
            <span className="flex flex-col">
              <span className="font-display text-lg font-extrabold tracking-tight text-[var(--ink)] leading-none">
                CertiAI
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)] mt-0.5">
                UIN Sumatera Utara
              </span>
            </span>
          </Link>

          <ThemeToggleButton />
        </div>
      </header>

      <main className="flex-1 container-page py-8 lg:py-12 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-stretch">
          {/* Left 6 cols: Modular Bento Showcase */}
          <div className="hidden lg:flex lg:col-span-6 flex-col gap-4 animate-slide-in-left">
            {/* Hero Dark Tile */}
            <div className="bento-dark p-8 flex-1 flex flex-col justify-between gap-6">
              <div>
                <span className="bento-eyebrow text-[var(--bento-dark-ink)]">
                  VERIFIKASI SKPI • UINSU
                </span>

                <p className="mt-5 font-display text-[30px] xl:text-[34px] font-extrabold leading-[1.12] tracking-tight text-[var(--bento-dark-ink)]">
                  {title}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--bento-dark-soft)]">
                  {subtitle}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex items-start gap-3">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[var(--bento-cyan)]" />
                  <div>
                    <p className="text-[14px] font-semibold text-[var(--bento-dark-ink)]">
                      Rekomendasi dalam Hitungan Detik
                    </p>
                    <p className="text-[13px] text-[var(--bento-dark-soft)]">
                      Sistem membaca kategori, durasi, dan bobot sertifikat secara otomatis.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[var(--bento-cyan)]" />
                  <div>
                    <p className="text-[14px] font-semibold text-[var(--bento-dark-ink)]">
                      Penyimpanan Privat UINSU
                    </p>
                    <p className="text-[13px] text-[var(--bento-dark-soft)]">
                      Akses terbatas hanya bagi mahasiswa pengunggah dan dosen peninjau.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--bento-cyan)]" />
                  <div>
                    <p className="text-[14px] font-semibold text-[var(--bento-dark-ink)]">
                      Keputusan Akhir oleh Dosen
                    </p>
                    <p className="text-[13px] text-[var(--bento-dark-soft)]">
                      Dosen pembimbing meninjau rekomendasi dan menetapkan bobot akhir.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom 2-tile Mini Bento Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bento-yellow p-5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="bento-eyebrow">Ekstraksi AI</span>
                  <p className="mt-2 font-display text-[15px] font-bold leading-snug">
                    Kategori &amp; durasi terbaca otomatis
                  </p>
                </div>
                <BentoDonut
                  percent={92}
                  size={60}
                  strokeWidth={7}
                  accentColor="#0E0F12"
                  trackColor="#0E0F12"
                  label="AI"
                />
              </div>

              <div className="bento-sage border-[1.25px] !border-[var(--edge)] p-5 flex flex-col justify-between gap-3">
                <div>
                  <span className="bento-eyebrow text-[var(--ink)]">Skala SKPI</span>
                  <p className="mt-1.5 font-display text-[15px] font-bold leading-snug text-[var(--ink)]">
                    Bobot terukur UINSU
                  </p>
                </div>
                <BentoBarChart
                  items={[
                    { label: 'Lokal', value: 35 },
                    { label: 'Regional', value: 58 },
                    { label: 'Nasional', value: 82, highlight: true },
                    { label: 'Internasional', value: 100 },
                  ]}
                  height={40}
                  variant="pill"
                />
              </div>
            </div>
          </div>

          {/* Right 6 cols: Form Container */}
          <div className="lg:col-span-6 flex items-center justify-center animate-slide-in-right">
            <div className="w-full max-w-xl">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
