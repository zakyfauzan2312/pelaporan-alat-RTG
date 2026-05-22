"use client";

import React, { useEffect, useMemo, useState } from 'react';

import { MetricCard } from './ui/metric-card';
import { SidebarDynamic } from './sidebar-dynamic';
import { Header } from './header';
import { LaporanTable } from './laporan-table';
import { TindakLanjutDrawer } from './tindak-lanjut-drawer';
import { BarChart3 } from 'lucide-react';
import useEngineerStats from '@/app/tindak-lanjut/useEngineerStats';

export default function EngineerDashboard() {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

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

    const {
        shift,
        totalLaporan,
        alatRusak,
        kurangOptimal,
        tindakLanjutSelesai,
        kondisiBaik,
        kondisiKurang,
        kondisiRusak,
    } = useEngineerStats();

    const completionPercent = useMemo(() => {
        return totalLaporan > 0
            ? Math.round((tindakLanjutSelesai / totalLaporan) * 100)
            : 0;
    }, [tindakLanjutSelesai, totalLaporan]);

    // Avoid hydration mismatch: render stable initial UI before localStorage-based shift is available.
    const safeShift = isMounted ? shift : 1;

    const metrics = useMemo(() => {
        return [
            {
                title: 'Total Laporan',
                value: totalLaporan,
                subInfo: `Shift ${safeShift}`,
                color: 'slate' as const,
            },
            {
                title: 'Alat Rusak',
                value: alatRusak,
                subInfo: 'Perlu Tindakan Segera',
                color: 'red' as const,
            },
            {
                title: 'Kurang Optimal',
                value: kurangOptimal,
                subInfo: 'Perlu dipantau',
                color: 'amber' as const,
            },
            {
                title: 'Tindak Lanjut Selesai',
                value: tindakLanjutSelesai,
                subInfo: `${completionPercent}% selesai`,
                color: 'emerald' as const,
                progress: completionPercent,
            },
        ];
    }, [alatRusak, completionPercent, kurangOptimal, safeShift, tindakLanjutSelesai, totalLaporan]);

    const chartData = useMemo(() => {
        const totalKondisi = Math.max(1, kondisiBaik + kondisiKurang + kondisiRusak);

        return [
            {
                name: 'Kondisi Baik',
                value: kondisiBaik,
                percentage: Math.round((kondisiBaik / totalKondisi) * 100),
                color: 'bg-emerald-500',
            },
            {
                name: 'Kurang Optimal',
                value: kondisiKurang,
                percentage: Math.round((kondisiKurang / totalKondisi) * 100),
                color: 'bg-amber-500',
            },
            {
                name: 'Rusak',
                value: kondisiRusak,
                percentage: Math.round((kondisiRusak / totalKondisi) * 100),
                color: 'bg-red-500',
            },
        ];
    }, [kondisiBaik, kondisiKurang, kondisiRusak]);

    // Keep hook call order stable; only gating rendering.
    if (!isMounted) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                {/* Minimal skeleton to keep server/client HTML consistent */}
                <div className="p-6 space-y-6 max-w-7xl mx-auto w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div
                                key={i}
                                className="h-[110px] rounded-2xl bg-white border border-slate-200 animate-pulse"
                            />
                        ))}
                    </div>
                    <div className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse h-[240px]" />
                    <div className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse h-[320px]" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <SidebarDynamic
                isOpen={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
            />

            <Header
                title="Dashboard Monitoring"
                subtitle=""
                shift={1}
                notifications={3}
                onMobileMenuToggle={handleMobileMenuToggle}
            />

            <main className="flex-1 lg:ml-64">
                <div className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                        {metrics.map((metric, index) => (
                            <div
                                key={`metric-${index}`}
                                className="animate-slide-in-right fill-mode-both"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <MetricCard
                                    {...metric}
                                    className="h-full glass-card kpi-gradient shadow-sm border border-slate-200 hover:shadow-lg hover:-translate-y-1 hover:border-blue-300 transition-all duration-300"
                                />
                            </div>
                        ))}
                    </div>

                    <div
                        className="animate-slide-in-right fill-mode-both"
                        style={{ animationDelay: '400ms' }}
                    >
                        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200">
                            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                                    <BarChart3 className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">Distribusi Kondisi Alat</h2>
                                    <p className="text-sm text-slate-500">Total 24 peralatan yang dicek hari ini</p>
                                </div>
                            </div>

                            <div className="space-y-5">
                                {chartData.map((item, index) => (
                                    <div key={index} className="group">
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="font-semibold text-slate-700 flex items-center gap-2">
                                                <span className={`w-3 h-3 rounded-full shadow-sm ${item.color}`}></span>
                                                {item.name}
                                            </span>
                                            <span className="font-bold text-slate-900">
                                                {item.value} <span className="text-slate-400 font-medium ml-1">({item.percentage}%)</span>
                                            </span>
                                        </div>

                                        <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden border border-slate-200/50">
                                            <div
                                                className={`h-full rounded-full transition-all duration-1000 ease-out ${item.color}`}
                                                style={{
                                                    width: `${item.percentage}%`,
                                                    animation: 'growWidth 1.5s ease-out forwards',
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div
                        className="animate-slide-in-right fill-mode-both"
                        style={{ animationDelay: '500ms' }}
                    >
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="p-6 border-b border-slate-200 bg-slate-50/50">
                                <h2 className="text-xl font-bold text-slate-900">Daftar Laporan Terkini</h2>
                                <p className="text-sm text-slate-500 mt-1">Pantau dan tindak lanjuti laporan dari operator</p>
                            </div>
                            <div className="overflow-x-auto">
                                <LaporanTable shift={shift} mode="engineer" onOpenTindakLanjut={handleTindakLanjut} />
                            </div>
                        </div>
                    </div>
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

