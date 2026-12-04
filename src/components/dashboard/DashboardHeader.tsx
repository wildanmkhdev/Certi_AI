'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, LogOut, User, CheckCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { BrandMark, ThemeToggleButton } from '@/components/ui';
import type { Notification, Profile } from '@/types/database';

export interface DashboardHeaderProps {
  profile: Profile | null;
  title: string;
  roleLabel: string;
  showNotifications?: boolean;
}

export function DashboardHeader({
  profile,
  title,
  roleLabel,
  showNotifications = false,
}: DashboardHeaderProps) {
  const router = useRouter();
  const supabase = useRef(createClient()).current;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = React.useCallback(async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) setNotifications(data);
  }, [profile, supabase]);

  useEffect(() => {
    if (showNotifications && profile) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [showNotifications, profile, fetchNotifications]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotif(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllRead = async () => {
    if (!profile) return;
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', profile.id)
      .eq('is_read', false);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <header className="bento-topbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
        {/* Left: Brand & Role Segmented Pill */}
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <BrandMark />
            <span className="font-display text-lg font-extrabold tracking-tight text-[var(--ink)] leading-none">
              Certi<span className="text-[var(--bento-cyan)]">AI</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[var(--line)] min-w-0">
            <span className="bento-eyebrow text-[var(--ink)]">
              {roleLabel}
            </span>
            {title && (
              <span className="hidden xl:inline-block text-sm font-semibold text-[var(--soft)] truncate">
                {title}
              </span>
            )}
          </div>
        </div>

        {/* Right: Actions & User Identity Pill */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {showNotifications && (
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setShowNotif(!showNotif)}
                aria-label="Notifikasi"
                aria-expanded={showNotif}
                className="bento-theme-btn relative"
              >
                <Bell className="w-4 h-4" />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--red)] text-[10px] font-mono font-bold text-white flex items-center justify-center tabular-nums">
                    {unread}
                  </span>
                )}
              </button>

              {showNotif && (
                <div className="bento-card absolute right-0 mt-2.5 w-80 md:w-96 p-4 z-50 animate-fade-in-scale shadow-lg">
                  <div className="flex items-center justify-between border-b border-[var(--line)] pb-2.5 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="bento-eyebrow">Notifikasi</span>
                      {unread > 0 && (
                        <span className="text-xs font-mono font-semibold text-[var(--soft)] tabular-nums">
                          {unread} baru
                        </span>
                      )}
                    </div>
                    {unread > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs font-semibold text-[var(--ink)] hover:opacity-75 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Tandai dibaca
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-sm text-[var(--soft)] py-6 text-center">
                        Belum ada notifikasi masuk.
                      </p>
                    ) : (
                      notifications.map(notif => (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => !notif.is_read && markRead(notif.id)}
                          className={`w-full text-left p-3 rounded-[14px] border text-sm cursor-pointer transition-colors ${
                            notif.is_read
                              ? 'bg-[var(--surface-alt)] border-[var(--line)] text-[var(--soft)]'
                              : 'bg-[var(--surface)] border-[var(--edge)] text-[var(--ink)]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-[var(--ink)] leading-snug">
                              {notif.title}
                            </span>
                            {!notif.is_read && (
                              <span className="w-2 h-2 rounded-full bg-[var(--bento-cyan)] shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-[var(--soft)] mt-1 text-xs leading-relaxed">
                            {notif.message}
                          </p>
                          <span className="text-[11px] font-mono text-[var(--muted)] block mt-1.5 tabular-nums">
                            {new Date(notif.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User Identity Pill */}
          <div className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-3.5 py-1 rounded-full border-[1.25px] border-[var(--edge)] bg-[var(--surface)]">
            <div className="w-7 h-7 rounded-full bg-[var(--bento-dark)] text-[var(--bento-dark-ink)] flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5" />
            </div>
            <div className="text-left leading-tight max-w-[160px]">
              <p className="text-xs font-bold text-[var(--ink)] truncate">
                {profile?.full_name || 'Pengguna'}
              </p>
              <p className="text-[10.5px] font-mono text-[var(--soft)] truncate tabular-nums">
                {profile?.student_number || profile?.lecturer_number || profile?.role}
              </p>
            </div>
          </div>

          <ThemeToggleButton />

          <button
            type="button"
            onClick={handleLogout}
            className="bento-theme-btn hover:!border-[var(--red)] hover:!text-[var(--red)] hover:!bg-[var(--pink)]"
            title="Keluar"
            aria-label="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
