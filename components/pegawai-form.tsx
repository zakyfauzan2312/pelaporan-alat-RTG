"use client";

import React, { useState, useMemo } from 'react';
import { PeralatanCard } from './peralatan-card';
import { mockPeralatan, mockUser } from '@/lib/mock-data';
import { Badge } from './ui/badge';
import type { Peralatan, StatusKondisi } from '@/lib/types';


interface FormState {
    [key: string]: {
        status: 'baik' | 'kurang' | 'rusak';
        catatan: string;
        foto?: File;
    };
}

export default function PegawaiForm() {
    const [formState, setFormState] = useState<FormState>({});
    const [currentShift, setCurrentShift] = useState(1);
    const [progress, setProgress] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const groupedPeralatan = React.useMemo(() => {
        // Group by area
        return mockPeralatan.reduce((acc, item) => {
            (acc[item.area] ||= []).push(item);
            return acc;
        }, {} as Record<string, Peralatan[]>);
    }, []);

    const computedProgress = (() => {
        const totalAlat = mockPeralatan.length;
        const completed = Object.keys(formState).length;
        return totalAlat === 0 ? 0 : Math.round((completed / totalAlat) * 100);
    })();

    const progressValue = computedProgress;


    const handleUpdate = (id: string, status: string, catatan: string, foto?: File) => {
        setFormState(prev => ({
            ...prev,
            [id]: {
                status: status === 'baik' || status === 'kurang' || status === 'rusak' ? status : 'baik',
                catatan,
                foto,
            },
        }));
    };

    const handleSubmit = () => {
        // Mock submit
        setIsSubmitted(true);
        setTimeout(() => setIsSubmitted(false), 2000);
    };

    const isComplete = Object.keys(formState).length === mockPeralatan.length;

    const shiftOptions = [
        { value: 1, label: 'Shift 1: 06.00–14.00', color: 'blue' },
        { value: 2, label: 'Shift 2: 14.00–22.00', color: 'purple' },
        { value: 3, label: 'Shift 3: 22.00–06.00', color: 'slate' },
    ];

    if (isSubmitted) {
        return (
            <div className="max-w-sm mx-auto bg-white rounded-3xl shadow-2xl p-8 text-center min-h-screen flex flex-col items-center justify-center space-y-6">
                <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto shadow-lg">
                    ✓
                </div>
                <h1 className="text-2xl font-bold text-slate-900">Laporan Terkirim!</h1>
                <p className="text-slate-600">Terima kasih {mockUser.pegawai.nama}. Laporan Shift {currentShift} berhasil dikirim.</p>
                <button
                    onClick={() => window.location.reload()}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl text-lg font-semibold shadow-lg"
                >
                    Laporan Baru
                </button>
            </div>
        );
    }


    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 p-4 pb-24 max-w-sm mx-auto w-full">
            {/* Sticky Header */}
            <header className="sticky top-0 bg-white border-b border-slate-200 px-4 py-4 z-20 shadow-sm backdrop-blur-sm">
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="font-semibold text-slate-900">Halo, {mockUser.pegawai.nama} 👋</div>
                            <div className="text-xs text-slate-500">{mockUser.pegawai.id} · {mockUser.pegawai.area}</div>
                        </div>
                        <div className="w-6 h-6 bg-slate-200 rounded-full animate-pulse-dot" />
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <div className="text-xs text-slate-500 mb-1">Shift Aktif</div>
                            <select
                                value={currentShift}
                                onChange={(e) => setCurrentShift(Number(e.target.value))}
                                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg"
                            >
                                {shiftOptions.map(shift => (
                                    <option key={shift.value} value={shift.value}>{shift.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="text-xs text-slate-500 ml-3">{new Date().toLocaleDateString('id-ID', { weekday: 'long' })}</div>
                    </div>
                </div>
            </header>

            {/* Progress Bar */}
            <div className="sticky top-[200px] z-10 bg-white px-4 py-3 rounded-2xl border border-slate-200 shadow-sm mb-4 backdrop-blur-sm">
                <div className="flex items-center justify-between text-sm mb-2">
                    <span>Laporan Shift {currentShift}: {Object.keys(formState).length} dari {mockPeralatan.length} alat</span>
                    <span className="font-semibold text-slate-900">{progress}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full shadow-sm transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Alat List by Area */}
            <div className="space-y-6">
                {Object.entries(groupedPeralatan).map(([area, alatList]) => (
                    <div key={area}>
                        <div className="flex items-center gap-2 mb-4 px-1">
                            <div className="w-1 h-6 bg-slate-400 rounded-full" />
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                {area}
                            </span>
                        </div>
                        <div className="space-y-3">
                            {alatList.map((alat, idx) => (
                                <PeralatanCard
                                    key={alat.id}
                                    nama={alat.nama}
                                    area={alat.area}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* FAB */}
            <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
                <button
                    onClick={handleSubmit}
                    disabled={!isComplete}
                    className={`
            w-80 py-4 rounded-2xl text-base font-semibold shadow-2xl shadow-blue-200/50
            transition-all duration-300 hover:shadow-3xl active:scale-95
            ${isComplete
                            ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }
          `}
                >
                    📤 Kirim Laporan Shift {currentShift}
                </button>
            </div>

            {/* Tooltip for disabled */}
            {!isComplete && (
                <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white px-4 py-2 rounded-xl text-xs shadow-lg z-40 whitespace-nowrap">
                    Lengkapi semua alat terlebih dahulu
                </div>
            )}

            {/* Summary Bar */}
            {Object.keys(formState).length > 0 && (
                <div className="fixed bottom-28 left-4 right-4 bg-slate-50 rounded-2xl px-4 py-3 border border-slate-200 shadow-lg z-30 backdrop-blur-sm">
                    <div className="flex items-center gap-4 text-xs">
                        <Badge variant="baik">✅ Baik: 6</Badge>
                        <Badge variant="kurang">⚠️ Kurang: 1</Badge>
                        <Badge variant="rusak">🔴 Rusak: 1</Badge>
                        <Badge variant="default">○ Belum: 4</Badge>
                    </div>
                </div>
            )}
        </div>
    );
}

