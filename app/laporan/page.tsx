"use client"

import { LaporanTable } from '@/components/laporan-table';
import { OperatorSidebar } from '@/components/operator-sidebar';
import { Header } from '@/components/header';
import { Search, Filter } from 'lucide-react';
import { LaporanDetailDrawer } from '@/components/laporan-detail-drawer';
import { useEffect, useState } from 'react';

export default function LaporanPage() {
    const [currentShift, setCurrentShift] = useState(1);
    const [selectedLaporanId, setSelectedLaporanId] = useState<string | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    useEffect(() => {
        const savedShift = localStorage.getItem('selectedShift');
        if (!savedShift) return;

        const n = Number(savedShift);
        if (!Number.isNaN(n) && n > 0) {
            Promise.resolve().then(() => setCurrentShift(n));
        }
    }, []);
    return (
        // Mengubah root container menjadi flex flex-col
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Sidebar: gunakan mode mobile collapsible supaya hamburger bisa dipakai */}
            <OperatorSidebar />
            <Header
                title="Daftar Laporan"
                subtitle="Semua laporan dari seluruh shift"
                shift={currentShift}
                notifications={5}
            />
            {/* KONTEN UTAMA: Menambahkan lg:ml-64 agar didorong ke kanan */}
            <main className="flex-1 overflow-y-auto lg:ml-64">
                <div className="p-6 space-y-6">
                    {/* Header Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-slate-900">Semua Laporan</h1>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Input Pencarian */}
                            <div className="relative flex-1 sm:flex-none">
                                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    placeholder="Cari laporan..."
                                    className="pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white shadow-sm w-full sm:w-72 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow text-sm"
                                />
                            </div>
                            {/* Tombol Filter */}
                            <button className="p-2.5 border border-slate-200 text-slate-500 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 rounded-xl bg-white shadow-sm transition-colors" title="Filter Laporan">
                                <Filter className="w-5 h-5" />
                            </button>

                        </div>
                    </div>

                    {/* Table Container */}
                    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200">
                        {/* Wrapper overflow-x-auto agar tabel responsif di layar kecil */}
                        <div className="overflow-x-auto">
                            <LaporanTable
                                mode="operator"
                                shift={currentShift}
                                onOpenDetail={(row) => {
                                    setSelectedLaporanId(row.id)
                                    setIsDetailOpen(true)
                                }}
                            />
                        </div>
                    </div>

                </div>
            </main>

            <LaporanDetailDrawer
                isOpen={isDetailOpen}
                onClose={() => {
                    setIsDetailOpen(false)
                }}
                laporanId={selectedLaporanId}
            />
        </div>
    );
}
