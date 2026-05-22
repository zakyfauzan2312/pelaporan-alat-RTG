"use client";

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';


type Stats = {
    totalLaporan: number;
    alatRusak: number;
    kurangOptimal: number;
    tindakLanjutSelesai: number;
    tindakLanjutDalamProses: number;
    tindakLanjutPriority: number;

    // untuk chart distribusi kondisi alat
    kondisiBaik: number;
    kondisiKurang: number;
    kondisiRusak: number;
};


function safeGetSelectedShift(): number {
    if (typeof window === 'undefined') return 1;
    const savedShift = localStorage.getItem('selectedShift');
    const n = Number(savedShift);
    if (!Number.isNaN(n) && n > 0) return n;
    return 1;
}


export default function useEngineerStats() {
    const [shift] = useState<number>(() => safeGetSelectedShift());

    const [stats, setStats] = useState<Stats>({
        totalLaporan: 0,
        alatRusak: 0,
        kurangOptimal: 0,
        tindakLanjutSelesai: 0,
        tindakLanjutDalamProses: 0,
        tindakLanjutPriority: 0,

        kondisiBaik: 0,
        kondisiKurang: 0,
        kondisiRusak: 0,
    });







    useEffect(() => {
        let isMounted = true;


        const load = async () => {
            const { data, error } = await supabase
                .from('laporan')
                .select('status_kondisi,status_tindak_lanjut,shift')
                .eq('shift', shift);

            if (!isMounted) return;

            if (error) {
                console.error('Gagal fetch stats laporan:', error);

                return;
            }

            const rows = data ?? [];

            type Row = {
                status_kondisi?: string | null;
                status_tindak_lanjut?: string | null;
            };

            const typedRows = rows as Row[];

            const count = (pred: (r: Row) => boolean) =>
                typedRows.reduce((acc: number, r: Row) => acc + (pred(r) ? 1 : 0), 0);



            const totalLaporan = rows.length;
            const kondisiRusak = count((r) => r.status_kondisi === 'rusak');
            const kondisiKurang = count((r) => r.status_kondisi === 'kurang');
            const kondisiBaik = count((r) => r.status_kondisi === 'baik');

            const alatRusak = kondisiRusak;
            const kurangOptimal = kondisiKurang;
            const tindakLanjutSelesai = count((r) => r.status_tindak_lanjut === 'selesai');
            const tindakLanjutDalamProses = count((r) => r.status_tindak_lanjut === 'dalam_proses');

            // Priority versi sederhana: laporan dengan kondisi rusak/kurang
            const tindakLanjutPriority = count(
                (r) => r.status_kondisi === 'rusak' || r.status_kondisi === 'kurang'
            );

            setStats({
                totalLaporan,
                alatRusak,
                kurangOptimal,
                tindakLanjutSelesai,
                tindakLanjutDalamProses,
                tindakLanjutPriority,

                kondisiBaik,
                kondisiKurang,
                kondisiRusak,
            });

        };

        load();

        return () => {
            isMounted = false;
        };
    }, [shift]);

    return useMemo(() => ({ shift, ...stats }), [shift, stats]);
}

