'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, BookOpen, BadgeCheck, Zap } from 'lucide-react';
import { BrandMark } from '@/components/ui';

export interface AuthShellProps {
  children: React.ReactNode;
  title: React.ReactNode;
  subtitle: string;
}

export function AuthShell({ children, title, subtitle }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-bg-soft flex flex-col">
      {/* Header */}
      <header className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <BrandMark />
          <span className="flex flex-col">
            <span className="font-display text-xl font-semibold tracking-tight text-green-950 leading-none">
              Certi<span className="text-green-700">AI</span>
            </span>
            <span className="text-[12px] font-medium text-ink-soft tracking-wide mt-0.5">
              UIN Sumatera Utara
            </span>
          </span>
        </Link>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Visual */}
          <div className="hidden lg:block space-y-6 animate-slide-in-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-green-200 rounded-full shadow-soft-sm">
              <BadgeCheck className="w-4 h-4 text-green-700" />
              <span className="text-[13px] font-semibold text-green-800">
                Sistem Verifikasi Sertifikat UINSU
              </span>
            </div>

            <h1 className="font-display text-4xl xl:text-5xl font-semibold text-green-950 leading-tight">
              {title}
            </h1>
            <p className="text-ink-soft text-lg leading-relaxed">{subtitle}</p>

            {/* Feature highlights */}
            <div className="pt-8 space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-[14px] bg-white border border-green-200 transition-colors">
                <div className="w-10 h-10 rounded-[10px] bg-green-100 flex items-center justify-center flex-shrink-0 text-green-700">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-ink">Rekomendasi dalam Hitungan Detik</p>
                  <p className="text-[15px] text-ink-soft">Sistem membaca sertifikat dan menyusun rekomendasi bobot.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-[14px] bg-white border border-green-200 transition-colors">
                <div className="w-10 h-10 rounded-[10px] bg-green-100 flex items-center justify-center flex-shrink-0 text-green-700">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-ink">Data Aman</p>
                  <p className="text-[15px] text-ink-soft">Berkas tersimpan di penyimpanan privat UINSU.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-[14px] bg-white border border-green-200 transition-colors">
                <div className="w-10 h-10 rounded-[10px] bg-green-100 flex items-center justify-center flex-shrink-0 text-green-700">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-ink">Keputusan Akhir oleh Dosen</p>
                  <p className="text-[15px] text-ink-soft">Dosen meninjau rekomendasi dan menentukan hasil akhir.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="animate-slide-in-right">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
