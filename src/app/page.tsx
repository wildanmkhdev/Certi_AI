'use client';

import React from 'react';
import Link from 'next/link';
import {
  BrandMark,
  BentoDonut,
  BentoBarChart,
  ThemeToggleButton,
} from '@/components/ui';
import { HeroBentoBanner } from '@/components/landing/HeroBentoBanner';
import { ScrollReveal } from '@/components/landing/ScrollReveal';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Upload,
  UserCheck,
} from 'lucide-react';

function UploadSheet() {
  return (
    <div data-ui className="bento-card h-full w-full min-w-0 overflow-hidden p-5 sm:p-6 flex flex-col justify-between gap-5">
      <div>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="font-display text-[15px] font-bold text-[var(--ink)]">Unggah sertifikat</p>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--soft)]">
            PDF · JPG · PNG · maks 10 MB
          </span>
        </div>

        <div className="mt-4 flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] px-3.5 py-3.5 sm:gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)]">
            <Upload className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-[var(--ink)]">
              Sertifikat-Pelatihan-Jurnalistik.pdf
            </p>
            <p className="text-[12px] text-[var(--soft)]">2,4 MB · selesai diunggah</p>
          </div>
          <span className="rounded-full bg-[var(--mint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--green)]">
            Siap
          </span>
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[var(--soft)]">Membaca kategori dan durasi</span>
            <span className="font-mono font-semibold text-[var(--green)]">100%</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--surface-alt)] overflow-hidden">
            <div className="h-full w-full rounded-full bg-[var(--bento-cyan)]" />
          </div>
        </div>

        <div className="mt-4 grid min-w-0 grid-cols-3 gap-2.5">
          {[
            ['Kategori', 'Workshop'],
            ['Durasi', '8 jam'],
            ['Bobot', '1'],
          ].map(([label, value]) => (
            <div
              key={label}
              className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] px-3 py-2.5"
            >
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                {label}
              </p>
              <p className="mt-0.5 font-display text-[15px] font-bold text-[var(--ink)]">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--soft)]">
            Ringkasan Tinjauan
          </span>
          <span className="rounded-full bg-[var(--mint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--green)]">
            Tercatat Otomatis
          </span>
        </div>
        <p className="text-[13px] leading-relaxed text-[var(--soft)]">
          Setelah ekstraksi selesai, berkas langsung masuk ke antrean tinjauan dosen pembimbing
          beserta alasan rekomendasi bobotnya.
        </p>
      </div>
    </div>
  );
}

function ResultSheet() {
  return (
    <div data-ui className="bento-card p-6 sm:p-7 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="bento-eyebrow text-[var(--ink)]">Rekomendasi &amp; Hasil</span>
            <h3 className="mt-2.5 font-display text-[20px] sm:text-[22px] font-bold leading-tight text-[var(--ink)] break-words">
              Sertifikat-Pelatihan-Jurnalistik.pdf
            </h3>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--edge)] bg-[var(--surface-alt)] text-[var(--ink)]">
            <FileText className="h-4 w-4" />
          </span>
        </div>

        <dl className="mt-5 divide-y divide-[var(--line)] text-[14px]">
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="text-[var(--soft)]">Kategori</dt>
            <dd className="font-semibold text-[var(--ink)]">Workshop</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="text-[var(--soft)]">Durasi</dt>
            <dd className="font-semibold text-[var(--ink)]">8 jam</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="text-[var(--soft)]">Rekomendasi bobot</dt>
            <dd className="font-mono text-base font-bold text-[var(--ink)]">1</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="text-[var(--soft)]">Keputusan</dt>
            <dd className="rounded-full bg-[var(--mint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--green)]">
              Disetujui dosen
            </dd>
          </div>
        </dl>
      </div>

      <details className="group mt-5 rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] px-4 py-2.5">
        <summary className="flex min-h-[40px] list-none cursor-pointer items-center justify-between gap-4 text-[13px] font-semibold text-[var(--ink)]">
          Lihat jejak audit
          <ChevronDown className="h-4 w-4 text-[var(--soft)] transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <ol className="mt-2.5 space-y-2 border-t border-[var(--line)] pt-3 pb-1 text-[13px]">
          <li className="flex justify-between gap-4">
            <span className="text-[var(--soft)]">Sertifikat diunggah</span>
            <span className="font-mono text-[12px] text-[var(--ink)]">12 Okt, 09.14</span>
          </li>
          <li className="flex justify-between gap-4">
            <span className="text-[var(--soft)]">Rekomendasi dibuat sistem</span>
            <span className="font-mono text-[12px] text-[var(--ink)]">12 Okt, 09.15</span>
          </li>
          <li className="flex justify-between gap-4">
            <span className="text-[var(--soft)]">Disetujui dosen</span>
            <span className="font-mono text-[12px] text-[var(--ink)]">12 Okt, 10.02</span>
          </li>
        </ol>
      </details>
    </div>
  );
}

function RoleList({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-2.5 text-[14px] text-[var(--ink)]">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--mint)] text-[var(--green)]">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function FaqItem({ question, children }: { question: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] px-5 py-3.5 transition-colors open:bg-[var(--surface)] open:border-[var(--edge)]">
      <summary className="flex min-h-[42px] list-none cursor-pointer items-center justify-between gap-4 text-[15px] font-semibold text-[var(--ink)]">
        {question}
        <ChevronDown className="h-4 w-4 shrink-0 text-[var(--soft)] transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--soft)]">{children}</p>
    </details>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col bg-[var(--bg)] text-[var(--ink)]">
      {/* Segmented Capsule Topbar */}
      <header className="bento-topbar">
        <div className="container-page flex items-center justify-between gap-3 py-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <BrandMark size="sm" />
            <span className="flex flex-col">
              <span className="font-display text-lg font-extrabold tracking-tight leading-none text-[var(--ink)]">
                CertiAI
              </span>
              <span className="mt-0.5 hidden font-mono text-[10px] uppercase tracking-wider text-[var(--soft)] sm:block">
                UIN Sumatera Utara
              </span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden md:inline-flex bento-nav-pill">
            <Link href="#fitur" className="bento-nav-item">
              Fitur
            </Link>
            <Link href="#alur" className="bento-nav-item">
              Cara Kerja
            </Link>
            <Link href="#aturan" className="bento-nav-item">
              Aturan SKPI
            </Link>
            <Link href="#faq" className="bento-nav-item">
              FAQ
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggleButton />
            <Link
              href="/login"
              className="btn-secondary !min-h-[36px] px-4 text-[13px]"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="btn-primary !min-h-[36px] px-4 text-[13px]"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 py-6 sm:py-8">
        <div className="container-page space-y-5">
          <HeroBentoBanner />

          {/* BENTO FEATURE SHOWCASE (3 SIGNATURE SURFACES) */}
          <section id="fitur" className="scroll-mt-20 grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Solar Yellow: AI Extraction */}
            <ScrollReveal delay={0} className="md:col-span-4 bento-yellow p-6 flex flex-col justify-between gap-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="bento-eyebrow">Ekstraksi AI</span>
                  <h2 className="mt-3 font-display text-[22px] font-bold leading-tight">
                    Baca kategori &amp; durasi otomatis
                  </h2>
                </div>
                <BentoDonut
                  percent={92}
                  size={66}
                  strokeWidth={7}
                  accentColor="#0E0F12"
                  trackColor="#0E0F12"
                  label="AI"
                />
              </div>
              <p className="text-[14px] leading-relaxed opacity-85">
                Sistem mengekstrak nama kegiatan, kategori, dan jam pelatihan dari PDF atau gambar
                lalu menyertakan alasan rekomendasinya.
              </p>
            </ScrollReveal>

            {/* Soft Sage: UINSU SKPI Rules */}
            <ScrollReveal delay={90} className="md:col-span-4 bento-sage border-[1.25px] !border-[var(--edge)] p-6 flex flex-col justify-between gap-5">
              <div>
                <span className="bento-eyebrow">Pedoman UINSU</span>
                <h2 className="mt-3 font-display text-[22px] font-bold leading-tight text-[var(--ink)]">
                  Bobot terukur sesuai aturan SKPI
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--soft)]">
                  Skala bobot memetakan kegiatan lokal, regional, nasional, hingga internasional.
                </p>
              </div>
              <BentoBarChart
                items={[
                  { label: 'Lokal', value: 35 },
                  { label: 'Regional', value: 55 },
                  { label: 'Nasional', value: 80, highlight: true },
                  { label: 'Internasional', value: 100 },
                ]}
                height={52}
                variant="pill"
              />
            </ScrollReveal>

            {/* Soft Lilac: Lecturer Approval */}
            <ScrollReveal delay={180} className="md:col-span-4 bento-lilac p-6 flex flex-col justify-between gap-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="bento-eyebrow">Persetujuan Dosen</span>
                  <h2 className="mt-3 font-display text-[22px] font-bold leading-tight text-[var(--ink)]">
                    Manusia tetap memegang keputusan
                  </h2>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)]">
                  <UserCheck className="h-4 w-4" />
                </span>
              </div>
              <p className="text-[14px] leading-relaxed text-[var(--soft)]">
                Rekomendasi sistem hanya titik awal. Dosen pembimbing dapat memeriksa berkas asli,
                menyesuaikan bobot, dan menyetujui atau menolak dengan catatan.
              </p>
            </ScrollReveal>
          </section>

          {/* WORKFLOW & UPLOAD SHEET */}
          <section id="alur" className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <ScrollReveal delay={0} className="lg:col-span-7 bento-card p-6 sm:p-8 space-y-7">
              <div>
                <span className="bento-eyebrow text-[var(--ink)]">Alur Kerja</span>
                <h2 className="mt-3 font-display text-[clamp(24px,2.8vw,32px)] font-bold leading-tight text-[var(--ink)]">
                  Tiga langkah, satu keputusan
                </h2>
                <p className="mt-2 text-[15px] text-[var(--soft)]">
                  Mahasiswa mengunggah dan memantau. Dosen meninjau dan memutuskan pada satu lembar
                  yang sama.
                </p>
              </div>

              <ol className="space-y-4">
                {[
                  {
                    num: '01',
                    title: 'Unggah sertifikat',
                    body: 'Tarik dan lepas berkas PDF, JPG, atau PNG. Ukuran maksimal 10 MB per sertifikat.',
                  },
                  {
                    num: '02',
                    title: 'Sistem membaca dan merekomendasikan',
                    body: 'Sistem mengenali kategori dan durasi, lalu mengusulkan bobot beserta alasannya.',
                  },
                  {
                    num: '03',
                    title: 'Dosen meninjau dan menyetujui',
                    body: 'Dosen memeriksa rekomendasi, menyesuaikan bila perlu, lalu memberi keputusan akhir.',
                  },
                ].map((step) => (
                  <li
                    key={step.num}
                    className="flex items-start gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] p-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bento-dark)] font-mono text-[12px] font-bold text-[var(--bento-dark-ink)]">
                      {step.num}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-[17px] font-bold text-[var(--ink)]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[14px] leading-relaxed text-[var(--soft)]">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Two roles summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--line)]">
                <div>
                  <h3 className="font-display text-[16px] font-bold text-[var(--ink)]">
                    Untuk Mahasiswa
                  </h3>
                  <RoleList
                    items={[
                      'Unggah dari HP atau laptop',
                      'Pantau status tinjauan langsung',
                      'Riwayat SKPI tersimpan rapi',
                    ]}
                  />
                </div>
                <div>
                  <h3 className="font-display text-[16px] font-bold text-[var(--ink)]">
                    Untuk Dosen
                  </h3>
                  <RoleList
                    items={[
                      'Ringkasan ekstraksi siap ditinjau',
                      'Bobot dapat disesuaikan manual',
                      'Keputusan tercatat di jejak audit',
                    ]}
                  />
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={110} className="lg:col-span-5">
              <UploadSheet />
            </ScrollReveal>
          </section>

          {/* RULES LEDGER & RESULT SHEET */}
          <section id="aturan" className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <ScrollReveal delay={0} className="lg:col-span-6 bento-card p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="bento-eyebrow text-[var(--ink)]">Prinsip &amp; Aturan</span>
                <h2 className="mt-3 font-display text-[clamp(24px,2.6vw,30px)] font-bold leading-tight text-[var(--ink)]">
                  Yang kami jaga
                </h2>
                <p className="mt-2 text-[15px] text-[var(--soft)]">
                  Empat hal yang membuat rekomendasi sistem layak ditinjau, bukan langsung
                  dipercaya.
                </p>

                <table className="ledger mt-6 w-full border-collapse text-left">
                  <caption className="sr-only">Prinsip dan cara kerja CertiAI</caption>
                  <thead>
                    <tr className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                      <th scope="col" className="py-2.5 pr-4 font-semibold">
                        Prinsip
                      </th>
                      <th scope="col" className="py-2.5 font-semibold">
                        Cara kerjanya
                      </th>
                    </tr>
                  </thead>
                  <tbody className="align-top text-[14px]">
                    {[
                      [
                        'Cepat',
                        'Rekomendasi kategori, durasi, dan bobot muncul dalam satu tampilan.',
                      ],
                      [
                        'Aman',
                        'Berkas disimpan privat dan hanya dibuka oleh mahasiswa serta dosen terkait.',
                      ],
                      [
                        'Manusia memutuskan',
                        'Sistem hanya mengusulkan; dosen dapat mengubah bobot sebelum menyetujui.',
                      ],
                      [
                        'Tercatat rapi',
                        'Setiap unggahan, rekomendasi, dan keputusan masuk ke jejak audit.',
                      ],
                    ].map(([title, body]) => (
                      <tr key={title}>
                        <th
                          scope="row"
                          className="w-[140px] py-3.5 pr-4 font-display text-[15px] font-bold text-[var(--ink)]"
                        >
                          {title}
                        </th>
                        <td className="py-3.5 text-[var(--soft)]">{body}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={110} className="lg:col-span-6">
              <ResultSheet />
            </ScrollReveal>
          </section>

          {/* FAQ & FINAL CTA */}
          <section id="faq" className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <ScrollReveal delay={0} className="lg:col-span-7 bento-card p-6 sm:p-8">
              <span className="bento-eyebrow text-[var(--ink)]">FAQ</span>
              <h2 className="mt-3 font-display text-[clamp(24px,2.6vw,30px)] font-bold leading-tight text-[var(--ink)]">
                Pertanyaan umum
              </h2>
              <p className="mt-2 text-[15px] text-[var(--soft)]">
                Hal yang paling sering ditanyakan mahasiswa dan dosen UINSU.
              </p>

              <div className="mt-6 space-y-3">
                <FaqItem question="Format file apa saja yang didukung?">
                  Sertifikat dapat diunggah dalam format PDF, JPG, atau PNG dengan ukuran maksimal
                  10 MB per berkas.
                </FaqItem>
                <FaqItem question="Apakah bobot dari sistem langsung final?">
                  Tidak. Sistem hanya memberikan rekomendasi. Keputusan akhir selalu diambil oleh
                  dosen yang meninjau, termasuk menyesuaikan bobot bila diperlukan.
                </FaqItem>
                <FaqItem question="Di mana data saya disimpan?">
                  Berkas dan hasil disimpan di penyimpanan privat dengan akses terbatas hanya untuk
                  mahasiswa dan dosen yang berkepentingan.
                </FaqItem>
                <FaqItem question="Apakah CertiAI berbayar?">
                  Gratis untuk mahasiswa dan dosen di lingkungan UIN Sumatera Utara.
                </FaqItem>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={110} className="lg:col-span-5 bento-sage border-[1.25px] !border-[var(--edge)] p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div>
                <span className="bento-eyebrow text-[var(--ink)]">Mulai Sekarang</span>
                <h2 className="mt-4 font-display text-[clamp(26px,3vw,34px)] font-extrabold leading-tight text-[var(--ink)]">
                  Mulai dari sertifikat pertama
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--soft)]">
                  Daftar menggunakan email institusi UINSU, unggah sertifikat kegiatan Anda, dan
                  pantau hasil tinjauan dosen pembimbing.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Link href="/register" className="btn-primary w-full min-h-[46px]">
                  Daftar Gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/login" className="btn-secondary w-full min-h-[46px]">
                  Masuk ke Akun
                </Link>
              </div>
            </ScrollReveal>
          </section>
        </div>
      </main>

      {/* Minimal Hairline Bento Footer */}
      <footer className="mt-8 border-t border-[var(--line)] bg-[var(--shell)] py-8">
        <div className="container-page flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <div className="flex flex-col">
              <span className="font-display text-base font-extrabold leading-none text-[var(--ink)]">
                CertiAI
              </span>
              <span className="mt-0.5 font-mono text-[11px] text-[var(--soft)]">
                UIN Sumatera Utara
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-1 md:items-end">
            <p className="text-[13px] font-semibold text-[var(--ink)]">
              Sistem merekomendasikan. Manusia memutuskan.
            </p>
            <p className="text-[12px] text-[var(--soft)]">
              © 2026 CertiAI · Universitas Islam Negeri Sumatera Utara
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
