"use client"

import React, { useState } from 'react';
import { Badge } from './ui/badge';
import type { StatusKondisi } from '@/lib/types';

type StatusCard = StatusKondisi | 'tidak_beroperasi';

interface PeralatanCardProps {
    nama: string;
    area: string;
    status?: StatusCard;
}

export function PeralatanCard({ nama, area, status = 'baik' }: PeralatanCardProps) {
    const [isHovered, setIsHovered] = useState(false);
    const isInactive = status === 'tidak_beroperasi';

    const getStatusClass = () => {
        switch (status) {
            case 'baik':
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'kurang':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'rusak':
                return 'bg-red-100 text-red-800 border-red-200 animate-pulse';
            case 'tidak_beroperasi':
                // Badge tetap abu-abu
                return 'bg-slate-100 text-slate-500 border-slate-200';
            default:
                return 'bg-slate-100 text-slate-800 border-slate-200';
        }
    };

    return (
        <div
            className="group relative h-full"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div
                className={`
                    rounded-2xl border p-5 transition-all duration-300 overflow-hidden flex flex-col h-full relative
                    ${isInactive
                        ? 'bg-slate-50 border-dashed border-slate-300 opacity-60 hover:opacity-80'
                        : 'bg-white border-solid border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1'
                    }
                `}
            >
                {/* Garis Aksen Gradient */}
                <div
                    className={`absolute top-0 left-0 w-full h-1.5 transition-opacity ${isInactive
                            ? 'bg-gradient-to-r from-slate-300 via-slate-200 to-slate-300 opacity-80'
                            : 'bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 opacity-80 group-hover:opacity-100'
                        }`}
                />

                {/* Wrapper Judul */}
                <div className="flex justify-between items-start mt-2 mb-4 gap-4">
                    <div className="flex-1">
                        <h3
                            className={`font-bold text-lg leading-snug line-clamp-2 transition-colors ${isInactive ? 'text-slate-500' : 'text-slate-900 group-hover:text-blue-700'
                                }`}
                        >
                            {nama}
                        </h3>
                        <p className="text-sm font-medium text-slate-500 mt-1 capitalize">{area}</p>
                    </div>
                </div>

                {/* Status Badge */}
                <div className="mt-auto">
                    <Badge
                        variant={'default'}
                        className={`px-3 py-1 text-xs font-semibold shadow-sm border ${getStatusClass()}`}
                    >
                        {(status ? status.replace(/_/g, ' ').toUpperCase() : 'STATUS')}
                    </Badge>
                </div>

                {/* Hover overlay */}
                {isHovered && !isInactive && (
                    <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[2px] flex items-center justify-center rounded-2xl z-20 transition-all duration-300">
                        <button className="bg-white px-6 py-2.5 rounded-xl font-bold text-slate-900 text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 border border-slate-200">
                            Detail & Update
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

