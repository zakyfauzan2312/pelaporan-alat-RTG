"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { PeralatanCard } from '@/components/peralatan-card';
import type { StatusKondisi } from '@/lib/types';

type PeralatanRow = {
    id: string;
    nama: string;
    area: string;
    kategori: string | null;
    status_terkini: StatusKondisi | null;
};

export default function MasterPeralatanGrid() {
    const [peralatanData, setPeralatanData] = useState<PeralatanRow[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        let isMounted = true;
        const load = async () => {
            setIsLoading(true);
            const { data, error } = await supabase
                .from('peralatan')
                .select('id, nama, area, kategori, status_terkini')
                .order('nama', { ascending: true });
            if (!isMounted) return;
            if (error) {
                console.error('Gagal fetch peralatan:', error);
                setPeralatanData([]);
                setIsLoading(false);
                return;
            }
            setPeralatanData((data ?? []) as PeralatanRow[]);
            setIsLoading(false);
        };
        load();
        return () => {
            isMounted = false;
        };
    }, []);

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="h-[140px] rounded-2xl bg-slate-50 border border-slate-200 animate-pulse" />
                ))}
            </div>
        );
    }

    return (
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
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {peralatanData.map((peralatan) => (
                    <PeralatanCard
                        key={peralatan.id}
                        nama={peralatan.nama}
                        area={peralatan.area}
                        status={(peralatan.status_terkini ?? 'baik') as StatusKondisi}
                    />
                ))}
            </div>
        </div>
    );
}

