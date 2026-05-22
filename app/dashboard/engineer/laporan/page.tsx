"use client"

import { LaporanTable } from '@/components/laporan-table';
import { Header } from '@/components/header';
import { SidebarDynamic } from '@/components/sidebar-dynamic';
import { Download, Calendar, Filter, Search } from 'lucide-react';

export default function EngineerLaporanPage() {
    // Route ini sengaja dinonaktifkan: untuk Engineer, menu “Daftar Laporan”
    // dipindahkan ke “Tindak Lanjut”.

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <SidebarDynamic />

            <Header
                title="Laporan Engineer"
                subtitle="Hanya laporan yang perlu ditindaklanjuti"
                shift={1}
                notifications={2}
            />

            <main className="flex-1 overflow-y-auto lg:ml-64">
                <div className="p-6 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-slate-900">Daftar Laporan Tindak Lanjut</h1>
                            <div className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-100 text-sm rounded-full font-semibold shadow-sm">
                                19 Perlu Tindakan
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {/* Search */}
                            <div className="relative flex-1 sm:flex-none">
                                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    placeholder="Cari laporan..."
                                    className="pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white shadow-sm w-full sm:w-72 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow text-sm"
                                />
                            </div>

                            {/* Filter */}
                            <button
                                className="p-2.5 border border-slate-200 text-slate-500 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 rounded-xl bg-white shadow-sm transition-colors"
                                title="Filter Laporan"
                            >
                                <Filter className="w-5 h-5" />
                            </button>

                            {/* Export */}
                            <button className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 whitespace-nowrap">
                                <Download className="w-4 h-4" />
                                Export
                            </button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200">
                        <div className="overflow-x-auto">
                            {/* sementara masih pakai LaporanTable yang sama */}
                            <div className="p-10 text-center text-slate-500">
                                Halaman ini tidak digunakan untuk Engineer.
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="text-sm font-medium text-slate-500">Shift Aktif</div>
                            <div className="text-xl font-extrabold text-blue-700 mt-1">Shift 1</div>
                        </div>
                        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="text-sm font-medium text-slate-500">Tanggal</div>
                            <div className="text-xl font-extrabold text-slate-900 mt-1">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
                        </div>
                        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="text-sm font-medium text-slate-500">Catatan</div>
                            <div className="text-xs text-slate-600 mt-1 flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-slate-400" /> Prioritaskan laporan dengan status rusak/kurang.
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

