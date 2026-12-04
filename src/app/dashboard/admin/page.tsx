'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  Trash2,
  Settings,
  FileText,
  Plus,
  ToggleLeft,
  ToggleRight,
  Database,
  RefreshCw,
} from 'lucide-react';
import { Profile, WeightRule, AuditLog, Certificate } from '@/types/database';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import {
  Button,
  Input,
  Badge,
  Alert,
  Skeleton,
  BentoDonut,
  BentoBarChart,
  BentoPulseBadge,
} from '@/components/ui';

export default function AdminDashboard() {
  const router = useRouter();
  const supabase = useRef(createClient()).current;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [weightRules, setWeightRules] = useState<WeightRule[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [allCertificates, setAllCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'rules' | 'logs' | 'certs'>('rules');

  // New Rule Form states
  const [category, setCategory] = useState('Workshop');
  const [minDuration, setMinDuration] = useState('');
  const [maxDuration, setMaxDuration] = useState('');
  const [weight, setWeight] = useState('');
  const [description, setDescription] = useState('');
  const [submittingRule, setSubmittingRule] = useState(false);
  const [ruleError, setRuleError] = useState<string | null>(null);

  const fetchAllData = useCallback(async () => {
    try {
      const { data: rules } = await supabase
        .from('weight_rules')
        .select('*')
        .order('category', { ascending: true })
        .order('weight', { ascending: true });

      const { data: logs } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      const { data: certs } = await supabase
        .from('certificates')
        .select('*')
        .order('created_at', { ascending: false });

      if (rules) setWeightRules(rules);
      if (logs) setAuditLogs(logs);
      if (certs) setAllCertificates(certs);
    } catch (err) {
      console.error('Error fetching admin queues:', err);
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
      await fetchAllData();
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  }, [supabase, router, fetchAllData]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingRule(true);
    setRuleError(null);

    try {
      const { error } = await supabase
        .from('weight_rules')
        .insert({
          category,
          min_duration: minDuration ? Number(minDuration) : null,
          max_duration: maxDuration ? Number(maxDuration) : null,
          weight: Number(weight),
          description,
          is_active: true,
        });

      if (error) throw error;

      setCategory('Workshop');
      setMinDuration('');
      setMaxDuration('');
      setWeight('');
      setDescription('');

      await fetchAllData();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menambahkan aturan bobot.';
      setRuleError(message);
    } finally {
      setSubmittingRule(false);
    }
  };

  const toggleRuleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('weight_rules')
        .update({ is_active: !currentStatus, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      await fetchAllData();
    } catch (err) {
      console.error('Error toggling rule status:', err);
    }
  };

  const deleteRule = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus aturan bobot ini?')) return;
    try {
      const { error } = await supabase
        .from('weight_rules')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchAllData();
    } catch (err) {
      console.error('Error deleting rule:', err);
    }
  };

  const statsTotal = allCertificates.length;
  const statsWaiting = allCertificates.filter(c => c.status === 'waiting_review').length;
  const statsApproved = allCertificates.filter(c => c.status === 'approved').length;
  const statsProcessing = allCertificates.filter(c => c.status === 'processing' || c.status === 'pending').length;
  const statsRejected = allCertificates.filter(c => c.status === 'rejected' || c.status === 'failed').length;
  const statsActiveRules = weightRules.filter(r => r.is_active).length;
  const statsLogs = auditLogs.length;

  const activeRulesPercent =
    weightRules.length > 0 ? Math.round((statsActiveRules / weightRules.length) * 100) : 0;

  const maxCertCount = Math.max(1, statsApproved, statsWaiting, statsProcessing, statsRejected);
  const certBarItems = [
    { label: 'Disetujui', value: Math.round((statsApproved / maxCertCount) * 100), highlight: true },
    { label: 'Menunggu', value: Math.round((statsWaiting / maxCertCount) * 100) },
    { label: 'Proses', value: Math.round((statsProcessing / maxCertCount) * 100) },
    { label: 'Ditolak', value: Math.round((statsRejected / maxCertCount) * 100) },
  ];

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
      <DashboardHeader profile={profile} title="Kontrol Sistem" roleLabel="Administrator" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Asymmetric Bento KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
          {/* Col 1-4: Jet Black Total Certificates & Status Chart */}
          <div className="bento-dark sm:col-span-2 lg:col-span-4 p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="bento-eyebrow text-[#00D4FF]">TOTAL SERTIFIKAT</span>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="font-display text-4xl font-extrabold leading-none tabular-nums text-[var(--bento-dark-ink)]">
                    {statsTotal}
                  </span>
                  <span className="text-xs font-mono text-[var(--bento-dark-soft)]">
                    di sistem
                  </span>
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#00D4FF] shrink-0">
                <FileText className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-2">
              <BentoBarChart items={certBarItems} height={50} variant="pill" />
              <div className="grid grid-cols-4 gap-1 text-[10px] font-mono text-center text-[var(--bento-dark-soft)] tabular-nums">
                <span>Setuju ({statsApproved})</span>
                <span>Tunggu ({statsWaiting})</span>
                <span>Proses ({statsProcessing})</span>
                <span>Tolak ({statsRejected})</span>
              </div>
            </div>
          </div>

          {/* Col 5-7: Solar Yellow Waiting Review */}
          <div className="bento-yellow lg:col-span-3 p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <span className="bento-eyebrow">MENUNGGU TINJAUAN</span>
              <BentoPulseBadge size={38} active={statsWaiting > 0} />
            </div>
            <div>
              <div className="font-display text-4xl sm:text-[42px] font-extrabold leading-none tabular-nums">
                {statsWaiting}
              </div>
              <p className="text-xs font-semibold opacity-75 mt-1.5">
                Menunggu verifikasi dosen
              </p>
            </div>
          </div>

          {/* Col 8-10: Soft Sage Active Weight Rules with BentoDonut */}
          <div className="bento-sage lg:col-span-3 p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <span className="bento-eyebrow">ATURAN AKTIF</span>
              <BentoDonut
                percent={activeRulesPercent}
                size={60}
                strokeWidth={6}
                accentColor="var(--green)"
                trackColor="var(--ink)"
                label={`${activeRulesPercent}%`}
              />
            </div>
            <div>
              <div className="font-display text-4xl font-extrabold leading-none tabular-nums text-[var(--ink)]">
                {statsActiveRules}
              </div>
              <p className="text-xs text-[var(--soft)] mt-1.5 tabular-nums">
                dari {weightRules.length} aturan bobot
              </p>
            </div>
          </div>

          {/* Col 11-12: Soft Lilac Audit Logs */}
          <div className="bento-lilac sm:col-span-2 lg:col-span-2 p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <span className="bento-eyebrow">LOG AUDIT</span>
              <div className="w-8 h-8 rounded-full bg-[var(--surface)]/80 border border-[var(--edge)]/20 flex items-center justify-center shrink-0">
                <Database className="w-3.5 h-3.5 text-[var(--ink)]" />
              </div>
            </div>
            <div>
              <div className="font-display text-4xl font-extrabold leading-none tabular-nums text-[var(--ink)]">
                {statsLogs}
              </div>
              <p className="text-xs text-[var(--soft)] mt-1.5">
                Rekam aktivitas
              </p>
            </div>
          </div>
        </section>

        {/* Management Workspace Bento Card */}
        <section className="bento-card p-5 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--line)] gap-3">
            <div className="bento-nav-pill self-start max-w-full overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('rules')}
                className={`bento-nav-item ${activeTab === 'rules' ? 'on' : ''}`}
              >
                <Settings className="w-3.5 h-3.5" />
                Aturan Bobot
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('certs')}
                className={`bento-nav-item ${activeTab === 'certs' ? 'on' : ''}`}
              >
                <FileText className="w-3.5 h-3.5" />
                Monitoring
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('logs')}
                className={`bento-nav-item ${activeTab === 'logs' ? 'on' : ''}`}
              >
                <Database className="w-3.5 h-3.5" />
                Log Audit
              </button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={fetchAllData}
              className="self-start sm:self-auto"
            >
              Segarkan
            </Button>
          </div>

          {/* RULES MANAGEMENT */}
          {activeTab === 'rules' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-[var(--surface-alt)] border border-[var(--line)] p-5 rounded-[18px] space-y-4">
                <div className="space-y-1">
                  <span className="bento-eyebrow">KONFIGURASI</span>
                  <h2 className="font-display text-base font-bold text-[var(--ink)] flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    Tambah Aturan Baru
                  </h2>
                </div>

                {ruleError && (
                  <Alert variant="error" onClose={() => setRuleError(null)}>
                    {ruleError}
                  </Alert>
                )}

                <form onSubmit={handleAddRule} className="space-y-4 text-sm">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="category-select"
                      className="text-xs font-mono font-semibold text-[var(--soft)] uppercase tracking-wider block"
                    >
                      Kategori
                    </label>
                    <select
                      id="category-select"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="input"
                    >
                      <option value="Workshop">Workshop</option>
                      <option value="Seminar">Seminar</option>
                      <option value="Competition">Competition (Kompetisi)</option>
                      <option value="Certification">Certification (Sertifikasi)</option>
                      <option value="Training">Training (Pelatihan)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="min-duration"
                        className="text-xs font-mono font-semibold text-[var(--soft)] uppercase tracking-wider block"
                      >
                        Min {category === 'Competition' ? '(Level)' : '(Jam)'}
                      </label>
                      <Input
                        id="min-duration"
                        type="number"
                        placeholder="Min"
                        value={minDuration}
                        onChange={(e) => setMinDuration(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="max-duration"
                        className="text-xs font-mono font-semibold text-[var(--soft)] uppercase tracking-wider block"
                      >
                        Maks {category === 'Competition' ? '(Level)' : '(Jam)'}
                      </label>
                      <Input
                        id="max-duration"
                        type="number"
                        placeholder="Maks"
                        value={maxDuration}
                        onChange={(e) => setMaxDuration(e.target.value)}
                      />
                    </div>
                  </div>
                  {category === 'Competition' && (
                    <p className="text-xs font-mono text-[var(--soft)]">
                      1 = Lokal · 2 = Nasional · 3 = Internasional
                    </p>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="weight-input"
                      className="text-xs font-mono font-semibold text-[var(--soft)] uppercase tracking-wider block"
                    >
                      Rekomendasi Bobot
                    </label>
                    <Input
                      id="weight-input"
                      type="number"
                      required
                      min="1"
                      max="10"
                      placeholder="Nilai bobot (1-10)"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rule-description"
                      className="text-xs font-mono font-semibold text-[var(--soft)] uppercase tracking-wider block"
                    >
                      Deskripsi Aturan
                    </label>
                    <textarea
                      id="rule-description"
                      placeholder="Contoh: Kompetisi tingkat nasional mendapat bobot 2."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={2}
                      className="input resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    fullWidth
                    loading={submittingRule}
                    icon={<Plus className="w-3.5 h-3.5" />}
                  >
                    Simpan Aturan
                  </Button>
                </form>
              </div>

              <div className="lg:col-span-8 bg-[var(--surface)] border border-[var(--line)] p-5 rounded-[18px] overflow-x-auto">
                <div className="flex items-center justify-between mb-4">
                  <span className="bento-eyebrow">DAFTAR ATURAN PEMBOBOTAN</span>
                  <span className="text-xs font-mono text-[var(--soft)] tabular-nums">
                    {weightRules.length} aturan
                  </span>
                </div>
                <table className="ledger w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[var(--soft)] font-mono font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 pr-2">Kategori</th>
                      <th className="py-3 px-2">Parameter</th>
                      <th className="py-3 px-2 text-center">Bobot</th>
                      <th className="py-3 px-2 hidden md:table-cell">Deskripsi</th>
                      <th className="py-3 px-2 text-center">Status</th>
                      <th className="py-3 pl-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="text-[var(--ink)] font-medium">
                    {weightRules.map(rule => (
                      <tr key={rule.id} className="hover:bg-[var(--hover)] transition-colors">
                        <td className="py-3 pr-2">
                          <Badge variant="uinsu">{rule.category}</Badge>
                        </td>
                        <td className="py-3 px-2 font-mono text-xs text-[var(--soft)] tabular-nums">
                          {rule.category === 'Competition' ? (
                            rule.min_duration === 1 ? 'Lokal' : rule.min_duration === 2 ? 'Nasional' : 'Internasional'
                          ) : (
                            `${rule.min_duration || 0} s/d ${rule.max_duration || '∞'} jam`
                          )}
                        </td>
                        <td className="py-3 px-2 text-center font-display font-extrabold text-[var(--ink)] text-base tabular-nums">
                          {rule.weight}
                        </td>
                        <td
                          className="py-3 px-2 text-[var(--soft)] max-w-[180px] truncate hidden md:table-cell text-xs"
                          title={rule.description || ''}
                        >
                          {rule.description || '-'}
                        </td>
                        <td className="py-3 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => toggleRuleActive(rule.id, rule.is_active)}
                            className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors cursor-pointer ${
                              rule.is_active
                                ? 'text-[var(--green)] hover:bg-[var(--mint)]'
                                : 'text-[var(--muted)] hover:bg-[var(--hover)]'
                            }`}
                            title={rule.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                            aria-label={rule.is_active ? 'Nonaktifkan aturan' : 'Aktifkan aturan'}
                          >
                            {rule.is_active ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                          </button>
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => deleteRule(rule.id)}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-transparent hover:border-[var(--red)]/40 hover:bg-[var(--pink)] text-[var(--soft)] hover:text-[var(--red)] transition-colors cursor-pointer"
                            title="Hapus Aturan"
                            aria-label="Hapus aturan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SYSTEM CERTIFICATES VIEW */}
          {activeTab === 'certs' && (
            allCertificates.length === 0 ? (
              <div className="text-center py-16 rounded-[18px] bg-[var(--surface-alt)] border border-dashed border-[var(--line)] text-[var(--soft)] text-sm font-semibold">
                Belum ada sertifikat yang diunggah di sistem.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="ledger w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[var(--soft)] font-mono font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-2">ID</th>
                      <th className="py-3 px-2">Nama Berkas</th>
                      <th className="py-3 px-2">Kategori</th>
                      <th className="py-3 px-2 text-center">Bobot Akhir</th>
                      <th className="py-3 px-2 text-center">Status</th>
                      <th className="py-3 px-2 text-right">Tanggal Unggah</th>
                    </tr>
                  </thead>
                  <tbody className="text-[var(--ink)] font-medium">
                    {allCertificates.map(cert => (
                      <tr key={cert.id} className="hover:bg-[var(--hover)] transition-colors">
                        <td className="py-3.5 px-2 font-mono text-xs text-[var(--soft)] tabular-nums">
                          {cert.id.substring(0, 8)}...
                        </td>
                        <td className="py-3.5 px-2">
                          <p className="font-bold text-[var(--ink)] truncate max-w-[220px]">
                            {cert.title || cert.file_name}
                          </p>
                          <span className="text-xs font-mono text-[var(--soft)] block mt-0.5 truncate max-w-[220px]">
                            {cert.file_name}
                          </span>
                        </td>
                        <td className="py-3.5 px-2">
                          {cert.category ? (
                            <Badge variant="uinsu" size="sm">{cert.category}</Badge>
                          ) : (
                            <span className="text-[var(--muted)] text-xs">Belum Terdeteksi</span>
                          )}
                        </td>
                        <td className="py-3.5 px-2 text-center font-display font-extrabold text-[var(--ink)] tabular-nums">
                          {cert.status === 'approved' ? cert.final_weight : '-'}
                        </td>
                        <td className="py-3.5 px-2 text-center">
                          <Badge
                            variant={
                              cert.status === 'approved'
                                ? 'success'
                                : cert.status === 'rejected'
                                ? 'error'
                                : cert.status === 'waiting_review'
                                ? 'warning'
                                : cert.status === 'processing'
                                ? 'info'
                                : 'default'
                            }
                            size="sm"
                          >
                            {cert.status === 'approved'
                              ? 'Disetujui'
                              : cert.status === 'rejected'
                              ? 'Ditolak'
                              : cert.status === 'waiting_review'
                              ? 'Menunggu Dosen'
                              : cert.status === 'processing'
                              ? 'Diproses'
                              : cert.status === 'ai_completed'
                              ? 'Rekomendasi Siap'
                              : cert.status === 'failed'
                              ? 'Gagal'
                              : 'Mengantri'}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-2 text-right text-[var(--soft)] font-mono text-xs tabular-nums">
                          {new Date(cert.created_at).toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* AUDIT LOGS */}
          {activeTab === 'logs' && (
            auditLogs.length === 0 ? (
              <div className="text-center py-16 rounded-[18px] bg-[var(--surface-alt)] border border-dashed border-[var(--line)] text-[var(--soft)] text-sm font-semibold">
                Belum ada log aktivitas yang tercatat.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="ledger w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[var(--soft)] font-mono font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-2">Waktu</th>
                      <th className="py-3 px-2">Aksi</th>
                      <th className="py-3 px-2">Entitas</th>
                      <th className="py-3 px-2 hidden md:table-cell">Detail Perubahan</th>
                    </tr>
                  </thead>
                  <tbody className="text-[var(--ink)] font-mono text-xs">
                    {auditLogs.map(log => (
                      <tr key={log.id} className="hover:bg-[var(--hover)] transition-colors">
                        <td className="py-3.5 px-2 text-[var(--soft)] tabular-nums">
                          {new Date(log.created_at).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-2 font-semibold">
                          <Badge
                            variant={
                              log.action.includes('UPLOAD')
                                ? 'info'
                                : log.action.includes('APPROVED')
                                ? 'success'
                                : log.action.includes('REJECTED')
                                ? 'error'
                                : 'default'
                            }
                            size="sm"
                          >
                            {log.action}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-2 text-[var(--soft)] tabular-nums">
                          {log.entity} ({log.entity_id?.substring(0, 8)})
                        </td>
                        <td className="py-3.5 px-2 max-w-[300px] truncate text-[var(--muted)] hidden md:table-cell">
                          {log.new_data ? JSON.stringify(log.new_data) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </section>
      </main>
    </div>
  );
}
