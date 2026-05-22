"use client"

import React from 'react';

import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, CheckCircle2, LogOut } from 'lucide-react';

const operatorNavItems = [
    { href: '/dashboard/operator', label: 'Checklist Harian', icon: CheckCircle2 },
    { href: '/laporan', label: 'Laporan Saya', icon: FileText },
];

interface OperatorSidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

export function OperatorSidebar({ isOpen = false, onClose }: OperatorSidebarProps) {
    const pathname = usePathname();
    const [user, setUser] = React.useState({ name: 'Loading...', role: 'operator' });

    React.useEffect(() => {
        const loadProfile = async () => {
            const { data: authUser, error: authErr } = await supabase.auth.getUser()
            const userId = authUser.user?.id
            if (authErr || !userId) return

            const { data: profile, error: profileErr } = await supabase
                .from('profiles')
                .select('full_name, role')
                .eq('id', userId)
                .single()

            if (profileErr || !profile) return

            setUser({
                name: profile.full_name ?? 'Loading...',
                role: profile.role ?? 'operator',
            })
        }

        loadProfile()
    }, [])


    const initials = user.name === 'Loading...' ? 'OP' : user.name.split(' ').map(n => n[0]).join('').substring(0, 2);

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-slate-50 to-white border-r border-slate-200 
        flex flex-col h-screen transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:shadow-none
      `}>
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between shrink-0">
                    <div>
                        <div className="text-xl font-bold text-blue-700 tracking-tight">TPS Operator</div>
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-0.5">Checklist Sistem</div>
                    </div>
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

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto p-4 space-y-1.5">
                    {operatorNavItems.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group gap-3 ${active
                                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg ring-2 ring-blue-200/50'
                                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:shadow-md border border-slate-200/50'
                                    }`}
                                onClick={onClose}
                                aria-current={active ? 'page' : undefined}
                            >
                                <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-white' : 'text-slate-500 group-hover:text-blue-600'}`} />
                                <span className="flex-1 truncate">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Profile & Logout */}
                <div className="p-4 border-t border-slate-200 bg-gradient-to-t from-slate-50 to-transparent shrink-0">
                    <div className="flex items-center gap-3 p-3 bg-white/80 backdrop-blur-sm rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all hover:border-blue-300 group">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                            {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="font-semibold text-sm text-slate-900 truncate">{user.name}</div>
                            <div className="text-xs text-slate-500 font-medium">Operator Shift 1</div>
                        </div>
                        <button
                            onClick={async () => {
                                await supabase.auth.signOut();
                                localStorage.clear();
                                sessionStorage.clear();
                                window.location.replace('/login');
                            }}
                            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all group-hover:scale-105 shadow-sm"
                            title="Logout"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}

