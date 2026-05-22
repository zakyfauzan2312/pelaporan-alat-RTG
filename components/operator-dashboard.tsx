"use client";

import React, { useEffect, useState } from 'react';

import { MetricCard } from './ui/metric-card';

import { OperatorSidebar } from './operator-sidebar';
import { Header } from './header';
import { LaporanTable } from './laporan-table';
import { TindakLanjutDrawer } from './tindak-lanjut-drawer';
import OperatorChecklist from './operator-checklist';
import { FileText, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';



export default function OperatorDashboard() {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [selectedLaporanId, setSelectedLaporanId] = useState<string | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleMobileMenuToggle = (open: boolean) => {
        setMobileMenuOpen(open);
    };

    const handleTindakLanjut = (laporanId: string) => {
        setSelectedLaporanId(laporanId);
        setDrawerOpen(true);
    };

    const handleQuickReport = (status: string) => {
        // Mock form laporan
        console.log('Laporan baru:', { status, timestamp: new Date().toLocaleString() });
        alert(`Laporan ${status} berhasil disubmit!`);
    };

    const [totalHariIni, setTotalHariIni] = useState(0);
    const [totalMenunggu, setTotalMenunggu] = useState(0);
    const [totalSelesai, setTotalSelesai] = useState(0);

    useEffect(() => {
        let isMounted = true;

        const load = async () => {
            try {
                const now = new Date();

                const startLocal = new Date(now);
                startLocal.setHours(0, 0, 0, 0);

                const endLocal = new Date(now);
                endLocal.setHours(23, 59, 59, 999);

                const startUtcIso = startLocal.toISOString();
                const endUtcIso = endLocal.toISOString();

                const { data, error } = await supabase
                    .from('laporan')
                    .select('status_tindak_lanjut')
                    .gte('created_at', startUtcIso)
                    .lte('created_at', endUtcIso);

                if (!isMounted) return;
                if (error) {
                    setTotalHariIni(0);
                    setTotalMenunggu(0);
                    setTotalSelesai(0);
                    return;
                }
                const rows = data ?? [];
                type Row = { status_tindak_lanjut: 'menunggu' | 'dalam_proses' | 'selesai' | null };
                const typedRows = rows as Row[];
                const total = typedRows.length;
                const menunggu = typedRows.filter((r) => r.status_tindak_lanjut === 'menunggu').length;
                const selesai = typedRows.filter((r) => r.status_tindak_lanjut === 'selesai').length;


                setTotalHariIni(total);
                setTotalMenunggu(menunggu);
                setTotalSelesai(selesai);
            } catch {
                if (!isMounted) return;
                setTotalHariIni(0);
                setTotalMenunggu(0);
                setTotalSelesai(0);
            }
        };
        load();
        return () => {
            isMounted = false;
        };
    }, []);
    const metrics = [
        {
            title: 'Laporan Hari Ini',
            value: totalHariIni,
            subInfo: 'Laporan saya',
            color: 'slate' as const,
        },
        {
            title: 'Menunggu Persetujuan',
            value: totalMenunggu,
            subInfo: 'Butuh review engineer',
            color: 'amber' as const,
        },
        {
            title: 'Selesai',
            value: totalSelesai,
            subInfo: 'Tuntas',
            color: 'emerald' as const,
        },
    ];
    return (
        // Mengubah container utama menjadi flex flex-col
        <div className="min-h-screen bg-slate-50 flex flex-col">

            {/* Sidebar Operator (Fixed position) */}
            <OperatorSidebar
                isOpen={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
            />
            <Header
                title="Dashboard Operator"
                subtitle="Checklist harian & ringkasan laporan"
                shift={1}
                notifications={1}
                onMobileMenuToggle={handleMobileMenuToggle}
            />
            {/* KONTEN UTAMA: Disederhanakan dan ditambah lg:ml-64 */}
            <main className="flex-1 lg:ml-64">
                <div className="p-6 space-y-8">

                    {/* Simple metrics for operator */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {metrics.map((metric, index) => (
                            <MetricCard
                                key={`op-metric-${index}`}
                                {...metric}
                            />
                        ))}
                    </div>
                    {/* Checklist section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
                        <OperatorChecklist />
                    </div>
                    {/* Operator quick report section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
                        <h2 className="text-xl font-bold text-slate-900 mb-6">Laporan Cepat</h2>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                            <div
                                onClick={() => handleQuickReport('Alat Rusak')}
                                className="border-2 border-dashed border-slate-300 bg-slate-50/50 rounded-2xl p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group"
                            >
                                <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4 group-hover:text-blue-500 group-hover:scale-110 transition-all" />
                                <h3 className="font-bold text-slate-900 mb-2">Alat Rusak</h3>
                                <p className="text-sm text-slate-500">Laporkan kerusakan peralatan</p>
                            </div>

                            <div
                                onClick={() => handleQuickReport('Kurang Optimal')}
                                className="border-2 border-dashed border-slate-300 bg-slate-50/50 rounded-2xl p-8 text-center hover:border-amber-400 hover:bg-amber-50 transition-all cursor-pointer group"
                            >
                                <AlertTriangle className="w-12 h-12 text-slate-400 mx-auto mb-4 group-hover:text-amber-500 group-hover:scale-110 transition-all" />
                                <h3 className="font-bold text-slate-900 mb-2">Kurang Optimal</h3>
                                <p className="text-sm text-slate-500">Kondisi perlu perbaikan</p>
                            </div>

                            <div
                                onClick={() => handleQuickReport('Baik')}
                                className="border-2 border-dashed border-slate-300 bg-slate-50/50 rounded-2xl p-8 text-center hover:border-emerald-400 hover:bg-emerald-50 transition-all cursor-pointer group"
                            >
                                <CheckCircle2 className="w-12 h-12 text-slate-400 mx-auto mb-4 group-hover:text-emerald-500 group-hover:scale-110 transition-all" />
                                <h3 className="font-bold text-slate-900 mb-2">Baik</h3>
                                <p className="text-sm text-slate-500">Semua normal</p>
                            </div>

                        </div>
                    </div>

                    {/* My reports table */}
                    {/* <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-200">
                            <h2 className="text-xl font-bold text-slate-900">Laporan Saya</h2>
                            <p className="text-sm text-slate-500 mt-1">Daftar laporan yang Anda buat hari ini</p>
                        </div>
                        <div className="overflow-x-auto">
                            <LaporanTable shift={1} />
                        </div>
                    </div> */}

                </div>
            </main>

            <TindakLanjutDrawer
                isOpen={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                laporanId={selectedLaporanId}
            />
        </div>
    );
}