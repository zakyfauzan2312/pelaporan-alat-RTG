"use client"

import { useEffect, useMemo, useState } from 'react';
import { Header } from '@/components/header';
import { PeralatanCard } from '@/components/peralatan-card';
import { SidebarDynamic } from '@/components/sidebar-dynamic';
import { supabase } from '@/lib/supabase';
import type { StatusKondisi } from '@/lib/types';

type PeralatanRow = {
    id: string;
    nama: string;
    area: string;
    kategori: string | null;
    status_terkini: StatusKondisi | null;
};
export default function MasterPage() {
    const [peralatanData, setPeralatanData] = useState<PeralatanRow[]>([]);
    const [laporanHariIni, setLaporanHariIni] = useState<Array<{ peralatan_id: string; created_at: string }>>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        // Penting: aktifkan fetchData (useEffect kedua akan depend ke isMounted)
        setIsMounted(true);
    }, []);

    // Ambil shift aktif dari localStorage
    const currentShift = useMemo(() => {
        if (!isMounted) return 1;
        try {
            const raw = localStorage.getItem('currentShift');
            const parsed = raw ? Number(raw) : 1;
            return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
        } catch {
            return 1;
        }
    }, [isMounted]);
    useEffect(() => {
        if (!isMounted) return;
        let alive = true;
        const fetchData = async () => {
            setIsLoading(true);
            // Hari ini WIB: 00:00:00 - 23:59:59.999
            const now = new Date();
            const startWIB = new Date(now);
            startWIB.setHours(0, 0, 0, 0);
            const endWIB = new Date(now);
            endWIB.setHours(23, 59, 59, 999);
            // Convert ke ISO/UTC agar presisi saat query ke Supabase
            const startIso = startWIB.toISOString();
            const endIso = endWIB.toISOString();
            const [peralatanRes, laporanRes] = await Promise.all([
                supabase
                    .from('peralatan')
                    .select('id, nama, area, kategori, status_terkini')
                    .order('nama', { ascending: true }),
                supabase
                    .from('laporan')
                    .select('peralatan_id, created_at')
                    .eq('shift', currentShift)
                    .gte('created_at', startIso)
                    .lte('created_at', endIso),
            ]);
            if (!alive) return;
            if (peralatanRes.error) {
                console.error('Gagal fetch peralatan:', peralatanRes.error);
                setPeralatanData([]);
            } else {
                setPeralatanData((peralatanRes.data ?? []) as PeralatanRow[]);
            }
            if (laporanRes.error) {
                console.error('Gagal fetch laporan hari ini:', laporanRes.error);
                setLaporanHariIni([]);
            } else {
                setLaporanHariIni((laporanRes.data ?? []) as Array<{ peralatan_id: string; created_at: string }>);
            }
            setIsLoading(false);
        };
        fetchData();
        return () => {
            alive = false;
        };
    }, [isMounted, currentShift]);

    const laporanPeralatanIdSet = useMemo(() => {
        return new Set(laporanHariIni.map((l) => String(l.peralatan_id)));
    }, [laporanHariIni]);
    return (
        <div className="min-h-screen bg-slate-50">
            <Header
                title="Master Data"
                subtitle="Kelola data peralatan dan pegawai"
                shift={1}
                notifications={3}
            />
            <div className="flex flex-1 lg:grid-cols-[280px_1fr]">
                <SidebarDynamic />
                <main className="flex-1 lg:ml-64">
                    <div className="p-6 space-y-6">
                        {/* Tabs */}
                        <div className="border-b border-slate-200">
                            <nav className="flex space-x-8">
                                <button className="pb-4 px-1 border-b-2 border-blue-600 font-semibold text-blue-600 text-sm -mb-px">
                                    Peralatan
                                </button>
                                {/* <button className="pb-4 px-1 border-b-2 border-transparent text-slate-500 hover:text-slate-700 text-sm font-medium transition-colors -mb-px">
                                    Pegawai
                                </button>
                                <button className="pb-4 px-1 border-b-2 border-transparent text-slate-500 hover:text-slate-700 text-sm font-medium transition-colors -mb-px">
                                    Area
                                </button> */}
                            </nav>
                        </div>
                        {/* Peralatan Grid */}
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <h1 className="text-2xl font-bold text-slate-900">Daftar Peralatan</h1>
                                <button
                                    type="button"
                                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium shadow-sm"
                                >
                                    Tambah Baru
                                </button>
                            </div>
                            {isLoading ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                                    {Array.from({ length: 12 }).map((_, i) => (
                                        <div
                                            key={i}
                                            className="h-[140px] rounded-2xl bg-slate-50 border border-slate-200 animate-pulse"
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                                    {peralatanData.map((alat) => {
                                        // PENTING: bawa semua properti asli alat dengan spread
                                        const hasLaporanHariIni = laporanPeralatanIdSet.has(alat.id);

                                        const peralatanFinal = {
                                            ...alat,
                                            status:
                                                hasLaporanHariIni
                                                    ? ((alat.status_terkini ?? 'baik') as StatusKondisi)
                                                    : ('tidak_beroperasi' as const),
                                        };

                                        return (
                                            <PeralatanCard
                                                key={peralatanFinal.id}
                                                nama={peralatanFinal.nama}
                                                area={peralatanFinal.area}
                                                status={peralatanFinal.status}
                                            />
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

