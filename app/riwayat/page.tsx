"use client";

import { useEffect, useState } from 'react';
import { SidebarDynamic } from '@/components/sidebar-dynamic';
import { Header } from '@/components/header';
import { LaporanTable } from '@/components/laporan-table';
import { Download, Calendar, Filter } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Metrics = {
    totalSelesai: number;
    perluTindakan: number;
    onTimeResolutionRate: number; // percent 0-100
};

export default function RiwayatPage() {
    // 1. Inisialisasi State
    const [isMounted, setIsMounted] = useState(false);
    const [currentShift, setCurrentShift] = useState<number>(1);
    const [dateRange, setDateRange] = useState('30');
    const [statusFilter, setStatusFilter] = useState<'semua' | 'menunggu' | 'dalam_proses' | 'selesai'>('semua');
    const [metrics, setMetrics] = useState<Metrics>({
        totalSelesai: 0,
        perluTindakan: 0,
        onTimeResolutionRate: 0,
    });
    // 2. Hydration & LocalStorage Setup
    useEffect(() => {
        const savedShift = localStorage.getItem('selectedShift');
        if (savedShift) {
            setCurrentShift(parseInt(savedShift, 10));
        }
        setIsMounted(true);
    }, []);
    // 3. Fetch Data Stats
    useEffect(() => {
        if (!isMounted) return;
        let alive = true;
        const loadStats = async () => {
            const { data, error } = await supabase
                .from('laporan')
                .select('status_tindak_lanjut, status_kondisi')
                .eq('shift', currentShift);
            if (!alive) return;
            if (error) {
                console.error('Gagal fetch stats riwayat:', error);
                setMetrics({ totalSelesai: 0, perluTindakan: 0, onTimeResolutionRate: 0 });
                return;
            }
            const rows = data ?? [];
            const total = rows.length;
            const totalSelesai = rows.reduce(
                (acc, r) => acc + (r.status_tindak_lanjut === 'selesai' ? 1 : 0),
                0
            );
            const perluTindakan = rows.reduce(
                (acc, r) => {
                    const isPending = r.status_tindak_lanjut === 'menunggu' || r.status_tindak_lanjut === 'dalam_proses'
                    const isBroken = r.status_kondisi === 'kurang' || r.status_kondisi === 'rusak'
                    return acc + (isPending && isBroken ? 1 : 0)
                },
                0
            );
            const onTimeResolutionRate = total > 0 ? Math.round((totalSelesai / total) * 100 * 10) / 10 : 0;

            setMetrics({
                totalSelesai,
                perluTindakan,
                onTimeResolutionRate,
            });
        };
        loadStats();
        return () => {
            alive = false;
        };
    }, [currentShift, dateRange, isMounted]);
    // 4. Mencegah Render Berantakan Saat Server/Client Mismatch
    if (!isMounted) {
        return null; // Tampilan kosong 1 milidetik sebelum client siap
    }
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <SidebarDynamic />
            <Header
                title="Riwayat & Audit"
                subtitle="Laporan lengkap dengan export"
                shift={currentShift}
                notifications={1}
            />
            <main className="flex-1 lg:ml-64">
                <div className="p-6 space-y-6">
                    {/* Header Controls */}
                    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-slate-900">Riwayat Laporan</h1>
                            <div className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-100 text-sm rounded-full font-semibold shadow-sm">
                                {metrics.totalSelesai.toLocaleString('id-ID')} Laporan
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-slate-200 shadow-sm transition-colors hover:border-blue-300">
                                <Calendar className="w-4 h-4 text-slate-500" />
                                <select
                                    value={dateRange}
                                    onChange={(e) => setDateRange(e.target.value)}
                                    className="text-sm font-medium text-slate-700 border-0 bg-transparent focus:ring-0 p-0 cursor-pointer outline-none"
                                >
                                    <option value="7">7 Hari Terakhir</option>
                                    <option value="30">30 Hari Terakhir</option>
                                    <option value="90">90 Hari Terakhir</option>
                                    <option value="all">Semua Waktu</option>
                                </select>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-slate-200 shadow-sm transition-colors hover:border-blue-300">
                                <Filter className="w-4 h-4 text-slate-500" />
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                                    className="text-sm font-medium text-slate-700 border-0 bg-transparent focus:ring-0 p-0 cursor-pointer outline-none"
                                >
                                    <option value="semua">Semua</option>
                                    <option value="menunggu">Menunggu</option>
                                    <option value="dalam_proses">Dalam Proses</option>
                                    <option value="selesai">Selesai</option>
                                </select>
                            </div>
                            <div className="flex gap-2 ml-auto xl:ml-2">
                                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold text-sm shadow-sm transition-all hover:border-slate-300 hover:-translate-y-0.5 whitespace-nowrap">
                                    <Download className="w-4 h-4 text-emerald-600" />
                                    CSV
                                </button>
                                <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 whitespace-nowrap">
                                    <Download className="w-4 h-4" />
                                    PDF
                                </button>
                            </div>
                        </div>
                    </div>
                    {/* Table Area */}
                    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200">
                        <div className="overflow-x-auto">
                            <LaporanTable shift={currentShift} mode="operator" statusFilter={statusFilter} />
                        </div>
                    </div>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center transition-transform hover:-translate-y-1">
                            <div className="text-3xl font-extrabold text-emerald-600 tracking-tight">
                                {metrics.totalSelesai.toLocaleString('id-ID')}
                            </div>
                            <div className="text-sm font-medium text-slate-500 mt-1 uppercase tracking-wider">Total Laporan Selesai</div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center transition-transform hover:-translate-y-1">
                            <div className="text-3xl font-extrabold text-amber-600 tracking-tight">
                                {metrics.perluTindakan.toLocaleString('id-ID')}
                            </div>
                            <div className="text-sm font-medium text-slate-500 mt-1 uppercase tracking-wider">Laporan Perlu Tindakan</div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center transition-transform hover:-translate-y-1">
                            <div className="text-3xl font-extrabold text-blue-600 tracking-tight">
                                {`${metrics.onTimeResolutionRate}%`}
                            </div>
                            <div className="text-sm font-medium text-slate-500 mt-1 uppercase tracking-wider">On-Time Resolution Rate</div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}