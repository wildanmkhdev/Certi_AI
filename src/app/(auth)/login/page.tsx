'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button, Alert, Input } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        throw signInError;
      }

      if (data.user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        const role = prof?.role || 'student';
        const dashboardPath = `/dashboard/${role}`;
        router.push(dashboardPath);
        router.refresh();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Email atau password salah.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={
        <>
          Masuk untuk verifikasi{' '}
          <span className="text-[var(--bento-cyan)]">sertifikat mahasiswa</span>
        </>
      }
      subtitle="Masuk sebagai mahasiswa untuk mengunggah, atau sebagai dosen untuk meninjau sertifikat yang telah dibaca sistem."
    >
      <div className="bento-card p-7 sm:p-8 space-y-6">
        <div>
          <span className="bento-eyebrow text-[var(--ink)]">Akses Akun</span>
          <h1 className="mt-3 text-2xl font-display font-extrabold tracking-tight text-[var(--ink)]">
            Masuk ke Akun
          </h1>
          <p className="mt-1 text-[14px] text-[var(--soft)]">
            Gunakan kredensial UINSU yang sudah didaftarkan
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <Alert variant="error" onClose={() => setError(null)}>
              {error}
            </Alert>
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
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock className="w-4 h-4" />}
            required
            autoComplete="current-password"
          />

          <Button
            type="submit"
            fullWidth
            loading={loading}
            icon={<ArrowRight className="w-4 h-4" />}
            iconPosition="right"
            size="lg"
            className="mt-2"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>

        <div className="text-center pt-4 border-t border-[var(--line)]">
          <p className="text-[var(--soft)] text-[14px]">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="text-[var(--ink)] font-semibold underline underline-offset-4 decoration-[var(--bento-cyan)] decoration-2 hover:opacity-80 transition-opacity"
            >
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
