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

const RoleButton = ({ activeRole, label, icon: Icon, onClick, currentRole }: { activeRole: 'student' | 'lecturer', label: string, icon: LucideIcon, onClick: () => void, currentRole: 'student' | 'lecturer' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex-1 min-h-[44px] py-2.5 rounded-[10px] font-semibold text-[14px] transition-all duration-200 cursor-pointer ${
      activeRole === currentRole
        ? 'bg-green-800 text-white '
        : 'text-ink-soft hover:text-ink'
    }`}
  >
    <span className="inline-flex items-center gap-1.5">
      <Icon className="w-4 h-4" />
      {label}
    </span>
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

    // Email validation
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
          <span className="text-green-700">sertifikat sekarang</span>
        </>
      }
      subtitle={
        role === 'student'
          ? 'Buat akun mahasiswa untuk mengupload sertifikat kegiatan dan memantau status verifikasi.'
          : 'Buat akun dosen untuk meninjau dan memverifikasi sertifikat yang telah dibaca sistem.'
      }
    >
      <div className="bg-white rounded-[20px] border border-green-200 p-8 space-y-6">
        {success ? (
          <div className="text-center py-12 space-y-4 animate-fade-in-scale">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10 text-green-700" />
            </div>
            <h2 className="text-2xl font-display font-semibold text-green-950">Pendaftaran Berhasil!</h2>
            <p className="text-ink-soft text-[14px]">
              Akun Anda telah dibuat. Mengarahkan ke halaman masuk...
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-display font-semibold text-green-950">
                {role === 'student' ? 'Daftar sebagai Mahasiswa' : 'Daftar sebagai Dosen'}
              </h1>
              <p className="mt-1 text-[14px] text-ink-soft">Isi data untuk membuat akun baru</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">
              {error && (
                <Alert variant="error" onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}

              {/* Role Tabs */}
              <div className="flex p-1 bg-green-100 rounded-[14px]">
                <RoleButton activeRole="student" label="Mahasiswa" icon={GraduationCap} onClick={() => setRole('student')} currentRole={role} />
                <RoleButton activeRole="lecturer" label="Dosen" icon={BookOpen} onClick={() => setRole('lecturer')} currentRole={role} />
              </div>

              <Input
                type="text"
                label="Nama Lengkap"
                placeholder="Masukkan nama lengkap"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                icon={<User className="w-5 h-5" />}
                required
                autoComplete="name"
              />

              <Input
                type="text"
                label={role === 'student' ? 'Nomor Induk Mahasiswa (NIM)' : 'Nomor Induk Dosen (NIDN)'}
                placeholder={role === 'student' ? 'Contoh: 220010150' : 'Contoh: 0423088902'}
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                icon={<Shield className="w-5 h-5" />}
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
                placeholder="contoh@uinsu.ac.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-5 h-5" />}
                required
                autoComplete="email"
              />

              <Input
                type="password"
                label="Kata Sandi"
                placeholder="Min. 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock className="w-5 h-5" />}
                required
                autoComplete="new-password"
                hint="Gunakan kata sandi minimal 6 karakter"
              />

              <Button type="submit" fullWidth loading={loading} size="lg">
                {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
              </Button>
            </form>

            <div className="text-center pt-2 border-t border-line">
              <p className="text-ink-soft text-[14px]">
                Sudah punya akun?{' '}
                <Link href="/login" className="text-green-700 font-semibold hover:text-green-800 transition-colors">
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