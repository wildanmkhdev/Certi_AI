'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Award,
  Loader2,
  Calendar,
  Layers,
  ExternalLink,
  RefreshCw,
  FileCheck2,
  Search,
  Filter,
} from 'lucide-react';
import { Certificate, Profile, CertificateAIAnalysis } from '@/types/database';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { UploadZone } from '@/components/dashboard/UploadZone';
import { CertificateCard } from '@/components/dashboard/CertificateCard';
import { BatchProgress } from '@/components/dashboard/BatchProgress';
import { AdvisorCard } from '@/components/dashboard/AdvisorCard';
import {
  Button,
  Input,
  Modal,
  Badge,
  Skeleton,
  BentoDonut,
  BentoBarChart,
} from '@/components/ui';

export default function StudentDashboard() {
  const router = useRouter();
  const supabase = useRef(createClient()).current;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedAdvisorIds, setSelectedAdvisorIds] = useState<string[]>([]);

  // Batch progress state
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);

  // Detail Modal states
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<CertificateAIAnalysis | null>(null);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [loadingModal, setLoadingModal] = useState(false);

  const fetchCertificates = useCallback(async (userId?: string) => {
    const resolvedUserId = userId
      ? userId
      : (await supabase.auth.getUser()).data.user?.id;

    if (!resolvedUserId) return;

    const { data } = await supabase
      .from('certificates')
      .select('*')
      .eq('student_id', resolvedUserId)
      .order('created_at', { ascending: false });

    if (data) {
      setCertificates(data);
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
      await fetchCertificates(user.id);
    } catch (err) {
      console.error('Error fetching user data:', err);
    } finally {
      setLoading(false);
    }
  }, [supabase, router, fetchCertificates]);

  useEffect(() => {
    fetchUserData();

    // Subscribe to realtime certificate changes (replaces polling interval)
    let userId: string | undefined;
    supabase.auth.getUser().then(({ data }) => {
      userId = data.user?.id;
      if (!userId) return;

      const channel = supabase
        .channel('student-certificates-realtime')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'certificates',
            filter: `student_id=eq.${userId}`,
          },
          () => fetchCertificates(userId)
        )
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    });
  }, [fetchUserData, fetchCertificates, supabase]);

  const handleBatchUpload = async (files: File[]) => {
    if (selectedAdvisorIds.length === 0) {
      alert('Pilih minimal 1 dosen pembimbing tujuan di panel "Dosen Pembimbing Akademik" sebelum mengupload sertifikat.');
      return;
    }
    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Session tidak ditemukan');

      // 1. Upload all files to Supabase Storage first
      const uploadedCerts: Array<{
        id: string;
        file_name: string;
        file_type: string;
        file_size: number;
        file_path: string;
      }> = [];

      for (const file of files) {
        const certificateId = crypto.randomUUID();
        const filePath = `${user.id}/${certificateId}/${file.name}`;

        const { error: storageError } = await supabase.storage
          .from('certificates')
          .upload(filePath, file);

        if (storageError) throw storageError;

        uploadedCerts.push({
          id: certificateId,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
          file_path: filePath,
        });
      }

      // 2. Create batch + jobs via API (does NOT start AI yet)
      const res = await fetch('/api/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          certificates: uploadedCerts,
          reviewer_ids: selectedAdvisorIds,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Gagal membuat batch pemrosesan');
      }

      const { batchId } = await res.json();

      // 3. Show progress tracker
      setActiveBatchId(batchId);

      // 4. Refresh certificate list
      await fetchCertificates(user.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengunggah sertifikat.';
      throw new Error(message);
    } finally {
      setUploading(false);
    }
  };

  const deleteCertificate = async (id: string, filePath: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus sertifikat ini?')) return;
    try {
      await supabase.storage.from('certificates').remove([filePath]);
      await supabase.from('certificates').delete().eq('id', id);
      setCertificates(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Error deleting certificate:', err);
    }
  };

  const openModal = async (cert: Certificate) => {
    setSelectedCert(cert);
    setAiAnalysis(null);
    setSignedUrl(null);
    setLoadingModal(true);

    try {
      // 1. Fetch fresh certificate data from DB (in case AI updated title/organizer recently)
      const { data: freshCert } = await supabase
        .from('certificates')
        .select('*')
        .eq('id', cert.id)
        .single();

      if (freshCert) {
        setSelectedCert(freshCert);
      }

      // 2. Fetch AI analysis
      const { data: analysis } = await supabase
        .from('certificate_ai_analysis')
        .select('*')
        .eq('certificate_id', cert.id)
        .maybeSingle();

      setAiAnalysis(analysis);

      // 3. Create signed URL for file preview
      const targetPath = freshCert ? freshCert.file_path : cert.file_path;
      const { data: signed } = await supabase.storage
        .from('certificates')
        .createSignedUrl(targetPath, 3600);

      if (signed) {
        setSignedUrl(signed.signedUrl);
      }
    } catch (err) {
      console.error('Error opening certificate details:', err);
    } finally {
      setLoadingModal(false);
    }
  };

  // Filters
  const filteredCerts = certificates.filter(cert => {
    const matchesSearch =
      search === '' ||
      cert.file_name.toLowerCase().includes(search.toLowerCase()) ||
      (cert.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (cert.organizer || '').toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || cert.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statsTotal = certificates.length;
  const statsApproved = certificates.filter(c => c.status === 'approved').length;
  const statsWaiting = certificates.filter(c => c.status === 'waiting_review' || c.status === 'ai_completed').length;
  const statsProcessing = certificates.filter(c => c.status === 'pending' || c.status === 'processing').length;
  const statsRejected = certificates.filter(c => c.status === 'rejected').length;
  const statsWeight = certificates.reduce(
    (acc, c) => acc + (c.status === 'approved' ? Number(c.final_weight || 0) : 0),
    0
  );

  const approvalPercent = statsTotal > 0 ? Math.round((statsApproved / statsTotal) * 100) : 0;
  const maxStatusCount = Math.max(1, statsApproved, statsWaiting, statsProcessing, statsRejected);
  const statusBarItems = [
    { label: 'Disetujui', value: Math.round((statsApproved / maxStatusCount) * 100), highlight: true },
    { label: 'Menunggu', value: Math.round((statsWaiting / maxStatusCount) * 100) },
    { label: 'Proses', value: Math.round((statsProcessing / maxStatusCount) * 100) },
    { label: 'Ditolak', value: Math.round((statsRejected / maxStatusCount) * 100) },
  ];

  const statusOptions = [
    { value: 'all', label: 'Semua' },
    { value: 'pending', label: 'Mengantri' },
    { value: 'processing', label: 'Diproses' },
    { value: 'waiting_review', label: 'Menunggu Dosen' },
    { value: 'approved', label: 'Disetujui' },
    { value: 'rejected', label: 'Ditolak' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col">
        <div className="h-16 bg-[var(--surface)] border-b border-[var(--line)] animate-shimmer" />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <Skeleton className="h-44 rounded-[22px] lg:col-span-5" />
            <Skeleton className="h-44 rounded-[22px] lg:col-span-4" />
            <Skeleton className="h-44 rounded-[22px] lg:col-span-3" />
          </div>
          <Skeleton className="h-40 rounded-[22px]" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Skeleton className="h-96 rounded-[22px] lg:col-span-4" />
            <Skeleton className="h-96 rounded-[22px] lg:col-span-8" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <DashboardHeader profile={profile} title="Portofolio Sertifikat" roleLabel="Mahasiswa" showNotifications />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Asymmetric Bento Row */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Col 1-5: Solar Yellow Student Profile & Approved Weight Summary */}
          <div className="bento-yellow lg:col-span-5 p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1.5">
                <span className="bento-eyebrow">RINGKASAN MAHASISWA</span>
                <h1 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight leading-tight truncate">
                  {profile?.full_name || 'Mahasiswa'}
                </h1>
                <p className="text-xs font-mono font-semibold opacity-75 tabular-nums">
                  NIM {profile?.student_number || '-'}
                </p>
              </div>

              <BentoDonut
                percent={approvalPercent}
                size={76}
                strokeWidth={7}
                accentColor="#0E0F12"
                trackColor="#0E0F12"
                label={`${approvalPercent}%`}
              />
            </div>

            <div className="flex items-end justify-between gap-4 pt-3 border-t border-black/15">
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-75">
                  Total Bobot Disetujui
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-display text-4xl sm:text-[44px] font-extrabold leading-none tabular-nums">
                    {statsWeight}
                  </span>
                  <span className="text-xs font-mono font-semibold opacity-75">poin</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-75">
                  Rasio Disetujui
                </p>
                <p className="text-sm font-bold tabular-nums mt-0.5">
                  {statsApproved} / {statsTotal} berkas
                </p>
              </div>
            </div>
          </div>

          {/* Col 6-9: Jet Black Total Certificates & Status Distribution Bar Chart */}
          <div className="bento-dark lg:col-span-4 p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="bento-eyebrow text-[#00D4FF]">DISTRIBUSI STATUS</span>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="font-display text-4xl font-extrabold leading-none tabular-nums text-[var(--bento-dark-ink)]">
                    {statsTotal}
                  </span>
                  <span className="text-xs font-mono text-[var(--bento-dark-soft)]">
                    total unggahan
                  </span>
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#00D4FF] shrink-0">
                <FileText className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-2.5">
              <BentoBarChart items={statusBarItems} height={54} variant="pill" />
              <div className="grid grid-cols-4 gap-1 text-[10px] font-mono text-center text-[var(--bento-dark-soft)] tabular-nums">
                <span>Setuju ({statsApproved})</span>
                <span>Tunggu ({statsWaiting})</span>
                <span>Proses ({statsProcessing})</span>
                <span>Tolak ({statsRejected})</span>
              </div>
            </div>
          </div>

          {/* Col 10-12: Quick Status Bento Tiles */}
          <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-4">
            <StatCard
              title="Menunggu Dosen"
              eyebrow="ANTRIAN REVIEW"
              value={statsWaiting}
              icon={Clock}
              variant="sage"
              description="Siap diverifikasi"
            />
            <StatCard
              title="Ditolak"
              eyebrow="PERLU PERBAIKAN"
              value={statsRejected}
              icon={XCircle}
              variant="error"
              description="Cek catatan dosen"
            />
          </div>
        </section>

        {/* Advisor Selection Bento Tile */}
        <AdvisorCard onSelectionChange={setSelectedAdvisorIds} />

        {/* Main 12-Col Bento Workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 4 Cols: Upload & Live Batch Progress */}
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            <div className="bento-card p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="bento-eyebrow">UNGGAH BARU</span>
                  <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                    Unggah Sertifikat
                  </h2>
                  <p className="text-xs text-[var(--soft)]">
                    Ekstraksi metadata &amp; bobot otomatis oleh sistem AI
                  </p>
                </div>
                <div className="w-9 h-9 rounded-full bg-[var(--surface-alt)] border border-[var(--line)] flex items-center justify-center text-[var(--ink)] shrink-0">
                  <FileCheck2 className="w-4 h-4" />
                </div>
              </div>
              <UploadZone onUpload={handleBatchUpload} uploading={uploading} />
            </div>

            {activeBatchId && (
              <BatchProgress
                batchId={activeBatchId}
                onComplete={() => fetchCertificates()}
                onDismiss={() => setActiveBatchId(null)}
              />
            )}
          </div>

          {/* Right 8 Cols: Filterable Certificate Repository */}
          <div className="lg:col-span-8">
            <div className="bento-card p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--line)] gap-3">
                <div className="space-y-1">
                  <span className="bento-eyebrow">ARSIP SERTIFIKAT</span>
                  <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                    Daftar Sertifikat ({certificates.length})
                  </h2>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                  onClick={() => fetchCertificates()}
                >
                  Segarkan
                </Button>
              </div>

              {/* Search & Filter */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <Input
                    placeholder="Cari sertifikat, kegiatan, penyelenggara..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    icon={<Search className="w-4 h-4" />}
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Filter className="w-4 h-4 text-[var(--soft)]" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="input !w-auto"
                    aria-label="Filter status"
                  >
                    {statusOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Grid of cards */}
              {filteredCerts.length === 0 ? (
                <div className="text-center py-14 px-4 rounded-[18px] bg-[var(--surface-alt)] border border-dashed border-[var(--line)] flex flex-col items-center">
                  <div className="w-14 h-14 rounded-full bg-[var(--surface)] border border-[var(--line)] flex items-center justify-center text-[var(--soft)] mb-3.5">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-base font-bold text-[var(--ink)]">
                    {certificates.length === 0 ? 'Belum Ada Sertifikat Terunggah' : 'Tidak Ada Sertifikat yang Cocok'}
                  </h3>
                  <p className="text-[var(--soft)] text-sm mt-1.5 max-w-sm leading-relaxed">
                    {certificates.length === 0
                      ? 'Gunakan panel unggah di samping untuk mengirim sertifikat kegiatan Anda ke pembimbing.'
                      : 'Coba ubah kata kunci pencarian atau pilih filter status lainnya.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredCerts.map(cert => (
                    <div key={cert.id} className="animate-fade-in h-full">
                      <CertificateCard
                        certificate={cert}
                        onView={openModal}
                        onDelete={(c) => deleteCertificate(c.id, c.file_path)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedCert}
        onClose={() => setSelectedCert(null)}
        title="Detail Sertifikat"
        description={selectedCert?.file_name}
        size="lg"
      >
        {loadingModal ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 text-[var(--bento-cyan)] animate-spin mb-3" />
            <span className="text-[var(--soft)] text-sm font-semibold">Memuat detail sertifikat...</span>
          </div>
        ) : (
          selectedCert && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Preview */}
              <div className="flex flex-col space-y-3">
                <span className="bento-eyebrow self-start">PRATINJAU DOKUMEN</span>
                {signedUrl ? (
                  <div className="border border-[var(--line)] rounded-[18px] bg-[var(--surface-alt)] overflow-hidden flex-1 min-h-[300px] relative flex flex-col items-center justify-center p-5 text-center">
                    {selectedCert.file_type.startsWith('image/') ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={signedUrl}
                        alt={`Sertifikat ${selectedCert.title || selectedCert.file_name}`}
                        className="object-contain max-h-[350px] w-full rounded-[12px]"
                      />
                    ) : (
                      <div className="space-y-4">
                        <div className="w-14 h-14 bg-[var(--surface)] border border-[var(--line)] text-[var(--red)] rounded-[16px] flex items-center justify-center mx-auto">
                          <FileText className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="font-bold text-[var(--ink)]">Dokumen PDF</p>
                          <p className="text-[var(--soft)] text-xs mt-1">
                            Buka di tab baru untuk melihat berkas PDF secara penuh.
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
                    Dokumen tidak tersedia.
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="space-y-4">
                {/* Status */}
                <div
                  className={`p-4 rounded-[16px] border flex items-center justify-between ${
                    selectedCert.status === 'approved'
                      ? 'bg-[var(--mint)] border-[var(--green)]/30 text-[var(--ink)]'
                      : selectedCert.status === 'rejected' || selectedCert.status === 'failed'
                      ? 'bg-[var(--pink)] border-[var(--red)]/30 text-[var(--ink)]'
                      : 'bg-[var(--surface-alt)] border-[var(--line)] text-[var(--ink)]'
                  }`}
                >
                  <div>
                    <p className="text-[11px] font-mono text-[var(--soft)] uppercase tracking-wider font-semibold">
                      Status Verifikasi
                    </p>
                    <Badge
                      variant={
                        selectedCert.status === 'approved'
                          ? 'success'
                          : selectedCert.status === 'rejected' || selectedCert.status === 'failed'
                          ? 'error'
                          : selectedCert.status === 'waiting_review'
                          ? 'warning'
                          : 'default'
                      }
                      className="mt-1.5"
                    >
                      {selectedCert.status === 'pending' && 'Menunggu Diproses'}
                      {selectedCert.status === 'processing' && 'Sedang Diproses'}
                      {selectedCert.status === 'waiting_review' && 'Menunggu Verifikasi Dosen'}
                      {selectedCert.status === 'approved' && 'Sertifikat Disetujui'}
                      {selectedCert.status === 'rejected' && 'Sertifikat Ditolak'}
                      {selectedCert.status === 'failed' && 'Gagal Diproses'}
                    </Badge>
                  </div>
                  {selectedCert.status === 'approved' && <CheckCircle className="w-7 h-7 text-[var(--green)]" />}
                  {(selectedCert.status === 'rejected' || selectedCert.status === 'failed') && (
                    <XCircle className="w-7 h-7 text-[var(--red)]" />
                  )}
                  {selectedCert.status === 'waiting_review' && <Clock className="w-7 h-7 text-[var(--amber)]" />}
                </div>

                {/* Extracted details */}
                <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[16px] p-4 space-y-3">
                  <span className="bento-eyebrow">INFORMASI TERBACA</span>
                  {selectedCert.title ? (
                    <div className="space-y-2.5 text-sm">
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Kegiatan</span>
                        <span className="text-[var(--ink)] col-span-2 font-semibold">{selectedCert.title}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Penyelenggara</span>
                        <span className="text-[var(--ink)] col-span-2">{selectedCert.organizer}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Kategori</span>
                        <span className="col-span-2">
                          <Badge variant="uinsu">{selectedCert.category}</Badge>
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Tanggal</span>
                        <span className="text-[var(--ink)] col-span-2 flex items-center gap-1.5 font-mono text-xs tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[var(--soft)]" />
                          {selectedCert.event_date
                            ? new Date(selectedCert.event_date).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })
                            : '-'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Durasi</span>
                        <span className="text-[var(--ink)] col-span-2 flex items-center gap-1.5 font-mono text-xs tabular-nums">
                          <Layers className="w-3.5 h-3.5 text-[var(--soft)]" />
                          {selectedCert.duration_hours ? `${selectedCert.duration_hours} Jam` : '-'}
                        </span>
                      </div>
                    </div>
                  ) : selectedCert.status === 'failed' ? (
                    <p className="text-sm text-[var(--red)] py-1">
                      AI gagal membaca sertifikat ini karena seluruh penyedia AI sedang tidak tersedia.
                      Tidak ada data yang diisi otomatis, silakan unggah ulang atau minta verifikasi manual.
                    </p>
                  ) : (
                    <p className="text-sm text-[var(--soft)] italic py-1">
                      Sedang mengekstrak data dari sertifikat...
                    </p>
                  )}
                </div>

                {/* AI Recommendation */}
                {aiAnalysis && (
                  <div className="bg-[var(--surface-alt)] border border-[var(--line)] rounded-[16px] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="bento-eyebrow">
                        <Award className="w-3 h-3" />
                        REKOMENDASI AI
                      </span>
                      <span className="text-[11px] font-mono text-[var(--soft)] truncate">
                        {aiAnalysis.model_name}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-[var(--surface)] border border-[var(--line)] p-3 rounded-[12px] text-center">
                        <p className="text-[10.5px] font-mono text-[var(--soft)] uppercase">Rekomendasi Bobot</p>
                        <p className="font-display text-2xl font-extrabold text-[var(--ink)] mt-1 tabular-nums">
                          {aiAnalysis.recommended_weight}
                        </p>
                      </div>
                      <div className="bg-[var(--surface)] border border-[var(--line)] p-3 rounded-[12px] text-center">
                        <p className="text-[10.5px] font-mono text-[var(--soft)] uppercase">Keyakinan</p>
                        <p className="font-display text-2xl font-extrabold text-[var(--green)] mt-1 tabular-nums">
                          {aiAnalysis.confidence != null ? `${(aiAnalysis.confidence * 100).toFixed(0)}%` : '-'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-mono text-[var(--soft)] uppercase font-semibold block">
                        Dasar Rekomendasi
                      </span>
                      <p className="p-3 bg-[var(--surface)] border border-[var(--line)] rounded-[12px] text-[var(--soft)] leading-relaxed text-xs">
                        {aiAnalysis.reasoning || aiAnalysis.extracted_text || 'Sertifikat valid dan memenuhi kriteria verifikasi sistem.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Lecturer Decision */}
                {(selectedCert.status === 'approved' || selectedCert.status === 'rejected') && (
                  <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[16px] p-4 space-y-3">
                    <span className="bento-eyebrow">KEPUTUSAN VERIFIKATOR</span>
                    <div className="text-sm space-y-2.5">
                      <div className="grid grid-cols-3 gap-2 items-center">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px]">Bobot Akhir</span>
                        <span className="text-[var(--ink)] col-span-2 font-display font-extrabold text-xl tabular-nums">
                          {selectedCert.final_weight}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[var(--soft)] font-mono uppercase text-[11px] block">
                          Catatan Tinjauan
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
