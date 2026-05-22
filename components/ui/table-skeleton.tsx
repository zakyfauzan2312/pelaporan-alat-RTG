"use client"

import React from 'react';

export function TableSkeleton() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="h-8 w-48 bg-slate-200 animate-pulse rounded-md lg:w-64" />
                <div className="h-10 w-32 bg-slate-200 animate-pulse rounded-lg" />
            </div>

            <div className="space-y-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="flex items-center gap-4 p-4 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 animate-pulse">
                        <div className="flex-shrink-0">
                            <div className="w-12 h-12 bg-slate-200 rounded-2xl" />
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                            <div className="h-4 bg-slate-200 rounded w-3/4" />
                            <div className="h-3 bg-slate-200 rounded w-1/2" />
                        </div>

                        <div className="h-10 w-24 bg-slate-200 rounded-lg flex-shrink-0" />
                        <div className="h-10 w-20 bg-slate-200 rounded-lg flex-shrink-0" />
                    </div>
                ))}
            </div>
        </div>
    );
}

