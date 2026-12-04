'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  FileText,
  Clock,
  CheckCircle,
  Loader2,
  Calendar,
  Layers,
  ExternalLink,
  ClipboardList,
  Edit3,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Award,
  Search,
  User,
  Users,
} from 'lucide-react';
import { Certificate, Profile, CertificateAIAnalysis } from '@/types/database';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import {
  Button,
  Input,
  Modal,
  Badge,
  Alert,
  Skeleton,
  BentoDonut,
  BentoPulseBadge,
  BentoArrowButton,
} from '@/components/ui';

interface CertificateWithStudent extends Certificate {
  student: {
    full_name: string;
    student_number: string;
    email: string;
  };
}

export default function LecturerDashboard() {
  const router = useRouter();
  const supabase = useRef(createClient()).current;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [pendingCerts, setPendingCerts] = useState<CertificateWithStudent[]>([]);
  const [historyCerts, setHistoryCerts] = useState<CertificateWithStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [search, setSearch] = useState('');

  // Review Modal states
  const [selectedCert, setSelectedCert] = useState<CertificateWithStudent | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<CertificateAIAnalysis | null>(null);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [loadingModal, setLoadingModal] = useState(false);

  // Review Form states
  const [finalWeight, setFinalWeight] = useState<number>(0);
  const [reviewNote, setReviewNote] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const fetchQueues = useCallback(async () => {
    try {
      const { data: pending } = await supabase
        .from('certificates')
        .select('*, student:profiles!student_id(full_name, student_number, email)')
        .eq('status', 'waiting_review')
        .order('created_at', { ascending: true });

      const { data: history } = await supabase
        .from('certificates')
        .select('*, student:profiles!student_id(full_name, student_number, email)')
        .in('status', ['approved', 'rejected'])
        .order('updated_at', { ascending: false });

      if (pending) setPendingCerts(pending as CertificateWithStudent[]);
      if (history) setHistoryCerts(history as CertificateWithStudent[]);
    } catch (err) {
      console.error('Error fetching certificate queues:', err);
    }
  }, [supabase]);

  const fetchUserData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      setProfile(prof);
      await fetchQueues();
    } catch (err) {
      console.error('Error fetching lecturer data:', err);
    } finally {
      setLoading(false);
    }
  }, [supabase, router, fetchQueues]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const openReviewModal = async (cert: CertificateWithStudent) => {
    setSelectedCert(cert);
    setAiAnalysis(null);
    setSignedUrl(null);
    setReviewNote('');
    setReviewError(null);
    setLoadingModal(true);

    try {
      const { data: analysis } = await supabase
        .from('certificate_ai_analysis')
        .select('*')
        .eq('certificate_id', cert.id)
        .maybeSingle();

      setAiAnalysis(analysis);
      setFinalWeight(analysis?.recommended_weight ?? 0);

      const { data: signed } = await supabase.storage
        .from('certificates')
        .createSignedUrl(cert.file_path, 3600);

      if (signed) {
        setSignedUrl(signed.signedUrl);
      }
    } catch (err) {
      console.error('Error loading review details:', err);
    } finally {
      setLoadingModal(false);
    }
  };

  const submitReview = async (decision: 'approved' | 'rejected') => {
    if (!selectedCert || !profile) return;
    setSubmittingReview(true);
    setReviewError(null);

    try {
      const weight = decision === 'approved' ? Number(finalWeight) : 0;

      if (decision === 'approved' && (Number(finalWeight) < 0 || Number(finalWeight) > 10)) {
        throw new Error('Bobot akhir harus antara 0 sampai 10.');
      }

      const { error: reviewErr } = await supabase
        .from('certificate_reviews')
        .insert({
          certificate_id: selectedCert.id,
          lecturer_id: profile.id,
          final_weight: weight,
          status: decision,
          note: reviewNote,
        });

      if (reviewErr) throw reviewErr;

      const { error: certErr } = await supabase
        .from('certificates')
        .update({
          status: decision,
          final_weight: weight,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedCert.id);

      if (certErr) throw certErr;

      setSelectedCert(null);
      await fetchQueues();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan keputusan review.';
      setReviewError(message);
    } finally {
      setSubmittingReview(false);
    }
  };

  // Filtering
  const listToShow = activeTab === 'pending' ? pendingCerts : historyCerts;
  const filteredList = listToShow.filter(cert => {
    if (search === '') return true;
    const q = search.toLowerCase();
    return (
      cert.student?.full_name?.toLowerCase().includes(q) ||
      cert.student?.student_number?.toLowerCase().includes(q) ||
      cert.title?.toLowerCase().includes(q) ||
      cert.organizer?.toLowerCase().includes(q) ||
      cert.file_name.toLowerCase().includes(q)
    );
  });

  const statsPending = pendingCerts.length;
  const statsApproved = historyCerts.filter(c => c.status === 'approved').length;
  const statsRejected = historyCerts.filter(c => c.status === 'rejected').length;
  const totalReviewed = statsApproved + statsRejected;
  const approvalRate = totalReviewed > 0 ? Math.round((statsApproved / totalReviewed) * 100) : 0;
  const uniqueStudents = new Set(
    [...pendingCerts, ...historyCerts].map(c => c.student_id)
  ).size;

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col">
        <div className="h-16 bg-[var(--surface)] border-b border-[var(--line)] animate-shimmer" />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <Skeleton className="h-44 rounded-[22px] lg:col-span-4" />
            <Skeleton className="h-44 rounded-[22px] lg:col-span-3" />
            <Skeleton className="h-44 rounded-[22px] lg:col-span-3" />
            <Skeleton className="h-44 rounded-[22px] lg:col-span-2" />
          </div>
          <Skeleton className="h-96 rounded-[22px]" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <DashboardHeader profile={profile} title="Antrean Verifikasi" roleLabel="Dosen Verifikator" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Asymmetric Bento KPI Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
          {/* Col 1-4: Jet Black Hero Header */}
          <div className="bento-dark sm:col-span-2 lg:col-span-4 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="bento-eyebrow text-[#00D4FF]">VERIFIKATOR DOSEN</span>
              <h1 className="font-display text-2xl font-extrabold text-[var(--bento-dark-ink)] leading-tight truncate">
                {profile?.full_name || 'Dosen Verifikator'}
              </h1>
              <p className="text-xs font-mono text-[var(--bento-dark-soft)] tabular-nums">
                NIDN {profile?.lecturer_number || '-'} · {totalReviewed} tinjauan selesai
              </p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-xs text-[var(--bento-dark-soft)]">
                Sinkronisasi antrean realtime
              </span>
              <button
                type="button"
                onClick={fetchQueues}
                aria-label="Segarkan antrean"
                className="bento-arrow-btn"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Col 5-7: Solar Yellow Pending Queue */}
          <div className="bento-yellow lg:col-span-3 p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <span className="bento-eyebrow">MENUNGGU TINJAUAN</span>
              <BentoPulseBadge size={38} active={statsPending > 0} />
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="font-display text-4xl sm:text-[42px] font-extrabold leading-none tabular-nums">
                  {statsPending}
                </div>
                <p className="text-xs font-semibold opacity-75 mt-1.5">
                  {statsPending > 0 ? 'Perlu keputusan Anda' : 'Semua antrean bersih'}
                </p>
              </div>
              {statsPending > 0 && (
                <BentoArrowButton
                  onClick={() => setActiveTab('pending')}
                  ariaLabel="Lihat antrean tinjauan"
                />
              )}
            </div>
          </div>

          {/* Col 8-10: Soft Sage Approved Stats with BentoDonut */}
          <div className="bento-sage lg:col-span-3 p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <span className="bento-eyebrow">DISETUJUI</span>
              <BentoDonut
                percent={approvalRate}
                size={60}
                strokeWidth={6}
                accentColor="var(--green)"
                trackColor="var(--ink)"
                label={`${approvalRate}%`}
              />
            </div>
            <div>
              <div className="font-display text-4xl font-extrabold leading-none tabular-nums text-[var(--ink)]">
                {statsApproved}
              </div>
              <p className="text-xs text-[var(--soft)] mt-1.5 tabular-nums">
                {statsRejected} ditolak dari {totalReviewed} tinjauan
              </p>
            </div>
          </div>

          {/* Col 11-12: Soft Lilac Total Students */}
          <div className="bento-lilac sm:col-span-2 lg:col-span-2 p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <span className="bento-eyebrow">MAHASISWA</span>
              <div className="w-8 h-8 rounded-full bg-[var(--surface)]/80 border border-[var(--edge)]/20 flex items-center justify-center shrink-0">
                <Users className="w-3.5 h-3.5 text-[var(--ink)]" />
              </div>
            </div>
            <div>
              <div className="font-display text-4xl font-extrabold leading-none tabular-nums text-[var(--ink)]">
                {uniqueStudents}
              </div>
              <p className="text-xs text-[var(--soft)] mt-1.5">
                Mahasiswa terdata
              </p>
            </div>
          </div>
        </section>

        {/* Worklist Bento Panel */}
        <section className="bento-card p-5 sm:p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-[var(--line)] gap-4">
            {/* Segmented Bento Tabs */}
            <div className="bento-nav-pill self-start max-w-full overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('pending')}
                className={`bento-nav-item ${activeTab === 'pending' ? 'on' : ''}`}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                Antrian Tinjauan ({pendingCerts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`bento-nav-item ${activeTab === 'history' ? 'on' : ''}`}
              >
                <Clock className="w-3.5 h-3.5" />
                Riwayat Tinjauan ({historyCerts.length})
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex-1 lg:w-72">
                <Input
                  placeholder="Cari mahasiswa, NIM, kegiatan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  icon={<Search className="w-4 h-4" />}
                />
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={<RefreshCw className="w-3.5 h-3.5" />}
                onClick={fetchQueues}
              >
                Segarkan
              </Button>
            </div>
          </div>

          {/* Content */}
          {filteredList.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-[18px] bg-[var(--surface-alt)] border border-dashed border-[var(--line)]">
              <div className="w-14 h-14 rounded-full bg-[var(--surface)] border border-[var(--line)] flex items-center justify-center text-[var(--soft)] mx-auto mb-3.5">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h3 className="font-display text-base font-bold text-[var(--ink)]">
                {activeTab === 'pending' ? 'Antrean Verifikasi Bersih' : 'Belum Ada Riwayat Tinjauan'}
              </h3>
              <p className="text-[var(--soft)] text-sm mt-1.5 max-w-sm mx-auto leading-relaxed">
                {activeTab === 'pending'
                  ? 'Tidak ada sertifikat mahasiswa yang menunggu verifikasi saat ini.'
                  : 'Sertifikat yang telah Anda setujui atau tolak akan muncul di tab ini.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredList.map(cert => (
                <article
                  key={cert.id}
                  className="bento-card p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 animate-fade-in"
                >
                  <div className="space-y-3.5">
                    {/* Student Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[var(--bento-dark)] text-[var(--bento-dark-ink)] flex items-center justify-center shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[var(--ink)] text-sm truncate">
                            {cert.student?.full_name}
                          </p>
                          <p className="text-xs font-mono text-[var(--soft)] tabular-nums">
                            NIM {cert.student?.student_number}
                          </p>
                        </div>
                      </div>
                      {activeTab === 'history' ? (
                        <Badge variant={cert.status === 'approved' ? 'success' : 'error'}>
                          {cert.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                        </Badge>
                      ) : (
                        <span className="bento-eyebrow">PERLU TINJAU</span>
                      )}
                    </div>

                    {/* Certificate info */}
                    <div className="space-y-1.5 pt-2 border-t border-[var(--line)]">
                      <h3 className="font-display text-base font-bold text-[var(--ink)] leading-snug line-clamp-2">
                        {cert.title || cert.file_name}
                      </h3>
                      <p className="text-xs text-[var(--soft)] truncate">
                        {cert.organizer || 'Penyelenggara belum teridentifikasi'}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap pt-1">
                        {cert.category && (
                          <span className="bento-eyebrow text-[var(--ink)]">{cert.category}</span>
                        )}
                        {activeTab === 'history' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--surface-alt)] border border-[var(--line)] text-xs font-mono font-bold text-[var(--ink)] tabular-nums">
                            Bobot {cert.final_weight}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--line)]">
                    <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                      {new Date(cert.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <Button
                      variant={activeTab === 'pending' ? 'primary' : 'secondary'}
                      size="sm"
                      icon={<Edit3 className="w-3.5 h-3.5" />}
                      onClick={() => openReviewModal(cert)}
                    >
                      {activeTab === 'pending' ? 'Tinjau' : 'Detail'}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Review Modal */}
      <Modal
        isOpen={!!selectedCert}
        onClose={() => setSelectedCert(null)}
        title={selectedCert?.status === 'waiting_review' ? 'Verifikasi & Evaluasi Sertifikat' : 'Detail Sertifikat Terverifikasi'}
        description={
          selectedCert
            ? `Mahasiswa: ${selectedCert.student?.full_name} (NIM: ${selectedCert.student?.student_number})`
            : undefined
        }
        size="xl"
      >
        {loadingModal ? (
          <div className="py-24 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 text-[var(--bento-cyan)] animate-spin mb-3" />
            <span className="text-[var(--soft)] text-sm font-semibold">Memuat data tinjauan...</span>
          </div>
        ) : (
          selectedCert && (
            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Preview */}
              <div className="flex flex-col space-y-3">
                <span className="bento-eyebrow self-start">BERKAS SERTIFIKAT ASLI</span>
                {signedUrl ? (
                  <div className="border border-[var(--line)] rounded-[18px] bg-[var(--surface-alt)] overflow-hidden flex-1 min-h-[340px] relative flex flex-col items-center justify-center p-5 text-center">
                    {selectedCert.file_type.startsWith('image/') ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={signedUrl}
                        alt="Sertifikat Asli"
                        className="object-contain max-h-[400px] w-full rounded-[12px]"
                      />
                    ) : (
                      <div className="space-y-4">
                        <div className="w-14 h-14 bg-[var(--surface)] border border-[var(--line)] text-[var(--red)] rounded-[16px] flex items-center justify-center mx-auto">
                          <FileText className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="font-bold text-[var(--ink)]">Dokumen Format PDF</p>
                          <p className="text-[var(--soft)] text-xs mt-1">
                            Buka di tab baru untuk membaca berkas PDF secara lengkap.
                          </p>
                        </div>
                        <a
                          href={signedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary px-5 inline-flex"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Buka Dokumen
                        </a>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="border border-[var(--line)] border-dashed rounded-[18px] p-10 text-center text-[var(--soft)] text-sm font-semibold">
                    Gagal memuat berkas.
                  </div>
                )}
              </div>

              {/* Right side */}
              <div className="space-y-4">
                {/* Info */}
                <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[16px] p-4 space-y-3">
                  <span className="bento-eyebrow">INFORMASI KEGIATAN</span>
                  <div className="space-y-2.5 text-sm">
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Berkas</span>
                      <span className="text-[var(--ink)] col-span-2 truncate">{selectedCert.file_name}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Kegiatan</span>
                      <span className="text-[var(--ink)] col-span-2 font-semibold">{selectedCert.title || '-'}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Penyelenggara</span>
                      <span className="text-[var(--ink)] col-span-2">{selectedCert.organizer || '-'}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Kategori</span>
                      <span className="col-span-2">
                        {selectedCert.category ? (
                          <Badge variant="uinsu">{selectedCert.category}</Badge>
                        ) : (
                          <span className="text-[var(--soft)] text-xs">Belum Terdeteksi</span>
                        )}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Tanggal &amp; Jam</span>
                      <span className="text-[var(--ink)] col-span-2 flex items-center gap-3 font-mono text-xs tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[var(--soft)]" />
                          {selectedCert.event_date || '-'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-[var(--soft)]" />
                          {selectedCert.duration_hours ? `${selectedCert.duration_hours} Jam` : '-'}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* AI Extraction */}
                {aiAnalysis && (
                  <div className="bg-[var(--surface-alt)] border border-[var(--line)] rounded-[16px] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="bento-eyebrow">
                        <Award className="w-3 h-3" />
                        REKOMENDASI AI
                      </span>
                      <span className="text-xs font-mono text-[var(--soft)] tabular-nums">
                        Keyakinan {aiAnalysis.confidence != null ? `${(aiAnalysis.confidence * 100).toFixed(0)}%` : '-'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-[var(--surface)] border border-[var(--line)] p-3 rounded-[12px] text-center">
                        <p className="text-[10.5px] font-mono text-[var(--soft)] uppercase">Rekomendasi Bobot</p>
                        <p className="font-display text-2xl font-extrabold text-[var(--ink)] mt-0.5 tabular-nums">
                          {aiAnalysis.recommended_weight}
                        </p>
                      </div>
                      <div className="bg-[var(--surface)] border border-[var(--line)] p-3 rounded-[12px] text-center flex flex-col justify-center">
                        <p className="text-[10.5px] font-mono text-[var(--soft)] uppercase">Model</p>
                        <p className="text-xs font-mono font-bold text-[var(--ink)] mt-1 truncate">
                          {aiAnalysis.model_name}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-mono text-[var(--soft)] uppercase font-semibold block">
                        Dasar Rekomendasi
                      </span>
                      <p className="p-3 bg-[var(--surface)] border border-[var(--line)] rounded-[12px] text-[var(--soft)] leading-relaxed text-xs">
                        {aiAnalysis.reasoning}
                      </p>
                    </div>
                  </div>
                )}

                {/* Review Form */}
                {selectedCert.status === 'waiting_review' ? (
                  <div className="bg-[var(--surface)] border border-[var(--edge)] rounded-[16px] p-4 space-y-4">
                    <span className="bento-eyebrow">FORM EVALUASI DOSEN</span>

                    {reviewError && (
                      <Alert variant="error" onClose={() => setReviewError(null)}>
                        {reviewError}
                      </Alert>
                    )}

                    <div className="space-y-4">
                      {aiAnalysis && (
                        <p className="text-xs font-mono text-[var(--soft)]">
                          Rekomendasi sistem:{' '}
                          <strong className="text-[var(--ink)] font-bold tabular-nums">
                            {aiAnalysis.recommended_weight}
                          </strong>
                        </p>
                      )}

                      <div className="space-y-1.5">
                        <label
                          htmlFor="final-weight"
                          className="text-xs font-mono font-semibold text-[var(--soft)] uppercase tracking-wider block"
                        >
                          Bobot Akhir (0–10)
                        </label>
                        <input
                          id="final-weight"
                          type="number"
                          min="0"
                          max="10"
                          value={finalWeight}
                          onChange={(e) => setFinalWeight(Number(e.target.value))}
                          className={`input !max-w-[140px] font-mono font-bold tabular-nums ${
                            Number(finalWeight) < 0 || Number(finalWeight) > 10 ? 'input-error' : ''
                          }`}
                        />
                        {(Number(finalWeight) < 0 || Number(finalWeight) > 10) && (
                          <p className="text-xs text-[var(--red)]">Bobot harus antara 0–10.</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="review-note"
                          className="text-xs font-mono font-semibold text-[var(--soft)] uppercase tracking-wider block"
                        >
                          Catatan Tinjauan / Umpan Balik
                        </label>
                        <textarea
                          id="review-note"
                          placeholder="Tulis umpan balik verifikasi untuk mahasiswa..."
                          value={reviewNote}
                          onChange={(e) => setReviewNote(e.target.value)}
                          rows={3}
                          className="input resize-none text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <Button
                          variant="danger"
                          loading={submittingReview}
                          icon={<ThumbsDown className="w-4 h-4" />}
                          onClick={() => submitReview('rejected')}
                        >
                          Tolak Sertifikat
                        </Button>
                        <Button
                          variant="success"
                          loading={submittingReview}
                          icon={<ThumbsUp className="w-4 h-4" />}
                          onClick={() => submitReview('approved')}
                        >
                          Setujui Sertifikat
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[16px] p-4 space-y-3">
                    <span className="bento-eyebrow">KEPUTUSAN ANDA</span>
                    <div className="text-sm space-y-2.5">
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Keputusan</span>
                        <span
                          className={`font-bold col-span-2 ${
                            selectedCert.status === 'approved' ? 'text-[var(--green)]' : 'text-[var(--red)]'
                          }`}
                        >
                          {selectedCert.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Bobot Akhir</span>
                        <span className="text-[var(--ink)] font-display font-extrabold text-lg tabular-nums col-span-2">
                          {selectedCert.final_weight}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px] block">
                          Catatan Verifikator
                        </span>
                        <p className="p-3 bg-[var(--surface-alt)] border border-[var(--line)] rounded-[12px] text-[var(--soft)] leading-relaxed text-xs italic">
                          {selectedCert.status === 'approved'
                            ? selectedCert.final_weight !== (aiAnalysis?.recommended_weight ?? -1)
                              ? 'Disetujui dengan penyesuaian bobot.'
                              : 'Disetujui sesuai rekomendasi sistem.'
                            : 'Sertifikat tidak memenuhi kriteria verifikasi.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </Modal>
    </div>
  );
}
