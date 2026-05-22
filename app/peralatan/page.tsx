"use client"

import { PeralatanCard } from '@/components/peralatan-card';
import { Sidebar } from '@/components/sidebar';
import { Header } from '@/components/header';
import { Search, Filter, Plus } from 'lucide-react';

const mockPeralatan = [
    { id: '1', nama: 'Crane STS 01', area: 'Container Terminal 1', status: 'baik', lastCheck: '2025-05-12' },
    { id: '2', nama: 'Crane STS 02', area: 'Container Terminal 2', status: 'kurang', lastCheck: '2025-05-11' },
    { id: '3', nama: 'RTG 05', area: 'Stackyard A', status: 'rusak', lastCheck: '2025-05-10' },
    { id: '4', nama: 'Forklift FL-12', area: 'Cold Storage', status: 'baik', lastCheck: '2025-05-12' },
    { id: '5', nama: 'Reach Stacker RS-03', area: 'Reefer Terminal', status: 'baik', lastCheck: '2025-05-12' },
    { id: '6', nama: 'Toploader TL-08', area: 'Bulk Terminal', status: 'kurang', lastCheck: '2025-05-11' },
];
export default function PeralatanPage() {
    return (
        <div className="min-h-screen bg-slate-50">
            <Header
                title="Master Peralatan"
                subtitle="Daftar semua peralatan dan kondisi terkini"
                shift={1}
                notifications={2}
            />
            <div className="flex flex-1 lg:grid-cols-[280px_1fr]">
                <Sidebar />
                <main className="flex-1 overflow-y-auto lg:order-last">
                    <div className="p-6 space-y-6">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold text-slate-900">Peralatan</h1>
                                <div className="px-3 py-1 bg-slate-100 text-slate-800 text-sm rounded-full font-medium">
                                    156 Peralatan
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        placeholder="Cari peralatan..."
                                        className="pl-10 pr-4 py-2 border border-slate-200 rounded-xl bg-white shadow-sm w-full sm:w-72 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                                <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl">
                                    <Filter className="w-4 h-4" />
                                </button>
                                <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium shadow-sm">
                                    <Plus className="w-4 h-4" />
                                    Tambah Peralatan
                                </button>
                            </div>
                        </div>
                        {/* Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                            {mockPeralatan.map((peralatan) => (
                                <PeralatanCard
                                    key={peralatan.id}
                                    nama={peralatan.nama}
                                    area={peralatan.area}
                                    status={peralatan.status as 'baik' | 'kurang' | 'rusak'}
                                />
                            ))}
                        </div>
                        {/* Stats Row */}
                        <div className="grid grid-cols-3 gap-6 text-sm">
                            <div className="text-center p-4 bg-white rounded-xl border border-slate-200">
                                <div className="text-2xl font-bold text-emerald-600">142</div>
                                <div className="text-slate-600 mt-1">Baik</div>
                            </div>
                            <div className="text-center p-4 bg-white rounded-xl border border-slate-200">
                                <div className="text-2xl font-bold text-amber-600">12</div>
                                <div className="text-slate-600 mt-1">Kurang Optimal</div>
                            </div>
                            <div className="text-center p-4 bg-white rounded-xl border border-slate-200">
                                <div className="text-2xl font-bold text-red-600">2</div>
                                <div className="text-slate-600 mt-1">Rusak</div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

