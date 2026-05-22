"use client"

import React from 'react'

interface ChartMetricProps {
    title: string
    data: Array<{ name: string, value: number, color: string }>
    total: number
}

export function ChartMetric({ title, data, total }: ChartMetricProps) {
    const maxRadius = 60
    const center = 70
    const strokeWidth = 8

    const getSliceStyle = (value: number, index: number) => {
        const angle = (value / total) * 360
        const startAngle = data.slice(0, index).reduce((sum, d) => sum + (d.value / total * 360), 0)
        const colors = ['#ef4444', '#f97316', '#10b981']

        return {
            stroke: `url(#gradient-${index})`,
            strokeDasharray: `${angle * Math.PI * 0.95} ${360 * Math.PI * 0.95}`,
            strokeDashoffset: `${startAngle * Math.PI * 0.95}`,
            transform: `rotate(${-90 + startAngle}deg) translate(0, -${center + strokeWidth}px)`
        }
    }

    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200 shadow-sm-custom p-6 relative overflow-hidden gradient-kpi group hover:shadow-2xl-custom transition-all duration-500">
            {/* Radial gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="relative z-10">
                <h3 className="text-sm font-semibold text-slate-700 mb-4">{title}</h3>

                {/* Animated SVG Chart */}
                <svg width="140" height="140" viewBox="0 0 140 140" className="animate-slide-in">
                    <defs>
                        {data.map((_, index) => (
                            <linearGradient key={index} id={`gradient-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor={data[index].color} />
                                <stop offset="100%" stopColor={data[index].color + 'CC'} />
                            </linearGradient>
                        ))}
                    </defs>

                    {/* Chart rings */}
                    {data.map((d, index) => (
                        <circle
                            key={index}
                            cx={center}
                            cy={center}
                            r={center - strokeWidth / 2}
                            fill="none"
                            strokeWidth={strokeWidth}
                            strokeLinecap="round"
                            className="origin-center animate-[spin_20s_linear_infinite]"
                            style={getSliceStyle(d.value, index) as React.CSSProperties}
                        />
                    ))}

                    {/* Center hole */}
                    <circle cx={center} cy={center} r={25} fill="white" stroke="rgba(255,255,255,0.8)" strokeWidth="4" />

                    {/* Center number */}
                    <text x={center} y={center + 5} textAnchor="middle" className="font-hero text-2xl fill-slate-900 font-bold drop-shadow-sm animate-count-up">
                        {total}
                    </text>
                </svg>

                {/* Legend */}
                <div className="mt-6 space-y-1">
                    {data.map((d, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: d.color }} />
                            <span className="text-xs text-slate-600 font-medium">{d.name}</span>
                            <span className="ml-auto text-xs text-slate-500">{Math.round((d.value / total) * 100)}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

