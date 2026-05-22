"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation'; // Ditambahkan agar menu aktif bisa dinamis
import { FileText, Wrench, Building2, Calendar, Download, LogOut } from 'lucide-react';

import { supabase } from '@/lib/supabase';

const navItems = [
    { href: '/', label: 'Dashboard', icon: FileText },
    // Untuk sidebar utama (operator): tetap ada Daftar Laporan
    { href: '/laporan', label: 'Daftar Laporan', icon: FileText },
    { href: '/tindak-lanjut', label: 'Tindak Lanjut', icon: Wrench, badge: 3 },
    { href: '/master', label: 'Master Peralatan', icon: Building2 },
    { href: '/riwayat', label: 'Riwayat & Audit', icon: Calendar },
    { href: '/export', label: 'Export Laporan', icon: Download },
];


interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
    const pathname = usePathname(); // Untuk mendeteksi halaman yang sedang dibuka

    const [user, setUser] = React.useState<{ name: string; role: string }>({
        name: 'Loading...',
        role: '',
    });

    const isMounted = React.useRef(false);

    React.useEffect(() => {
        if (isMounted.current) return;
        isMounted.current = true;

        const loadProfile = async () => {
            const { data: authUser, error: authErr } = await supabase.auth.getUser();
            const userId = authUser.user?.id;

            if (authErr || !userId) return;

            const { data: profile, error: profileErr } = await supabase
                .from('profiles')
                .select('full_name, role')
                .eq('id', userId)
                .single();

            if (profileErr || !profile) return;

            setUser({
                name: profile.full_name ?? 'Loading...',
                role: profile.role ?? '',
            });
        };

        loadProfile();
    }, []);








    return (
        <>
            {/* Mobile Backdrop - Dibuat lebih halus transisinya */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            {/* Sidebar Container */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 
                flex flex-col h-screen transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
                lg:translate-x-0 lg:shadow-none // Selalu tampil di desktop
            `}>

                {/* 1. Header Sidebar (Brand) */}
                <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between shrink-0">
                    <div>
                        <div className="text-2xl font-bold text-blue-700 tracking-tight">PT TPS</div>
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-0.5">Sistem Pelaporan Alat</div>
                    </div>

                    {/* Mobile Close Button */}
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="lg:hidden p-2 -mr-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            aria-label="Tutup menu"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* 2. Menu Navigasi (Bisa di-scroll jika itemnya banyak) */}
                <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 custom-scrollbar">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        // Logika active dinamis berdasarkan URL saat ini
                        const active = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group gap-3 ${active
                                    ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm ring-1 ring-blue-100/50'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                                    }`}
                                aria-current={active ? 'page' : undefined}
                            >
                                <Icon className={`w-5 h-5 flex-shrink-0 transition-colors ${active ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                <span className="flex-1 truncate">{item.label}</span>

                                {item.badge && (
                                    <span className={`ml-auto px-2 py-0.5 text-xs rounded-full flex items-center justify-center ${active ? 'bg-blue-600 text-white' : 'bg-red-500 text-white animate-pulse'
                                        }`}>
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* 3. Footer Sidebar (Profil User - Tidak pakai absolute agar tidak menabrak) */}
                <div className="p-4 border-t border-slate-200 bg-slate-50/50 shrink-0">
                    <div className="flex items-center gap-3 p-2.5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow hover:border-slate-300">

                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-inner" suppressHydrationWarning>
                            {user.name === 'Loading...' || !user.name ? '??' : user.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                        </div>

                        <div className="min-w-0 flex-1">
                            <div className="font-semibold text-sm text-slate-800 truncate">{user.name}</div>
                            <div className="text-xs text-slate-500 truncate">{user.role}</div>
                        </div>

                        <button
                            onClick={async () => {
                                await supabase.auth.signOut();
                                localStorage.clear();
                                window.location.href = '/login';
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Log Out"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>

                    </div>
                </div>

            </aside>
        </>
    );
}