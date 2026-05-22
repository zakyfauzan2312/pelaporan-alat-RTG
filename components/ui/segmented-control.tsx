"use client";

import React from 'react';
import type { StatusKondisi } from '@/lib/types';

interface SegmentedControlProps {
    value: StatusKondisi;
    onChange: (value: StatusKondisi) => void;
    className?: string;
}

const statusLabels: Record<StatusKondisi, string> = {
    baik: 'BAIK',
    kurang: 'KURANG',
    rusak: 'RUSAK',
};

const statusColors: Record<StatusKondisi, string> = {
    baik: 'bg-emerald-500 hover:bg-emerald-600 text-white',
    kurang: 'bg-amber-400 hover:bg-amber-500 text-white',
    rusak: 'bg-red-500 hover:bg-red-600 text-white',
};

export function SegmentedControl({
    value,
    onChange,
    className = ''
}: SegmentedControlProps) {
    const statuses: StatusKondisi[] = ['baik', 'kurang', 'rusak'];

    return (
        <div className={`flex rounded-xl p-1 border-2 border-slate-200 bg-white shadow-sm overflow-hidden ${className}`}>
            {statuses.map((status) => {
                const isActive = value === status;
                return (
                    <button
                        key={status}
                        className={`
              flex-1 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all duration-200
              relative
              ${isActive ? statusColors[status] : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}
              ${isActive ? 'shadow-md' : ''}
            `}
                        onClick={() => onChange(status)}
                    >
                        <span className="relative z-10">{statusLabels[status]}</span>
                    </button>
                );
            })}
        </div>
    );
}

