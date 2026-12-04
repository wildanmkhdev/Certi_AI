'use client';

import { useEffect, useState, useRef } from "react";
import { User, Edit2, CheckCircle2, AlertCircle, Save, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Button, BentoPulseBadge } from '@/components/ui';
import { LecturerSearch } from '@/components/auth/LecturerSearch';

interface LecturerProfile {
  id: string;
  full_name: string;
  lecturer_number: string;
}

interface AdvisorCardProps {
  onSelectionChange: (selectedIds: string[]) => void;
}

export function AdvisorCard({ onSelectionChange }: AdvisorCardProps) {
  const supabase = useRef(createClient()).current;
  const [loading, setLoading] = useState(true);
  const [advisors, setAdvisors] = useState<Record<number, LecturerProfile | null>>({
    1: null,
    2: null,
  });

  // Edit states
  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  const [tempLecturer, setTempLecturer] = useState<LecturerProfile | null>(null);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selected target lecturers for next upload
  const [targets, setTargets] = useState<Record<number, boolean>>({
    1: true, // Advisor 1 checked by default
    2: false,
  });

  const fetchAdvisors = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error: fetchErr } = await supabase
        .from('student_advisors')
        .select('slot, lecturer:profiles!lecturer_id(id, full_name, lecturer_number)');

      if (fetchErr) throw fetchErr;

      const mapped: Record<number, LecturerProfile | null> = { 1: null, 2: null };
      if (data) {
        data.forEach((row: any) => {
          mapped[row.slot] = row.lecturer;
        });
      }
      setAdvisors(mapped);
    } catch (err) {
      console.error('Error fetching advisors:', err);
      setError('Gagal memuat dosen pembimbing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvisors();
  }, []);

  // Update parent when targets or advisors change
  useEffect(() => {
    const selectedIds: string[] = [];
    if (targets[1] && advisors[1]) selectedIds.push(advisors[1].id);
    if (targets[2] && advisors[2]) selectedIds.push(advisors[2].id);
    onSelectionChange(selectedIds);
  }, [targets, advisors]);

  const handleStartEdit = (slot: number) => {
    setEditingSlot(slot);
    setTempLecturer(advisors[slot]);
    setError(null);
  };

  const handleCancelEdit = () => {
    setEditingSlot(null);
    setTempLecturer(null);
    setError(null);
  };

  const handleSaveAdvisor = async (slot: number) => {
    setUpdating(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Session tidak ditemukan');

      if (slot === 1 && !tempLecturer) {
        throw new Error('Dosen Pembimbing 1 wajib diisi.');
      }

      // Check duplicates
      const otherSlot = slot === 1 ? 2 : 1;
      const otherAdvisor = advisors[otherSlot];
      if (tempLecturer && otherAdvisor && tempLecturer.id === otherAdvisor.id) {
        throw new Error('Pembimbing 1 dan Pembimbing 2 tidak boleh dosen yang sama.');
      }

      if (!tempLecturer) {
        // Delete advisor if cleared
        const { error: deleteErr } = await supabase
          .from('student_advisors')
          .delete()
          .eq('student_id', user.id)
          .eq('slot', slot);

        if (deleteErr) throw deleteErr;
      } else {
        // Upsert advisor
        const { error: upsertErr } = await supabase
          .from('student_advisors')
          .upsert({
            student_id: user.id,
            lecturer_id: tempLecturer.id,
            slot: slot,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'student_id,slot' });

        if (upsertErr) throw upsertErr;
      }

      // Refresh list
      await fetchAdvisors();
      setEditingSlot(null);
      setTempLecturer(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan dosen pembimbing.';
      setError(msg);
    } finally {
      setUpdating(false);
    }
  };

  const handleTargetChange = (slot: number) => {
    if (slot === 1 && !targets[2] && !advisors[2]) {
      // Cannot uncheck if no advisor 2
      return;
    }
    setTargets(prev => {
      const next = { ...prev, [slot]: !prev[slot] };
      // Guarantee at least one is selected if both advisors exist
      if (!next[1] && !next[2]) {
        next[slot] = true;
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="bento-lilac p-6 animate-pulse space-y-4">
        <div className="h-5 w-36 bg-black/10 rounded-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-20 bg-black/10 rounded-[16px]" />
          <div className="h-20 bg-black/10 rounded-[16px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="bento-lilac p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bento-eyebrow">DOSEN PEMBIMBING</span>
            {!advisors[1] && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[var(--amber-bg)] text-[var(--amber)] border border-[var(--amber)]/30">
                <AlertCircle className="w-3 h-3" />
                Lengkapi Pembimbing 1
              </span>
            )}
          </div>
          <h3 className="font-display text-lg font-bold text-[var(--ink)] leading-snug">
            Dosen Pembimbing Akademik
          </h3>
          <p className="text-xs sm:text-sm text-[var(--soft)]">
            Centang dosen tujuan yang akan menerima pengajuan tinjauan sertifikat berikutnya.
          </p>
        </div>

        <BentoPulseBadge size={40} active={!!advisors[1]} />
      </div>

      {error && (
        <div className="bg-[var(--pink)] text-[var(--red)] p-3.5 rounded-[14px] text-sm flex items-start gap-2 border border-[var(--red)]/30 animate-shake">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="flex-1 font-semibold">{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Tutup pesan galat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Advisor Slot 1 */}
        <div
          className={`p-4 rounded-[16px] border transition-colors ${
            editingSlot === 1
              ? 'border-[var(--edge)] bg-[var(--surface)]'
              : 'border-[var(--edge)]/35 bg-[var(--surface)]/90'
          }`}
        >
          {editingSlot === 1 ? (
            <div className="space-y-4">
              <LecturerSearch
                label="Dosen Pembimbing 1 (Wajib)"
                selectedId={tempLecturer ? tempLecturer.id : null}
                onSelect={(l) => setTempLecturer(l as LecturerProfile | null)}
                required
              />
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" size="sm" onClick={handleCancelEdit} disabled={updating}>
                  Batal
                </Button>
                <Button size="sm" onClick={() => handleSaveAdvisor(1)} loading={updating} className="gap-1.5">
                  <Save className="w-4 h-4" /> Simpan
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={targets[1]}
                  disabled={!advisors[1]}
                  onChange={() => handleTargetChange(1)}
                  aria-label="Pilih Pembimbing 1"
                  className="w-4 h-4 rounded border-[var(--edge)] accent-[var(--bento-dark)] cursor-pointer shrink-0"
                />
                <div className="w-9 h-9 rounded-full bg-[var(--bento-dark)] text-[var(--bento-dark-ink)] flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--soft)] block">
                    Pembimbing 1 · Wajib
                  </span>
                  <h4 className="text-sm font-bold text-[var(--ink)] truncate">
                    {advisors[1] ? advisors[1].full_name : 'Belum Ditentukan'}
                  </h4>
                  {advisors[1] && (
                    <p className="text-xs font-mono text-[var(--soft)] tabular-nums">
                      NIDN {advisors[1].lecturer_number}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleStartEdit(1)}
                aria-label="Ubah Pembimbing 1"
                className="w-8 h-8 flex items-center justify-center rounded-full border border-[var(--line)] hover:border-[var(--edge)] hover:bg-[var(--hover)] text-[var(--soft)] hover:text-[var(--ink)] transition-colors cursor-pointer shrink-0"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Advisor Slot 2 */}
        <div
          className={`p-4 rounded-[16px] border transition-colors ${
            editingSlot === 2
              ? 'border-[var(--edge)] bg-[var(--surface)]'
              : 'border-[var(--edge)]/35 bg-[var(--surface)]/90'
          }`}
        >
          {editingSlot === 2 ? (
            <div className="space-y-4">
              <LecturerSearch
                label="Dosen Pembimbing 2 (Opsional)"
                selectedId={tempLecturer ? tempLecturer.id : null}
                onSelect={(l) => setTempLecturer(l as LecturerProfile | null)}
              />
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" size="sm" onClick={handleCancelEdit} disabled={updating}>
                  Batal
                </Button>
                <Button size="sm" onClick={() => handleSaveAdvisor(2)} loading={updating} className="gap-1.5">
                  <Save className="w-4 h-4" /> Simpan
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={targets[2]}
                  disabled={!advisors[2]}
                  onChange={() => handleTargetChange(2)}
                  aria-label="Pilih Pembimbing 2"
                  className="w-4 h-4 rounded border-[var(--edge)] accent-[var(--bento-dark)] cursor-pointer shrink-0"
                />
                <div className="w-9 h-9 rounded-full bg-[var(--surface-alt)] border border-[var(--line)] text-[var(--ink)] flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--soft)] block">
                    Pembimbing 2 · Opsional
                  </span>
                  <h4 className="text-sm font-bold text-[var(--ink)] truncate">
                    {advisors[2] ? advisors[2].full_name : 'Belum Ditentukan'}
                  </h4>
                  {advisors[2] && (
                    <p className="text-xs font-mono text-[var(--soft)] tabular-nums">
                      NIDN {advisors[2].lecturer_number}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleStartEdit(2)}
                aria-label="Ubah Pembimbing 2"
                className="w-8 h-8 flex items-center justify-center rounded-full border border-[var(--line)] hover:border-[var(--edge)] hover:bg-[var(--hover)] text-[var(--soft)] hover:text-[var(--ink)] transition-colors cursor-pointer shrink-0"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {advisors[1] && (
        <div className="bg-[var(--surface)]/80 px-4 py-3 rounded-[14px] flex items-center gap-2.5 border border-[var(--edge)]/25">
          <CheckCircle2 className="w-4 h-4 text-[var(--green)] shrink-0" />
          <p className="text-xs sm:text-sm text-[var(--ink)] leading-snug">
            Tujuan unggahan berikutnya:{' '}
            <strong className="font-bold">
              {[
                targets[1] && advisors[1]?.full_name,
                targets[2] && advisors[2]?.full_name,
              ]
                .filter(Boolean)
                .join(' & ')}
            </strong>
          </p>
        </div>
      )}
    </div>
  );
}
