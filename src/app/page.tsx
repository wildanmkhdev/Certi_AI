'use client';

import React from 'react';
import Link from 'next/link';
import { BrandMark } from '@/components/ui';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  FileCheck,
  FileText,
  ShieldCheck,
  Upload,
} from 'lucide-react';

/* ----------------------------------------------------------------
   Lembar verifikasi: the page is the certificate dossier
----------------------------------------------------------------- */
function ReviewSheet() {
  return (
    <div
      data-ui
      className="relative mx-auto w-full max-w-[430px] select-none"
      aria-label="Contoh lembar verifikasi sertifikat"
    >
      <div className="hero-sheet relative -rotate-[2deg] rounded-[20px] bg-white p-6 sm:p-7">
        <div className="flex items-start justify-between gap-5">
          <div>
            <p className="text-[14px] font-semibold text-green-700">Lembar verifikasi</p>
            <h2 className="mt-1 font-display text-[22px] leading-tight text-green-950">
              Sertifikat Pelatihan Jurnalistik
            </h2>
            <p className="mt-2 text-[14px] text-ink-soft">
              PDF · 2,4 MB · diunggah 12 Okt 2026
            </p>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
            <FileCheck className="h-5 w-5" />
          </span>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-4 bg-green-100/60 px-4 py-3">
          <div>
            <dt className="text-[12px] text-ink-soft">Kategori</dt>
            <dd className="mt-0.5 text-[14px] font-semibold text-ink">Workshop</dd>
          </div>
          <div>
            <dt className="text-[12px] text-ink-soft">Durasi</dt>
            <dd className="mt-0.5 text-[14px] font-semibold text-ink">8 jam</dd>
          </div>
          <div>
            <dt className="text-[12px] text-ink-soft">Bobot</dt>
            <dd className="mt-0.5 text-[14px] font-semibold text-green-700">1</dd>
          </div>
        </dl>

        <div className="stamp-press mt-6 inline-flex items-center gap-2 rounded-[8px] border-2 border-dashed border-gold px-3 py-1.5">
          <CheckCircle2 className="h-4 w-4 text-green-700" />
          <span className="text-[14px] font-semibold text-green-800">
            Sertifikat Terverifikasi
          </span>
        </div>

        <div className="mt-7 flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-base text-green-950">Dr. Nurhaliza, M.Pd.</p>
            <p className="text-[12px] text-ink-soft">Dosen pembimbing</p>
          </div>
        </div>
      </div>

      <div className="result-float relative mt-3 ml-auto mr-0 w-[250px] rotate-[3deg] rounded-[14px] bg-white p-4 lg:absolute lg:-bottom-12 lg:-right-8 xl:-right-16 lg:mt-0">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-green-700">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
          <p className="text-[14px] font-semibold text-green-800">Rekomendasi bobot</p>
        </div>
        <div className="mt-3 space-y-1.5 text-[14px]">
          <div className="flex justify-between">
            <span className="text-ink-soft">Kategori</span>
            <span className="font-semibold text-ink">Workshop</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-soft">Durasi</span>
            <span className="font-semibold text-ink">8 jam</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-soft">Bobot</span>
            <span className="font-semibold text-green-700">1</span>
          </div>
        </div>
        <p className="mt-3 text-[12px] font-semibold text-green-800">
          Disetujui oleh dosen
        </p>
      </div>
    </div>
  );
}

function UploadSheet() {
  return (
    <div data-ui className="w-full min-w-0 overflow-hidden rounded-[14px] bg-white p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p className="text-[14px] font-semibold text-green-950">Unggah sertifikat</p>
        <span className="text-[12px] text-ink-soft">PDF, JPG, PNG · maks 10 MB</span>
      </div>
      <div className="mt-4 flex min-w-0 items-center gap-3 rounded-[10px] bg-green-100 px-3 py-4 sm:gap-4 sm:px-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-green-700">
          <Upload className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold text-ink">
            Sertifikat-Pelatihan-Jurnalistik.pdf
          </p>
          <p className="text-[12px] text-ink-soft">2,4 MB · selesai diunggah</p>
        </div>
        <span className="text-[12px] font-semibold text-green-700">Siap</span>
      </div>
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-ink-soft">Membaca kategori dan durasi</span>
          <span className="font-semibold text-green-800">Selesai</span>
        </div>
        <div className="h-1.5 rounded-full bg-green-100">
          <div className="h-full w-full rounded-full bg-green-700" />
        </div>
      </div>
      <div className="mt-4 grid min-w-0 grid-cols-3 gap-2 sm:gap-3">
        {[
          ['Kategori', 'Workshop'],
          ['Durasi', '8 jam'],
          ['Bobot', '1'],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0 rounded-[8px] bg-bg-soft px-2 py-2 sm:px-3">
            <p className="text-[14px] text-ink-soft">{label}</p>
            <p className="text-[14px] font-semibold text-green-950">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResultSheet() {
  return (
    <div data-ui className="rounded-[20px] bg-white p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[14px] font-semibold text-green-700">Rekomendasi bobot &amp; hasil</p>
          <h3 className="mt-1 font-display text-[22px] leading-tight text-green-950">
            Sertifikat-Pelatihan-Jurnalistik.pdf
          </h3>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
          <FileText className="h-5 w-5" />
        </span>
      </div>

      <dl className="mt-5 space-y-2.5 text-[14px]">
        <div className="flex items-baseline justify-between gap-6">
          <dt className="text-ink-soft">Kategori</dt>
          <dd className="font-semibold text-ink">Workshop</dd>
        </div>
        <div className="flex items-baseline justify-between gap-6">
          <dt className="text-ink-soft">Durasi</dt>
          <dd className="font-semibold text-ink">8 jam</dd>
        </div>
        <div className="flex items-baseline justify-between gap-6">
          <dt className="text-ink-soft">Rekomendasi bobot</dt>
          <dd className="text-lg font-semibold text-green-700">1</dd>
        </div>
        <div className="flex items-baseline justify-between gap-6">
          <dt className="text-ink-soft">Keputusan</dt>
          <dd className="font-semibold text-green-800">Disetujui dosen</dd>
        </div>
      </dl>

      <details className="group mt-6 rounded-[10px] bg-bg-soft px-4 py-3">
        <summary className="flex min-h-[44px] list-none items-center justify-between gap-4 text-[14px] font-semibold text-green-950">
          Lihat jejak audit
          <ChevronDown className="h-4 w-4 text-green-700 transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <ol className="mt-3 space-y-2 pb-1 text-[14px]">
          <li className="flex justify-between gap-4">
            <span className="text-ink-soft">Sertifikat diunggah</span>
            <span className="text-ink">12 Okt, 09.14</span>
          </li>
          <li className="flex justify-between gap-4">
            <span className="text-ink-soft">Rekomendasi dibuat sistem</span>
            <span className="text-ink">12 Okt, 09.15</span>
          </li>
          <li className="flex justify-between gap-4">
            <span className="text-ink-soft">Disetujui dosen</span>
            <span className="text-ink">12 Okt, 10.02</span>
          </li>
        </ol>
      </details>
    </div>
  );
}

function AuditSheet() {
  return (
    <div data-ui className="rounded-[20px] bg-green-950 p-6 text-white sm:p-7">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-green-100" />
        <p className="text-[14px] font-semibold text-green-100">Jejak audit</p>
      </div>
      <p className="mt-2 font-display text-[20px] leading-tight text-white">
        Setiap tinjauan tercatat
      </p>
      <ol className="mt-5 space-y-4">
        {[
          ['12 Okt, 09.14', 'Sertifikat diunggah mahasiswa'],
          ['12 Okt, 09.15', 'Sistem merekomendasikan bobot 1'],
          ['12 Okt, 10.02', 'Dosen menyetujui tanpa perubahan'],
          ['12 Okt, 10.02', 'Keputusan tersimpan pada arsip'],
        ].map(([time, event]) => (
          <li key={event} className="flex gap-3 text-[14px]">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-100" />
            <div>
              <p className="text-white">{event}</p>
              <p className="text-green-100/70">{time}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function RoleList({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 space-y-3 text-[16px]">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <Check className="mt-1 h-4 w-4 shrink-0 text-green-700" strokeWidth={3} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function FaqItem({ question, children }: { question: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-[14px] bg-white px-5 py-4">
      <summary className="flex min-h-[44px] list-none cursor-pointer items-center justify-between gap-4 text-[16px] font-semibold text-green-950">
        {question}
        <ChevronDown className="h-5 w-5 shrink-0 text-green-700 transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{children}</p>
    </details>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white text-ink">
      <header className="sticky top-0 z-50 bg-white">
        <div className="container-page flex items-center justify-between py-3.5">
          <Link href="/" className="flex items-center gap-3">
            <BrandMark size="sm" className="sm:h-10 sm:w-10" />
            <span className="flex flex-col">
              <span className="font-display text-xl leading-none text-green-950 sm:text-[26px]">
                CertiAI
              </span>
              <span className="mt-0.5 hidden text-[14px] font-medium text-ink-soft sm:block">
                UIN Sumatera Utara
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="btn-ghost px-3 text-[14px] sm:px-5 sm:text-base">
              Masuk
            </Link>
            <Link href="/register" className="btn-primary px-4 text-[14px] sm:px-6 sm:text-base">
              Daftar Gratis
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO */}
        <section className="border-0 bg-bg-soft">
          <div className="container-page grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <div className="order-1 text-center lg:text-left">
              <h1 className="hero-rise mx-auto max-w-[620px] text-[clamp(32px,4.2vw,52px)] leading-[1.08] text-green-950 lg:mx-0">
                Sistem mengusulkan, dosen memutuskan.
              </h1>

              <p className="hero-rise mx-auto mt-6 max-w-[540px] text-[16px] leading-relaxed text-ink-soft sm:text-[16px] lg:mx-0">
                Unggah sertifikat kegiatan. Sistem membaca kategori, durasi, dan bobotnya,
                lalu dosen meninjau dan memberi keputusan akhir.
              </p>

              <div className="hero-rise mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <Link href="/register" className="btn-primary px-8">
                  Daftar Sekarang — Gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="#cara-kerja" className="btn-ghost px-8">
                  Lihat Cara Kerja
                </Link>
              </div>

              <p className="hero-rise mt-7 text-[14px] text-ink-soft">
                3 langkah <span aria-hidden="true">·</span> PDF, JPG, PNG maks 10 MB{' '}
                <span aria-hidden="true">·</span> Keputusan akhir oleh dosen
              </p>
            </div>

            <div className="order-2 pb-10 pt-2 lg:pb-0 lg:pt-0">
              <ReviewSheet />
            </div>
          </div>
        </section>

        {/* UNTUK SIAPA */}
        <section className="bg-white py-20 sm:py-24">
          <div className="container-page">
            <div className="reveal grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-16">
              <h2 className="text-[clamp(26px,3vw,34px)] leading-tight">
                Satu alur, dua peran
              </h2>
              <p className="max-w-[52ch] text-[16px] text-ink-soft lg:justify-self-end">
                Mahasiswa mengunggah dan memantau. Dosen meninjau dan memutuskan. Semua
                langkah tercatat pada satu lembar yang sama.
              </p>
            </div>

            <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-16">
              <div className="reveal">
                <h3 className="font-display text-[26px] leading-tight text-green-950">
                  Mahasiswa mengunggah dan memantau
                </h3>
                <p className="mt-3 max-w-[46ch] text-[16px] text-ink-soft">
                  Kirim sertifikat dari ponsel atau laptop. Status rekomendasi dan
                  keputusan dosen terlihat pada halaman yang sama.
                </p>
                <RoleList
                  items={[
                    'Unggah dari HP atau laptop',
                    'Lihat status tanpa menunggu lama',
                    'Riwayat tersimpan rapi',
                  ]}
                />
              </div>

              <div className="reveal">
                <h3 className="font-display text-[26px] leading-tight text-green-950">
                  Dosen meninjau dan memutuskan
                </h3>
                <p className="mt-3 max-w-[46ch] text-[16px] text-ink-soft">
                  Rekomendasi sistem menjadi titik awal, bukan keputusan. Dosen tetap
                  dapat menyesuaikan bobot sebelum menyetujui.
                </p>
                <RoleList
                  items={[
                    'Ringkasan siap ditinjau',
                    'Bobot bisa disesuaikan',
                    'Tercatat sebagai jejak audit',
                  ]}
                />
              </div>
            </div>
          </div>
        </section>

        {/* CARA KERJA */}
        <section id="cara-kerja" className="scroll-mt-20 bg-bg-soft py-20 sm:py-24">
          <div className="container-page">
            <div className="min-w-0 overflow-hidden rounded-[24px] bg-green-950 px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-14">
              <div className="reveal max-w-[560px]">
                <h2 className="text-[clamp(26px,3vw,34px)] leading-tight text-white">
                  Tiga langkah, satu keputusan
                </h2>
                <p className="mt-3 text-[16px] text-green-100/80">
                  Sistem mengolah dan merekomendasikan. Dosen yang menentukan hasil
                  akhir.
                </p>
              </div>

              <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-start lg:gap-14">
                <ol className="min-w-0 space-y-8">
                  {[
                    {
                      label: 'Langkah satu',
                      title: 'Unggah sertifikat',
                      body: 'Tarik dan lepas berkas PDF, JPG, atau PNG. Ukuran maksimal 10 MB per sertifikat.',
                    },
                    {
                      label: 'Langkah dua',
                      title: 'Sistem membaca dan merekomendasikan',
                      body: 'Sistem mengenali kategori dan durasi, lalu mengusulkan bobot beserta alasannya.',
                    },
                    {
                      label: 'Langkah tiga',
                      title: 'Dosen meninjau dan menyetujui',
                      body: 'Dosen memeriksa rekomendasi, menyesuaikan bila perlu, lalu memberi keputusan akhir.',
                    },
                  ].map((step) => (
                    <li key={step.label} className="reveal grid min-w-0 gap-2 sm:grid-cols-[130px_1fr] sm:gap-6">
                      <p className="text-[14px] font-semibold text-green-100/70">{step.label}</p>
                      <div className="min-w-0">
                        <h3 className="font-display text-[20px] leading-tight text-white">
                          {step.title}
                        </h3>
                        <p className="mt-2 max-w-[52ch] break-words text-[16px] leading-relaxed text-green-100/80">
                          {step.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="reveal min-w-0">
                  <UploadSheet />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* KENAPA */}
        <section className="bg-white py-20 sm:py-24">
          <div className="container-page">
            <div className="reveal max-w-[640px]">
              <h2 className="text-[clamp(26px,3vw,34px)] leading-tight">Yang kami jaga</h2>
              <p className="mt-3 text-[16px] text-ink-soft">
                Empat hal yang membuat rekomendasi sistem layak ditinjau, bukan langsung
                dipercaya.
              </p>
            </div>

            <table className="ledger reveal mt-10 w-full border-collapse text-left">
              <caption className="sr-only">Prinsip dan cara kerja CertiAI</caption>
              <thead>
                <tr className="text-[14px] text-ink-soft">
                  <th scope="col" className="py-3 pr-6 font-medium">
                    Prinsip
                  </th>
                  <th scope="col" className="py-3 font-medium">
                    Cara kerjanya
                  </th>
                </tr>
              </thead>
              <tbody className="align-top text-[16px]">
                {[
                  ['Cepat', 'Rekomendasi kategori, durasi, dan bobot muncul dalam satu tampilan.'],
                  ['Aman', 'Berkas disimpan privat dan hanya dibuka oleh mahasiswa serta dosen terkait.'],
                  ['Manusia yang memutuskan', 'Sistem hanya mengusulkan; dosen dapat mengubah bobot sebelum menyetujui.'],
                  ['Tercatat rapi', 'Setiap unggahan, rekomendasi, dan keputusan masuk ke jejak audit.'],
                ].map(([title, body]) => (
                  <tr key={title}>
                    <th scope="row" className="w-[112px] py-4 pr-3 font-display text-[16px] font-semibold text-green-950 sm:w-[220px] sm:py-5 sm:pr-6 sm:text-[20px]">
                      {title}
                    </th>
                    <td className="py-4 text-[14px] text-ink-soft sm:py-5 sm:text-[16px]">{body}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* CONTOH HASIL */}
        <section className="bg-bg-soft py-20 sm:py-24">
          <div className="container-page grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div className="reveal">
              <h2 className="text-[clamp(26px,3vw,34px)] leading-tight">
                Hasil yang bisa ditinjau
              </h2>
              <p className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-ink-soft">
                Setelah sertifikat diunggah, sistem menyusun kategori, durasi, dan bobot
                dalam satu lembar. Dosen dapat membuka jejak audit sebelum memutuskan.
              </p>
              <p className="mt-5 text-[14px] text-ink-soft">
                Contoh tampilan dengan data sertifikat kegiatan.
              </p>
            </div>
            <div className="reveal">
              <ResultSheet />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-white py-20 sm:py-24">
          <div className="container-page grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <div className="reveal">
                <h2 className="text-[clamp(26px,3vw,34px)] leading-tight">Pertanyaan umum</h2>
                <p className="mt-3 text-[16px] text-ink-soft">
                  Hal yang paling sering ditanyakan mahasiswa dan dosen.
                </p>
              </div>

              <div className="mt-8 space-y-3">
                <div className="reveal">
                  <FaqItem question="Format file apa saja yang didukung?">
                    Sertifikat dapat diunggah dalam format PDF, JPG, atau PNG dengan ukuran
                    maksimal 10 MB per berkas.
                  </FaqItem>
                </div>
                <div className="reveal">
                  <FaqItem question="Apakah bobot dari sistem langsung final?">
                    Tidak. Sistem hanya memberikan rekomendasi. Keputusan akhir selalu
                    diambil oleh dosen yang meninjau, termasuk menyesuaikan bobot bila
                    diperlukan.
                  </FaqItem>
                </div>
                <div className="reveal">
                  <FaqItem question="Di mana data saya disimpan?">
                    Berkas dan hasil disimpan di penyimpanan privat dengan akses terbatas
                    hanya untuk mahasiswa dan dosen yang berkepentingan.
                  </FaqItem>
                </div>
                <div className="reveal">
                  <FaqItem question="Apakah CertiAI berbayar?">
                    Gratis untuk mahasiswa dan dosen di lingkungan UIN Sumatera Utara.
                  </FaqItem>
                </div>
              </div>
            </div>

            <div className="reveal lg:pt-16">
              <AuditSheet />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-bg-soft py-20 sm:py-24">
          <div className="container-page">
            <div className="rounded-[24px] bg-green-950 px-6 py-14 text-center text-white sm:px-10 sm:py-16">
              <h2 className="reveal mx-auto max-w-[520px] text-[clamp(26px,3vw,34px)] leading-tight text-white">
                Mulai dari sertifikat pertama
              </h2>
              <p className="reveal mx-auto mt-4 max-w-[480px] text-[16px] text-green-100/80">
                Daftar, unggah, lalu biarkan dosen meninjau rekomendasinya. Keputusan
                tetap di tangan dosen.
              </p>
              <div className="reveal mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/register" className="btn-white px-8">
                  Daftar Sekarang — Gratis
                </Link>
                <Link href="/login" className="btn-outline-white px-8">
                  Masuk
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-10">
        <div className="container-page flex flex-col items-center justify-between gap-5 md:flex-row">
          <div className="flex items-center gap-3">
            <BrandMark size="sm" />
            <div className="flex flex-col">
              <span className="font-display text-xl leading-none text-green-950">CertiAI</span>
              <span className="mt-0.5 text-[14px] text-ink-soft">UIN Sumatera Utara</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 md:items-end">
            <p className="text-[14px] font-semibold text-green-800">
              Sistem merekomendasikan. Manusia memutuskan.
            </p>
            <p className="text-[14px] text-ink-soft">
              © 2026 CertiAI — Universitas Islam Negeri Sumatera Utara
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
