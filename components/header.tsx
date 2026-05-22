"use client"

import React, { useState, useEffect } from 'react';

interface HeaderProps {
    title: string;
    subtitle: string;
    shift: number;
    date?: string;
    notifications: number;
    onMobileMenuToggle?: (open: boolean) => void;
    className?: string;
}

export function Header({
    title,
    subtitle,
    shift,
    date,
    notifications,
    onMobileMenuToggle,
    className = ''
}: HeaderProps) {
    const [currentShift, setCurrentShift] = useState<number>(shift);

    const getShiftByCurrentTime = () => {
        const hour = new Date().getHours();
        if (hour >= 8 && hour < 16) return 1; // Shift 1: 08.00 - 16.00
        if (hour >= 16 && hour <= 23) return 2; // Shift 2: 16.00 - 00.00
        return 3; // Shift 3: 00.00 - 08.00
    };

    // useEffect HANYA untuk mengambil shift yang tersimpan (atau fall back ke deteksi waktu saat ini)
    useEffect(() => {
        const savedShift = localStorage.getItem('selectedShift');

        // Jika sudah ada pilihan user, gunakan itu.
        if (savedShift) {
            Promise.resolve().then(() => {
                const parsed = Number(savedShift);
                if (Number.isFinite(parsed) && parsed > 0) setCurrentShift(parsed);
            });
            return;
        }

        // Kalau belum ada, set otomatis berdasarkan jam lokal dan simpan ke localStorage.
        const detectedShift = getShiftByCurrentTime();
        localStorage.setItem('selectedShift', String(detectedShift));
        Promise.resolve().then(() => setCurrentShift(detectedShift));
    }, []);


    const handleShiftChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newShift = Number(e.target.value);
        setCurrentShift(newShift);
        localStorage.setItem('selectedShift', newShift.toString());
    };

    // MEMBUAT TANGGAL SECARA LANGSUNG (Tanpa state)
    const options: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    };
    const todayFormatted = new Date().toLocaleDateString('id-ID', options);

    return (
        <header className={`bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 sticky top-0 z-20 shadow-sm transition-all duration-300 lg:ml-64 lg:w-[calc(100%-16rem)] ${className}`}>
            <div className="flex items-center justify-between gap-4">

                {/* Bagian Kiri: Breadcrumb & Judul */}
                <div className="flex flex-col justify-center">
                    <nav className="flex items-center text-xs font-medium text-slate-500 mb-1" aria-label="Breadcrumb">
                        <span>Dashboard</span>
                    </nav>
                    <div className="flex items-baseline gap-3">
                        <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight leading-none">{title}</h1>
                        <p className="text-sm text-slate-500 hidden sm:block">{subtitle}</p>
                    </div>
                </div>

                {/* Bagian Kanan: Shift, Tanggal, & Notif */}
                <div className="flex items-center gap-3 md:gap-5">

                    {/* Shift Selector */}
                    <div className="hidden md:flex relative items-center group">
                        <select
                            value={currentShift}
                            onChange={handleShiftChange}
                            className="appearance-none bg-blue-50 text-blue-700 border border-blue-100 pl-4 pr-9 py-1.5 rounded-full text-sm font-semibold shadow-sm cursor-pointer hover:bg-blue-100 transition-colors outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            <option value={1}>Shift 1: 08.00 - 16.00</option>
                            <option value={2}>Shift 2: 16.00 - 00.00</option>
                            <option value={3}>Shift 3: 00.00 - 08.00</option>
                        </select>
                        <svg className="w-4 h-4 text-blue-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-blue-800 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>

                    {/* TANGGAL LANGSUNG TAMPIL: Menggunakan suppressHydrationWarning */}
                    <div suppressHydrationWarning className="text-sm font-medium text-slate-500 hidden sm:block">
                        {date ?? todayFormatted}
                    </div>

                    {/* Pembatas vertikal */}
                    <div className="w-px h-6 bg-slate-200 hidden sm:block" />

                    {/* Notification Bell */}
                    <div className="relative p-2 rounded-full hover:bg-slate-100 cursor-pointer transition-colors">
                        <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        {notifications > 0 && (
                            <div className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full animate-pulse" />
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    {onMobileMenuToggle && (
                        <button
                            onClick={() => onMobileMenuToggle(true)}
                            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all focus:ring-2 focus:ring-slate-200"
                            aria-label="Buka menu sidebar"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}