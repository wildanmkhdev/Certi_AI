'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { User, Mail, Lock, Shield, BookOpen, CheckCircle2, GraduationCap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button, Alert, Input } from '@/components/ui';
import { LecturerSearch } from '@/components/auth/LecturerSearch';

const RoleButton = ({
  activeRole,
  label,
  icon: Icon,
  onClick,
  currentRole,
}: {
  activeRole: 'student' | 'lecturer';
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  currentRole: 'student' | 'lecturer';
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`bento-nav-item flex-1 min-h-[42px] ${activeRole === currentRole ? 'on' : ''}`}
  >
    <Icon className="w-4 h-4" />
    {label}
  </button>
);

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [role, setRole] = useState<'student' | 'lecturer'>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [advisor1, setAdvisor1] = useState<string | null>(null);
  const [advisor2, setAdvisor2] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!email.toLowerCase().endsWith('@uinsu.ac.id')) {
      setError('Gunakan email institusi UINSU (contoh@uinsu.ac.id).');
      setLoading(false);
      return;
    }

    if (role === 'student' && !advisor1) {
      setError('Pilih minimal Dosen Pembimbing 1.');
      setLoading(false);
      return;
    }

    try {
      const metadata: Record<string, string> = {
        role,
        full_name: fullName,
      };

      if (role === 'student') {
        metadata.student_number = idNumber;
        metadata.advisor_1_id = advisor1 || '';
        metadata.advisor_2_id = advisor2 || '';
      } else {
        metadata.lecturer_number = idNumber;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata,
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      if (data.user) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/login');
        }, 2500);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat mendaftar.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={
        <>
          Mulai verifikasi{' '}
          <span className="text-[var(--bento-cyan)]">sertifikat sekarang</span>
        </>
      }
      subtitle={
        role === 'student'
          ? 'Buat akun mahasiswa untuk mengunggah sertifikat kegiatan dan memantau status verifikasi.'
          : 'Buat akun dosen untuk meninjau dan memverifikasi sertifikat yang telah dibaca sistem.'
      }
    >
      <div className="bento-card p-7 sm:p-8 space-y-6">
        {success ? (
          <div className="text-center py-10 space-y-4 animate-fade-in-scale">
            <div className="w-16 h-16 rounded-full bg-[var(--mint)] border border-[var(--green)]/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-[var(--green)]" />
            </div>
            <h2 className="text-2xl font-display font-extrabold text-[var(--ink)]">
              Pendaftaran Berhasil!
            </h2>
            <p className="text-[var(--soft)] text-[14px]">
              Akun Anda telah dibuat. Mengarahkan ke halaman masuk...
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <span className="bento-eyebrow text-[var(--ink)]">Buat Akun Baru</span>
              <h1 className="mt-3 text-2xl font-display font-extrabold tracking-tight text-[var(--ink)]">
                {role === 'student' ? 'Daftar sebagai Mahasiswa' : 'Daftar sebagai Dosen'}
              </h1>
              <p className="mt-1 text-[14px] text-[var(--soft)]">
                Lengkapi data institusi untuk mulai menggunakan CertiAI
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              {error && (
                <Alert variant="error" onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}

              {/* Segmented Role Tabs */}
              <div className="bento-nav-pill w-full flex">
                <RoleButton
                  activeRole="student"
                  label="Mahasiswa"
                  icon={GraduationCap}
                  onClick={() => setRole('student')}
                  currentRole={role}
                />
                <RoleButton
                  activeRole="lecturer"
                  label="Dosen"
                  icon={BookOpen}
                  onClick={() => setRole('lecturer')}
                  currentRole={role}
                />
              </div>

              <Input
                type="text"
                label="Nama Lengkap"
                placeholder="Masukkan nama lengkap"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                icon={<User className="w-4 h-4" />}
                required
                autoComplete="name"
              />

              <Input
                type="text"
                label={role === 'student' ? 'Nomor Induk Mahasiswa (NIM)' : 'Nomor Induk Dosen (NIDN)'}
                placeholder={role === 'student' ? 'Masukkan NIM' : 'Masukkan NIDN'}
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                icon={<Shield className="w-4 h-4" />}
                required
              />

              {role === 'student' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <LecturerSearch
                    label="Dosen Pembimbing 1"
                    placeholder="Cari pembimbing 1..."
                    selectedId={advisor1}
                    onSelect={(l) => setAdvisor1(l ? l.id : null)}
                    required
                  />
                  <LecturerSearch
                    label="Dosen Pembimbing 2 (Opsional)"
                    placeholder="Cari pembimbing 2..."
                    selectedId={advisor2}
                    onSelect={(l) => setAdvisor2(l ? l.id : null)}
                  />
                </div>
              )}

              <Input
                type="email"
                label="Email UINSU"
                placeholder="nama@uinsu.ac.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                required
                autoComplete="email"
              />

              <Input
                type="password"
                label="Kata Sandi"
                placeholder="Min. 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock className="w-4 h-4" />}
                required
                autoComplete="new-password"
                hint="Gunakan kata sandi minimal 6 karakter"
              />

              <Button type="submit" fullWidth loading={loading} size="lg" className="mt-2">
                {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
              </Button>
            </form>

            <div className="text-center pt-4 border-t border-[var(--line)]">
              <p className="text-[var(--soft)] text-[14px]">
                Sudah punya akun?{' '}
                <Link
                  href="/login"
                  className="text-[var(--ink)] font-semibold underline underline-offset-4 decoration-[var(--bento-cyan)] decoration-2 hover:opacity-80 transition-opacity"
                >
                  Masuk di sini
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>
    </AuthShell>
  );
}
