import React from 'react';
import { LucideIcon } from 'lucide-react'; // Fallback if not installed

interface MetricCardProps {
    title: string;
    value: string | number;
    subInfo?: string;
    color: 'slate' | 'red' | 'amber' | 'emerald';
    icon?: LucideIcon | React.ComponentType<{ className?: string }>;
    progress?: number; // 0-100 for progress bar
    className?: string;
}

const colorClasses = {
    slate: 'border-slate-400 text-slate-800 bg-slate-50/50 kpi-gradient',
    red: 'border-red-500 text-red-600 bg-gradient-to-br from-red-50/40 to-red-100/60 glow-blue',
    amber: 'border-amber-400 text-amber-600 bg-gradient-to-br from-amber-50/40 to-amber-100/60',
    emerald: 'border-emerald-500 text-emerald-600 bg-gradient-to-br from-emerald-50/40 to-emerald-100/60',
};

export function MetricCard({
    title,
    value,
    subInfo,
    color,
    icon: Icon,
    progress,
}: MetricCardProps) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 relative overflow-hidden group hover:shadow-md transition-all duration-300">
            {/* Border atas colored */}
            <div className={`border-t-4 ${colorClasses[color as keyof typeof colorClasses]}`} />

            {/* Content */}
            <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-slate-600">{title}</h3>
                    {Icon && (
                        <Icon className="w-8 h-8 text-slate-200 absolute -right-2 -bottom-2 opacity-75" aria-hidden="true" />
                    )}
                </div>
                <div className="flex-1 flex items-end mb-3">
                    <span className="text-3xl md:text-4xl font-bold">{value}</span>
                </div>
                {subInfo && (
                    <p className="text-xs text-slate-500 mb-2">{subInfo}</p>
                )}
                {progress !== undefined && (
                    <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div
                            className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

