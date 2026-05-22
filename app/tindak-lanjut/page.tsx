"use client"

import React, { useState } from 'react';
import { SidebarDynamic } from '@/components/sidebar-dynamic';
import { Header } from '@/components/header';
import { TindakLanjutDrawer } from '@/components/tindak-lanjut-drawer';
import { LaporanTable } from '@/components/laporan-table';
import { CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import type { StatusTindakLanjut } from '@/lib/types';
import useEngineerStats from './useEngineerStats';

export default function TindakLanjutPage() {
    const { tindakLanjutSelesai, tindakLanjutDalamProses, tindakLanjutPriority, shift } = useEngineerStats();

    // State untuk mengontrol Drawer (Panel Kanan)
    const [selectedLaporanId, setSelectedLaporanId] = useState<string | null>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);

    // State untuk mengontrol Filter Tabel
    const [statusFilter, setStatusFilter] = useState<StatusTindakLanjut | 'semua'>('semua');

    // Fungsi untuk menangkap aksi klik dari tabel dan membuka Drawer
    const handleBukaDrawer = (idLaporan: string) => {
        setSelectedLaporanId(idLaporan);
        setDrawerOpen(true);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">

            {/* Sidebar Kiri (Fixed) */}
            <SidebarDynamic />

            {/* Header Utama */}
            <Header
                title="Tindak Lanjut"
                subtitle="Laporan yang perlu penanganan"
                shift={shift}
                notifications={8}
            // (Note: Tanggal tidak perlu dikirim lagi karena Header sudah otomatis mengambil tanggal hari ini)
            />


            {/* KONTEN UTAMA: Diberi margin kiri agar tidak tertabrak Sidebar */}
            <main className="flex-1 lg:ml-64">
                <div className="p-6 space-y-6 max-w-7xl mx-auto">


                    {/* Stats Header (Kartu Ringkasan Atas) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white p-6 rounded-3xl shadow-lg shadow-emerald-500/20 transition-transform hover:-translate-y-1">
                            <CheckCircle className="w-10 h-10 opacity-90 mb-3" />
                            <div className="text-3xl font-extrabold tracking-tight">{tindakLanjutSelesai}</div>
                            <div className="opacity-90 font-medium text-sm mt-1 uppercase tracking-wider">Selesai</div>
                        </div>
                        <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-6 rounded-3xl shadow-lg shadow-amber-500/20 transition-transform hover:-translate-y-1">
                            <Clock className="w-10 h-10 opacity-90 mb-3" />
                            <div className="text-3xl font-extrabold tracking-tight">{tindakLanjutDalamProses}</div>
                            <div className="opacity-90 font-medium text-sm mt-1 uppercase tracking-wider">Dalam Proses</div>
                        </div>
                        <div className="bg-gradient-to-r from-red-500 to-rose-600 text-white p-6 rounded-3xl shadow-lg shadow-red-500/20 transition-transform hover:-translate-y-1">
                            <AlertTriangle className="w-10 h-10 opacity-90 mb-3" />
                            <div className="text-3xl font-extrabold tracking-tight">{tindakLanjutPriority}</div>
                            <div className="opacity-90 font-medium text-sm mt-1 uppercase tracking-wider">Priority</div>
                        </div>
                    </div>

                    {/* Area Filter & Table */}
                    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200">

                        {/* Bagian Filter */}
                        <div className="p-6 border-b border-slate-200 bg-slate-50/50">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900 mb-1">Prioritas Tindak Lanjut</h2>
                                    <p className="text-sm font-medium text-slate-500">Filter laporan berdasarkan status penanganannya</p>
                                </div>

                                {/* Dropdown Filter Status */}
                                <div className="w-full sm:w-64">
                                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">
                                        Filter Aksi
                                    </label>
                                    <div className="relative">
                                        <select
                                            className="w-full pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-semibold text-slate-700 shadow-sm outline-none appearance-none cursor-pointer transition-shadow"
                                            value={statusFilter}
                                            onChange={(e) => setStatusFilter(e.target.value as StatusTindakLanjut | 'semua')}
                                        >
                                            <option value="semua">Semua Laporan</option>
                                            <option value="menunggu">Menunggu / Belum Diproses</option>
                                            <option value="dalam_proses">Sedang Diproses</option>
                                            <option value="selesai">Selesai</option>
                                        </select>
                                        {/* Ikon panah bawah */}
                                        <svg className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Bagian Tabel (Memanggil LaporanTable) */}
                        <div className="overflow-x-auto">
                            <LaporanTable
                                shift={shift}
                                mode="engineer"

                                statusFilter={statusFilter}
                                onOpenTindakLanjut={handleBukaDrawer}
                            />
                        </div>
                    </div>

                </div>
            </main>

            {/* Panel Kanan (Drawer) yang akan muncul saat tombol di tabel diklik */}
            <TindakLanjutDrawer
                isOpen={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                laporanId={selectedLaporanId}
            />
        </div>
    );
}