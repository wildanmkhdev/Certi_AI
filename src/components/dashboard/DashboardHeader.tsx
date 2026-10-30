'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, LogOut, User, CheckCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { BrandMark } from '@/components/ui';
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
    <header className="sticky top-0 z-40 glass shadow-soft-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3 group">
            <BrandMark />
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="text-lg font-display font-semibold text-green-950 leading-none">
                  Certi<span className="text-green-700">AI</span>
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-800 border border-green-200 uppercase tracking-widest">
                  UINSU
                </span>
              </div>
              <p className="text-[12px] text-ink-soft font-medium uppercase tracking-wider mt-1">
                {roleLabel}
              </p>
            </div>
          </Link>
          <span className="hidden lg:block text-[15px] font-semibold text-ink">{title}</span>
        </div>

        <div className="flex items-center gap-3">
          {showNotifications && (
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setShowNotif(!showNotif)}
                aria-label="Notifikasi"
                aria-expanded={showNotif}
                className="p-2.5 rounded-full bg-white border border-line text-ink-soft hover:text-green-800 hover:border-green-200 transition-all relative cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-[11px] font-semibold text-white flex items-center justify-center">
                    {unread}
                  </span>
                )}
              </button>

              {showNotif && (
                <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white border border-green-200 rounded-[20px] p-4 shadow-soft z-50 animate-fade-in-scale">
                  <div className="flex items-center justify-between border-b border-line pb-2.5 mb-3">
                    <h3 className="font-display font-semibold text-[15px] text-green-950">Notifikasi</h3>
                    {unread > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[13px] text-green-700 hover:text-green-800 font-semibold inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-4 h-4" />
                        Tandai semua dibaca
                      </button>
                    )}
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-[14px] text-ink-soft py-6 text-center">Tidak ada notifikasi.</p>
                    ) : (
                      notifications.map(notif => (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => !notif.is_read && markRead(notif.id)}
                          className={`w-full text-left p-3 rounded-[12px] border text-[14px] cursor-pointer transition-all ${
                            notif.is_read
                              ? 'bg-bg-soft border-line text-ink-soft'
                              : 'bg-green-100/40 border-green-200 text-ink shadow-soft-sm'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span className="font-semibold text-ink">{notif.title}</span>
                            {!notif.is_read && (
                              <span className="w-1.5 h-1.5 rounded-full bg-green-700 flex-shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-ink-soft mt-1 text-[13px] leading-relaxed">{notif.message}</p>
                          <span className="text-[12px] text-ink-soft/70 block mt-2 font-medium">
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

          <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-line">
            <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-green-700">
              <User className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-[14px] font-semibold text-ink leading-tight">{profile?.full_name}</p>
              <p className="text-[12px] text-ink-soft font-medium">
                {profile?.student_number || profile?.lecturer_number || profile?.role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="p-2.5 rounded-full bg-white border border-line text-ink-soft hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all flex items-center justify-center cursor-pointer"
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
