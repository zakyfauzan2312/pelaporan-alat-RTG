"use client";

import React, { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { TableSkeleton } from './ui/table-skeleton';
import type { Laporan, StatusKondisi, StatusTindakLanjut } from '@/lib/types';
import { supabase } from '@/lib/supabase';


type LaporanMode = 'operator' | 'engineer';
type StatusFilter = 'semua' | StatusTindakLanjut;

interface LaporanTableProps {
    shift?: number;
    mode?: LaporanMode;
    statusFilter?: StatusFilter;
    onOpenTindakLanjut?: (laporanId: string) => void;
    onOpenDetail?: (laporan: Laporan) => void;
}

export function LaporanTable({
    shift = 1,
    mode = 'operator',
    statusFilter = 'semua',
    onOpenTindakLanjut,
    onOpenDetail
}: LaporanTableProps) {
    const [filteredLaporan, setFilteredLaporan] = useState<Laporan[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true; // Cleanup untuk menghindari memory leak

        const loadData = async () => {
            setIsLoading(true);
            const { data, error } = await supabase
                .from('laporan')
                .select(`id, created_at, peralatan_id, pelapor_id, status_kondisi, catatan, shift, status_tindak_lanjut,
                        peralatan ( id, nama, area ), profiles(full_name)`)

                .eq('shift', shift)
                .order('created_at', { ascending: false })

            if (!isMounted) return;

            if (error) {
                setFilteredLaporan([]);
                setIsLoading(false);
                return;
            }

            type Row = {
                id: number;
                created_at: string;
                peralatan_id: string;
                pelapor_id: string;
                status_kondisi: 'baik' | 'kurang' | 'rusak';
                catatan: string | null;
                shift: number;
                status_tindak_lanjut: 'menunggu' | 'dalam_proses' | 'selesai';
                peralatan?: { id: string; nama: string; area: string } | null;
                profiles?: { full_name: string } | null;

            }

            const rows = (data ?? []) as unknown as Row[];

            const mapped: Laporan[] = rows
                .filter((row) => {
                    if (statusFilter === 'semua') return true;
                    return row.status_tindak_lanjut === statusFilter;
                })
                .map((row) => ({
                    id: String(row.id),
                    peralatanId: row.peralatan_id,
                    namaAlat: row.peralatan?.nama ?? '',
                    area: row.peralatan?.area ?? '',
                    shift: Number(row.shift),
                    status: row.status_kondisi,
                    catatan: row.catatan ?? '',
                    pelaporId: row.pelapor_id,
                    pelaporNama: row.profiles?.full_name ?? row.pelapor_id,
                    timestamp: row.created_at,
                    statusTindakLanjut: row.status_tindak_lanjut,
                    engineerNama: null,
                }));

            setFilteredLaporan(mapped);
            setIsLoading(false);
        };

        loadData();

        return () => { isMounted = false };
    }, [shift, statusFilter]); // useEffect akan dijalankan ulang SETIAP KALI shift atau statusFilter berubah

    const getStatusColor = (status: StatusKondisi) => {
        switch (status) {
            case 'baik': return 'baik';
            case 'kurang': return 'kurang';
            case 'rusak': return 'rusak';
            default: return 'default';
        }
    };

    if (isLoading) {
        return <TableSkeleton />;
    }

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-semibold text-slate-900">Laporan Masuk — Shift {shift}</h3>
                    {statusFilter !== 'semua' && (
                        <p className="text-xs font-medium text-blue-600 mt-1 uppercase tracking-wider">
                            Filter aktif: {statusFilter.replace('_', ' ')}
                        </p>
                    )}
                </div>
                <button
                    onClick={() => {
                        // Memaksa useEffect berjalan ulang dengan teknik toggle status ringan jika diperlukan,
                        // atau biarkan reload penuh:
                        window.location.reload();
                    }}
                    className="px-4 py-1.5 bg-white hover:bg-slate-50 text-slate-600 font-medium text-sm rounded-lg border border-slate-200 shadow-sm transition-colors"
                >
                    Refresh
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/80">
                            <th className="text-left p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Waktu</th>
                            <th className="text-left p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Pelapor</th>
                            <th className="text-left p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">Alat & Area</th>
                            <th className="text-left p-4 font-semibold text-slate-600 text-sm px-2">Shift</th>
                            <th className="text-left p-4 font-semibold text-slate-600 text-sm">Status</th>
                            <th className="text-left p-4 font-semibold text-slate-600 text-sm text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLaporan.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-8 text-center text-slate-500 font-medium">
                                    Tidak ada laporan untuk filter {statusFilter.replace('_', ' ')} pada Shift {shift}

                                </td>
                            </tr>
                        ) : (
                            filteredLaporan.map((laporan) => (
                                <tr
                                    key={laporan.id}
                                    className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors last:border-b-0 data-[status=rusak]:bg-red-50/30"
                                    data-status={laporan.status}
                                >
                                    <td className="p-4 whitespace-nowrap">
                                        <div className="font-medium text-slate-900">{new Date(laporan.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
                                        <div className="text-xs text-slate-500 font-medium">{new Date(laporan.timestamp).toLocaleDateString('id-ID')}</div>
                                    </td>
                                    <td className="p-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm">
                                                {laporan.pelaporNama.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-slate-900 text-sm">{laporan.pelaporNama || 'Operator Tidak Diketahui'}</div>
                                                <div className="text-xs text-slate-500 font-medium">Operator</div>

                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="font-bold text-slate-900 text-sm">{laporan.namaAlat}</div>
                                        <div className="text-xs text-slate-500 font-medium">{laporan.area}</div>
                                    </td>
                                    <td className="p-4 px-2">
                                        <Badge variant="shift" className="px-2 py-0.5 shadow-sm border border-slate-200 bg-white text-slate-700">
                                            S{laporan.shift}
                                        </Badge>
                                    </td>
                                    <td className="p-4">
                                        <Badge
                                            variant={getStatusColor(laporan.status)}
                                            pulse={laporan.status === 'rusak'}
                                            className="px-3 py-1 uppercase tracking-wider text-[10px] font-bold shadow-sm"
                                        >
                                            {laporan.status}
                                        </Badge>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className="flex justify-center">
                                            {mode === 'engineer' ? (
                                                laporan.status === 'baik' ? (
                                                    <span className="text-sm text-slate-400 italic">
                                                        Aman / Tidak perlu tindakan
                                                    </span>
                                                ) : laporan.status === 'kurang' ? (
                                                    <button
                                                        type="button"
                                                        // MENGGUNAKAN FUNGSI DARI PARENT, bukan dispatchEvent kustom
                                                        onClick={() => onOpenTindakLanjut ? onOpenTindakLanjut(laporan.id) : console.log('Fungsi onOpenTindakLanjut belum dikirim dari parent')}
                                                        className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 text-xs rounded-xl font-bold transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 whitespace-nowrap"
                                                    >
                                                        Proses Tindakan
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        // MENGGUNAKAN FUNGSI DARI PARENT, bukan dispatchEvent kustom
                                                        onClick={() => onOpenTindakLanjut ? onOpenTindakLanjut(laporan.id) : console.log('Fungsi onOpenTindakLanjut belum dikirim dari parent')}
                                                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs rounded-xl font-bold transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 whitespace-nowrap"
                                                    >
                                                        Proses Tindakan
                                                    </button>
                                                )
                                            ) : (
                                                <button
                                                    onClick={() => onOpenDetail?.(laporan)}
                                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs rounded-xl font-bold transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 whitespace-nowrap"
                                                >
                                                    Lihat Detail
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 bg-white border-t border-slate-200">
                <div className="flex items-center justify-between text-sm text-slate-600 font-medium">
                    <span>Menampilkan 1-{Math.min(6, filteredLaporan.length)} dari {filteredLaporan.length} laporan</span>
                    <div className="flex gap-2">
                        <button className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors">← Prev</button>
                        <span className="px-3 py-1.5 font-bold bg-slate-100 rounded-lg text-slate-700">1</span>
                        <button className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors">Next →</button>
                    </div>
                </div>
            </div>
        </div>
    );
}