import React from 'react';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'default' | 'baik' | 'kurang' | 'rusak' | 'shift';
    className?: string;
    pulse?: boolean;
}

const variantStyles = {
    default: 'bg-slate-100 text-slate-700',
    baik: 'bg-emerald-100 text-emerald-700',
    kurang: 'bg-amber-100 text-amber-700',
    rusak: 'bg-red-100 text-red-700',
    shift: 'bg-blue-100 text-blue-800',
};

export function Badge({ children, variant = 'default', className = '', pulse = false }: BadgeProps) {
    return (
        <span
            className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
        border ${variantStyles[variant as keyof typeof variantStyles]} 
        ${pulse ? 'animate-pulse' : ''} ${className}
      `}
        >
            {children}
        </span>
    );
}

