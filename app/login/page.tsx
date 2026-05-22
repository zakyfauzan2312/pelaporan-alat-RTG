"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image'; // Import komponen Image dari Next.js
import { Mail, Lock } from 'lucide-react'; // LogIn dihapus karena diganti logo

import { supabase } from '@/lib/supabase'

type ProfileRole = 'operator' | 'engineer'

type ProfileRow = {
    id: string
    full_name: string
    role: ProfileRole
}

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const router = useRouter()

    useEffect(() => {
        // Redirect kalau session sudah ada
        supabase.auth.getSession().then(({ data }) => {
            if (!data.session?.user) return

            void supabase
                .from('profiles')
                .select('id, full_name, role')
                .eq('id', data.session.user.id)
                .single<ProfileRow>()
                .then(({ data: profileData, error }) => {
                    if (error) return
                    if (!profileData) return
                    localStorage.setItem(
                        'auth',
                        JSON.stringify({
                            id: profileData.id,
                            name: profileData.full_name,
                            role: profileData.role,
                        })
                    )
                    router.replace(`/dashboard/${profileData.role}`)
                })
        })
    }, [router])

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        // TAMBAHKAN BARIS INI UNTUK MENGECEK:
        console.log("URL Supabase:", process.env.NEXT_PUBLIC_SUPABASE_URL);
        setLoading(true)
        setError('')

        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (authError) {
            setError(authError.message)
            setLoading(false)
            return
        }
        const user = authData.session?.user
        if (!user) {
            setError('Login gagal: session tidak ditemukan')
            setLoading(false)
            return
        }
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('id, full_name, role')
            .eq('id', user.id)
            .single<ProfileRow>()
        if (profileError) {
            setError(profileError.message)
            setLoading(false)
            return
        }
        localStorage.setItem(
            'auth',
            JSON.stringify({
                id: profile.id,
                name: profile.full_name,
                role: profile.role,
            })
        )
        router.push(`/dashboard/${profile.role}`)
        setLoading(false)
    };
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-8 space-y-6">
                {/* Bagian Header Logo & Judul */}
                <div className="text-center space-y-5">
                    <div className="flex justify-center mx-auto">
                        {/* 
                            Pastikan src sesuai dengan nama file di dalam folder public.
                            Gunakan priority agar gambar langsung diload saat halaman dibuka.
                        */}
                        <Image
                            src="/logo-tps.png"
                            alt="Logo Pelindo TPS Surabaya"
                            width={240}
                            height={80}
                            className="object-contain"
                            priority
                        />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Pelaporan Alat Operator</h1>
                        <p className="text-sm text-slate-500 mt-1">Login sebagai Operator atau Engineer</p>
                    </div>
                </div>
                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800 font-medium text-center animate-pulse">
                        {error}
                    </div>
                )}
                <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <input
                                type="email"
                                className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                                placeholder="email@pttps.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <input
                                type="password"
                                className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-4 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg mt-2"
                    >
                        {loading ? 'Memproses...' : 'Masuk Sistem'}
                    </button>
                </form>
                <div className="text-center pt-5 border-t border-slate-100 text-xs text-slate-400 space-y-1.5">
                    <p className="font-semibold text-slate-500">Akses Demo:</p>
                    <p>operator@pttps.com / pass123</p>
                    <p>engineer@pttps.com / pass123</p>
                </div>
            </div>
        </div>
    );
}