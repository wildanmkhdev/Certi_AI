'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Star,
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
import { Button, Input, Modal, Badge, Skeleton } from '@/components/ui';
import { AdvisorCard } from '@/components/dashboard/AdvisorCard';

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
  const statsRejected = certificates.filter(c => c.status === 'rejected').length;
  const statsWeight = certificates.reduce(
    (acc, c) => acc + (c.status === 'approved' ? Number(c.final_weight || 0) : 0),
    0
  );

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
      <div className="min-h-screen bg-bg-soft flex flex-col">
        <div className="h-16 bg-white border-b border-line animate-shimmer" />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-[20px]" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Skeleton className="h-96 rounded-[20px]" />
            <Skeleton className="h-96 rounded-[20px] lg:col-span-2" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-soft text-ink flex flex-col">
      <DashboardHeader profile={profile} title="Dasbor" roleLabel="Dasbor Mahasiswa" showNotifications />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Mobile Profile Card */}
        <div className="sm:hidden card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-800">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[15px] font-semibold text-ink">{profile?.full_name}</p>
            <p className="text-[13px] text-ink-soft font-medium">NIM: {profile?.student_number}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard title="Total Unggahan" value={statsTotal} icon={FileText} />
          <StatCard title="Disetujui" value={statsApproved} icon={CheckCircle} variant="success" />
          <StatCard title="Menunggu Tinjauan" value={statsWaiting} icon={Clock} variant="warning" />
          <StatCard title="Ditolak" value={statsRejected} icon={XCircle} variant="error" />
          <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-green-100 to-white border border-green-200 rounded-[20px] p-5 shadow-soft-sm hover:shadow-soft transition-all duration-300">
            <div className="flex items-start justify-between mb-3">
              <p className="text-[13px] font-semibold text-green-800 uppercase tracking-wider flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                Bobot Disetujui
              </p>
              <div className="w-10 h-10 rounded-[14px] bg-green-800/10 flex items-center justify-center text-green-800">
                <Star className="w-5 h-5" />
              </div>
            </div>
            <div className="font-display text-[32px] font-semibold text-ink leading-none">{statsWeight}</div>
          </div>
        </div>

        {/* Advisor Panel */}
        <AdvisorCard onSelectionChange={setSelectedAdvisorIds} />

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Upload Section */}
          <div className="space-y-6 lg:sticky lg:top-20">
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-[14px] bg-green-100 flex items-center justify-center text-green-800">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-green-950">Unggah Sertifikat</h3>
                  <p className="text-[13px] text-ink-soft">Sistem akan membaca secara instan</p>
                </div>
              </div>
              <UploadZone onUpload={handleBatchUpload} uploading={uploading} />
            </div>

            {/* Batch Progress Panel */}
            {activeBatchId && (
              <BatchProgress
                batchId={activeBatchId}
                onComplete={() => fetchCertificates()}
                onDismiss={() => setActiveBatchId(null)}
              />
            )}
          </div>

          {/* List Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-line mb-6 gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-green-950">Daftar Sertifikat</h3>
                  <p className="text-[15px] text-ink-soft mt-1">Total {certificates.length} sertifikat terunggah</p>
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
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="flex-1">
                  <Input
                    placeholder="Cari sertifikat, kegiatan, penyelenggara..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    icon={<Search className="w-4 h-4" />}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-ink-soft/70" />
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
                <div className="text-center py-16 flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-bg-soft flex items-center justify-center text-ink-soft/50 mb-4 border-2 border-line">
                    <FileText className="w-10 h-10" />
                  </div>
                  <h4 className="font-display text-[17px] font-semibold text-green-950">
                    {certificates.length === 0 ? 'Belum Ada Sertifikat' : 'Tidak Ditemukan'}
                  </h4>
                  <p className="text-ink-soft text-[15px] mt-2 max-w-sm font-medium leading-relaxed">
                    {certificates.length === 0
                      ? 'Gunakan panel unggah di samping untuk mengirim sertifikat kegiatan Anda.'
                      : 'Coba ubah kata kunci pencarian atau filter status.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredCerts.map(cert => (
                    <div key={cert.id} className="animate-fade-in">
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
        </div>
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
            <Loader2 className="w-8 h-8 text-green-800 animate-spin mb-4" />
            <span className="text-ink-soft text-[15px] font-semibold">Memuat detail sertifikat...</span>
          </div>
        ) : (
          selectedCert && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Preview */}
              <div className="flex flex-col space-y-4">
                <h4 className="font-semibold text-ink-soft/70 text-[13px] uppercase tracking-wider">Pratinjau Dokumen</h4>
                {signedUrl ? (
                  <div className="border border-line rounded-[20px] bg-bg-soft overflow-hidden flex-1 min-h-[300px] relative flex flex-col items-center justify-center p-6 text-center">
                    {selectedCert.file_type.startsWith('image/') ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={signedUrl}
                        alt={`Sertifikat ${selectedCert.title || selectedCert.file_name}`}
                        className="object-contain max-h-[350px] w-full shadow-sm rounded-[10px]"
                      />
                    ) : (
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-white border border-line text-red-500 rounded-[20px] flex items-center justify-center mx-auto shadow-md">
                          <FileText className="w-8 h-8" />
                        </div>
                        <div>
                          <p className="font-semibold text-ink">Dokumen PDF Terkunci</p>
                          <p className="text-ink-soft text-[13px] mt-1 font-medium">
                            Unduh untuk membaca dokumen PDF secara lengkap.
                          </p>
                        </div>
                        <a
                          href={signedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-green-700 hover:bg-green-800 text-white rounded-full text-[13px] font-semibold transition-all shadow-md"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Unduh Dokumen
                        </a>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="border border-line border-dashed rounded-[20px] p-10 text-center text-ink-soft/70 font-semibold">
                    Dokumen tidak tersedia.
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="space-y-6">
                {/* Status */}
                <div className={`p-4 rounded-[14px] border flex items-center justify-between shadow-sm ${
                  selectedCert.status === 'approved'
                    ? 'bg-green-50/50 border-green-200 text-green-800'
                    : selectedCert.status === 'rejected' || selectedCert.status === 'failed'
                    ? 'bg-red-50/50 border-red-200 text-red-800'
                    : 'bg-bg-soft border-line text-ink'
                }`}>
                  <div>
                    <p className="text-[12px] text-ink-soft uppercase tracking-wider font-semibold">Status Verifikasi</p>
                    <Badge variant={
                      selectedCert.status === 'approved' ? 'success'
                      : selectedCert.status === 'rejected' || selectedCert.status === 'failed' ? 'error'
                      : selectedCert.status === 'waiting_review' ? 'warning'
                      : 'default'
                    } className="mt-1">
                      {selectedCert.status === 'pending' && 'Menunggu Diproses'}
                      {selectedCert.status === 'processing' && 'Sedang Diproses'}
                      {selectedCert.status === 'waiting_review' && 'Menunggu Verifikasi Dosen'}
                      {selectedCert.status === 'approved' && 'Sertifikat Disetujui'}
                      {selectedCert.status === 'rejected' && 'Sertifikat Ditolak'}
                      {selectedCert.status === 'failed' && 'Gagal Diproses'}
                    </Badge>
                  </div>
                  {selectedCert.status === 'approved' && <CheckCircle className="w-8 h-8 text-green-600" />}
                  {(selectedCert.status === 'rejected' || selectedCert.status === 'failed') && <XCircle className="w-8 h-8 text-red-500" />}
                  {selectedCert.status === 'waiting_review' && <Clock className="w-8 h-8 text-ink animate-pulse" />}
                </div>

                {/* Extracted details */}
                <div className="bg-white border border-line rounded-[14px] p-5 space-y-4">
                  <h4 className="font-semibold text-ink text-[13px] uppercase tracking-wider border-b border-line pb-2">
                    Informasi yang Terbaca
                  </h4>
                  {selectedCert.title ? (
                    <div className="space-y-3 text-[15px]">
                      <div className="grid grid-cols-3">
                        <span className="text-ink-soft/70 font-semibold uppercase text-[12px]">Kegiatan</span>
                        <span className="text-ink col-span-2 font-semibold">{selectedCert.title}</span>
                      </div>
                      <div className="grid grid-cols-3">
                        <span className="text-ink-soft/70 font-semibold uppercase text-[12px]">Penyelenggara</span>
                        <span className="text-ink col-span-2 font-medium">{selectedCert.organizer}</span>
                      </div>
                      <div className="grid grid-cols-3">
                        <span className="text-ink-soft/70 font-semibold uppercase text-[12px]">Kategori</span>
                        <span className="col-span-2">
                          <Badge variant="uinsu">{selectedCert.category}</Badge>
                        </span>
                      </div>
                      <div className="grid grid-cols-3">
                        <span className="text-ink-soft/70 font-semibold uppercase text-[12px]">Tanggal</span>
                        <span className="text-ink col-span-2 flex items-center gap-1.5 font-medium">
                          <Calendar className="w-3.5 h-3.5 text-ink-soft/70" />
                          {selectedCert.event_date
                            ? new Date(selectedCert.event_date).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })
                            : '-'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3">
                        <span className="text-ink-soft/70 font-semibold uppercase text-[12px]">Durasi</span>
                        <span className="text-ink col-span-2 flex items-center gap-1.5 font-medium">
                          <Layers className="w-3.5 h-3.5 text-ink-soft/70" />
                          {selectedCert.duration_hours ? `${selectedCert.duration_hours} Jam` : '-'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[15px] text-ink-soft/70 italic py-2 font-medium">
                      Sedang mengekstrak data dari sertifikat...
                    </p>
                  )}
                </div>

                {/* AI Recommendation */}
                {aiAnalysis && (
                  <div className="bg-bg-soft border border-green-200 rounded-[14px] p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-green-600/20 pb-2">
                      <h4 className="font-semibold text-green-800 text-[13px] uppercase tracking-wider flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                        Rekomendasi Sistem
                      </h4>
                      <span className="text-[12px] text-ink-soft font-medium">Sumber: {aiAnalysis.model_name}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white border border-line p-3 rounded-[10px] text-center">
                        <p className="text-[12px] text-ink-soft uppercase tracking-wider font-semibold">Rekomendasi Bobot</p>
                        <p className="text-2xl font-semibold text-ink mt-1">{aiAnalysis.recommended_weight}</p>
                      </div>
                      <div className="bg-white border border-line p-3 rounded-[10px] text-center">
                        <p className="text-[12px] text-ink-soft uppercase tracking-wider font-semibold">Tingkat Keyakinan</p>
                        <p className="text-xl font-semibold text-green-800 mt-1.5">
                          {aiAnalysis.confidence != null ? `${(aiAnalysis.confidence * 100).toFixed(0)}%` : '-'}
                        </p>
                      </div>
                    </div>

                    <div className="text-[15px] space-y-1.5">
                      <span className="text-ink-soft font-semibold block uppercase text-[12px]">Dasar Rekomendasi:</span>
                      <p className="p-3 bg-white border border-line rounded-[14px] text-ink-soft leading-relaxed text-[13px] font-medium">
                        {aiAnalysis.reasoning || aiAnalysis.extracted_text || 'Sertifikat valid dan memenuhi kriteria verifikasi sistem.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Lecturer Decision */}
                {(selectedCert.status === 'approved' || selectedCert.status === 'rejected') && (
                  <div className="bg-white border border-line rounded-[14px] p-5 space-y-4">
                    <h4 className="font-semibold text-ink text-[13px] uppercase tracking-wider border-b border-line pb-2">
                      Keputusan Verifikator Dosen
                    </h4>
                    <div className="text-[15px] space-y-3">
                      <div className="grid grid-cols-3">
                        <span className="text-ink-soft/70 font-semibold uppercase text-[12px]">Bobot Akhir</span>
                        <span className="text-ink col-span-2 font-semibold text-lg leading-none">
                          {selectedCert.final_weight}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-ink-soft/70 font-semibold uppercase text-[12px] block">Catatan Tinjauan Dosen:</span>
                        <p className="p-3 bg-bg-soft border border-line rounded-[14px] text-ink-soft leading-relaxed text-[13px] italic font-medium">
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