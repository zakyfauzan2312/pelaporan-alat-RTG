"use client"

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FileText, Wrench, Building2, Calendar, Download, LogOut } from 'lucide-react'

import { supabase } from '@/lib/supabase'

type NavItem = {
    href: string
    label: string
    icon: React.ComponentType<{ className?: string }>
    badge?: number
}

export function SidebarDynamic({ isOpen = false, onClose }: { isOpen?: boolean; onClose?: () => void }) {
    const pathname = usePathname()
    const [user, setUser] = React.useState({
        fullName: 'Loading...',
        role: '',
        initials: '??',
    })


    const [pendingCount, setPendingCount] = React.useState(0)
    const [isMounted, setIsMounted] = React.useState(false)

    // Set state via microtask to avoid eslint cascading-render warning
    React.useEffect(() => {
        Promise.resolve().then(() => setIsMounted(true))
    }, [])


    // Load user dynamically from Supabase session + profiles table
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

            const fullName = profile.full_name ?? 'Loading...'
            const role = profile.role ?? ''
            const initials = fullName === 'Loading...'
                ? '??'
                : fullName
                    .split(' ')
                    .filter(Boolean)
                    .map((n: string) => n[0])

                    .join('')
                    .substring(0, 2)

            setUser({
                fullName,
                role,
                initials,
            })
        }

        loadProfile()
    }, [])


    // Fetch dynamic pending count from Supabase
    React.useEffect(() => {
        if (!isMounted) return

        let alive = true

        const fetchPending = async () => {
            try {
                const savedShift = localStorage.getItem('currentShift')
                const currentShift = savedShift ? Number(savedShift) : 1

                const { data, error } = await supabase
                    .from('laporan')
                    .select('id', { count: 'exact', head: false })
                    .in('status_kondisi', ['kurang', 'rusak'])
                    .in('status_tindak_lanjut', ['menunggu', 'dalam_proses'])
                    .eq('shift', currentShift)


                if (!alive) return
                if (error) {
                    console.error('Gagal fetch pendingCount:', error)
                    setPendingCount(0)
                    return
                }

                setPendingCount((data ?? []).length)
            } catch (e) {
                console.error('Gagal fetch pendingCount:', e)
                if (!alive) return
                setPendingCount(0)
            }
        }

        fetchPending()

        // simple poll to be "real-time"
        const interval = window.setInterval(fetchPending, 30000)
        return () => {
            alive = false
            window.clearInterval(interval)
        }
    }, [isMounted])

    const initials = user.initials


    const navItems: NavItem[] = [
        { href: '/dashboard/engineer', label: 'Dashboard', icon: FileText },
        {
            href: '/tindak-lanjut',
            label: 'Tindak Lanjut',
            icon: Wrench,
            badge: pendingCount > 0 ? pendingCount : undefined,
        },
        { href: '/master', label: 'Master Peralatan', icon: Building2 },
        { href: '/riwayat', label: 'Riwayat & Audit', icon: Calendar },
        { href: '/export', label: 'Export Laporan', icon: Download },
    ]

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <aside
                className={`
                fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 
                flex flex-col h-screen transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
                lg:translate-x-0 lg:shadow-none
            `}
            >
                <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between shrink-0">
                    <div>
                        <div className="text-2xl font-bold text-blue-700 tracking-tight">PT TPS</div>
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                            Sistem Pelaporan
                        </div>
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

                <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 custom-scrollbar">
                    {navItems.map((item) => {
                        const Icon = item.icon
                        const active = pathname === item.href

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
                                <Icon
                                    className={`w-5 h-5 flex-shrink-0 transition-colors ${active ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                                        }`}
                                />
                                <span className="flex-1 truncate">{item.label}</span>

                                {typeof item.badge === 'number' && item.badge > 0 && (
                                    <span
                                        className={`ml-auto px-2 py-0.5 text-xs rounded-full flex items-center justify-center ${active
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-red-500 text-white animate-pulse'
                                            }`}
                                    >
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-slate-200 bg-slate-50/50 shrink-0">
                    <div className="flex items-center gap-3 p-2.5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow hover:border-slate-300">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-inner" suppressHydrationWarning>
                            {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="font-semibold text-sm text-slate-800 truncate">
                                {user.fullName}
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                                {user.role ? `${user.role[0].toUpperCase()}${user.role.slice(1)}` : ''}
                            </div>

                        </div>
                        <button
                            onClick={async () => {
                                await supabase.auth.signOut()
                                localStorage.removeItem('selectedShift')
                                localStorage.removeItem('auth')
                                window.location.href = '/login'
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
    )
}

