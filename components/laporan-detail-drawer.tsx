"use client"

import React, { useEffect, useMemo, useState } from 'react'
import { Badge } from './ui/badge'
import type { Laporan, StatusKondisi, StatusTindakLanjut } from '@/lib/types'
import { supabase } from '@/lib/supabase'

interface LaporanDetailDrawerProps {
    isOpen: boolean
    onClose: () => void
    laporanId: string | null
}

function mapStatusText(status: StatusKondisi) {
    if (status === 'baik') return 'Baik'
    if (status === 'kurang') return 'Kurang'
    return 'Rusak'
}

function mapTindakLanjutText(status: StatusTindakLanjut | null | undefined) {
    if (!status) return '-'
    if (status === 'menunggu') return 'Menunggu'
    if (status === 'dalam_proses') return 'Dalam Proses'
    if (status === 'selesai') return 'Selesai'
    return String(status)
}

export function LaporanDetailDrawer({ isOpen, onClose, laporanId }: LaporanDetailDrawerProps) {
    const [laporan, setLaporan] = useState<Laporan | null>(null)
    const [catatanEngineer, setCatatanEngineer] = useState<string | null>(null)
    const [photoUrl, setPhotoUrl] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const statusBadgeVariant = useMemo(() => {
        if (!laporan?.status) return 'baik'
        return laporan.status
    }, [laporan?.status])

    useEffect(() => {
        const load = async () => {
            if (!isOpen) return
            if (!laporanId) {
                setLaporan(null)
                setCatatanEngineer(null)
                setPhotoUrl(null)
                return
            }

            setIsLoading(true)

            const { data, error } = await supabase
                .from('laporan')
                .select('*, profiles(full_name), peralatan(nama, area)')
                .eq('id', laporanId)
                .single()

            if (error) {
                console.error('Error fetch laporan detail:', (error as { message?: string })?.message ?? error)
                setLaporan(null)
                setCatatanEngineer(null)
                setPhotoUrl(null)
                setIsLoading(false)
                return
            }

            const d = data as Record<string, unknown>
            const peralatanRel = d.peralatan as unknown
            const peralatanArr = Array.isArray(peralatanRel) ? peralatanRel : []
            const peralatanObj = (Array.isArray(peralatanRel) ? peralatanArr[0] : peralatanRel) as
                | { nama?: string; area?: string; id?: string }
                | undefined

            const mapped: Laporan = {
                id: String(d.id),
                peralatanId: String(d.peralatan_id ?? ''),
                namaAlat: peralatanObj?.nama ?? '',
                area: peralatanObj?.area ?? '',
                shift: Number(d.shift ?? 1),
                status: (d.status_kondisi as Laporan['status']) ?? 'baik',
                catatan: (d.catatan as string | null | undefined) ?? '',
                pelaporId: String(d.pelapor_id ?? ''),
                pelaporNama: ((d.profiles as { full_name?: string } | null | undefined)?.full_name as string | undefined) ?? String(d.pelapor_id ?? ''),
                timestamp: (d.created_at as string | null | undefined) ?? new Date().toISOString(),
                statusTindakLanjut: (d.status_tindak_lanjut as Laporan['statusTindakLanjut']) ?? 'menunggu',
                engineerNama: null,
            }

            setLaporan(mapped)
            setCatatanEngineer((d.catatan_engineer as string | null | undefined) ?? null)

            const resolvedPhoto = (() => {
                const d = data as Record<string, unknown>
                const fotoBuktiUrl = (d.foto_bukti_url ?? d.foto_bukti_url_1) as unknown
                const fotoUrl = d.foto_url as unknown
                const buktiUrl = d.bukti_url as unknown

                const pick = [fotoBuktiUrl, fotoUrl, buktiUrl].find((v) => typeof v === 'string' && v.length > 0)
                return pick && typeof pick === 'string' ? pick : null
            })()

            setPhotoUrl(resolvedPhoto)
            setIsLoading(false)
        }

        load()
    }, [isOpen, laporanId])

    if (!isOpen) return null

    return (
        <>
            <div
                className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
                onClick={onClose}
            />

            <div
                className={`
                    fixed inset-y-0 right-0 w-[420px] bg-white shadow-2xl border-l-2 border-slate-200 z-50
                    transform transition-transform duration-300 ease-in-out
                    ${isOpen ? 'translate-x-0' : 'translate-x-full'}
                `}
            >
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={onClose}
                            className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors -ml-1"
                            aria-label="Tutup drawer"
                        >
                            ←
                        </button>
                        <h2 className="text-xl font-bold text-slate-900">Detail Laporan</h2>
                        <div className="w-6" />
                    </div>
                </div>

                <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-140px)]">
                    {isLoading || !laporan ? (
                        <div className="text-slate-500">Memuat...</div>
                    ) : (
                        <>
                            {/* Nama Alat & Area */}
                            <div className="space-y-2">
                                <div className="flex items-start gap-3">
                                    <Badge variant={statusBadgeVariant} className="text-sm px-3 py-1 mt-0.5 flex-shrink-0">
                                        {laporan.status.toUpperCase()}
                                    </Badge>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">{laporan.namaAlat}</h3>
                                        <p className="text-sm text-slate-500">{laporan.area}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Waktu & Shift */}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-slate-500">Waktu:</span>
                                    <div className="font-medium text-slate-900">
                                        {laporan.timestamp
                                            ? new Date(laporan.timestamp).toLocaleString('id-ID', {
                                                dateStyle: 'short',
                                                timeStyle: 'medium'
                                            })
                                            : '-'}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-slate-500">Shift:</span>
                                    <div className="font-medium text-slate-900">S{laporan.shift ?? '-'}</div>
                                </div>
                            </div>

                            {/* Status Kondisi & Catatan Pelapor */}
                            <div>
                                <h4 className="font-semibold text-slate-900 mb-3">Kondisi & Catatan Pelapor</h4>
                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                                    <div className="flex items-center gap-3">
                                        <Badge variant={laporan.status} className="px-3 py-1 uppercase text-[10px] font-bold">
                                            {mapStatusText(laporan.status)}
                                        </Badge>
                                    </div>
                                    <div>
                                        <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                                            Catatan Pelapor
                                        </div>
                                        <p className="text-slate-800 whitespace-pre-wrap">{laporan.catatan || 'Tidak ada catatan'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Opsional Foto Bukti */}
                            {photoUrl ? (
                                <div>
                                    <h4 className="font-semibold text-slate-900 mb-3">Foto Bukti</h4>
                                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={photoUrl} alt="Foto Bukti" className="w-full h-auto object-cover" />
                                    </div>
                                </div>
                            ) : null}

                            {/* Status Tindak Lanjut */}
                            <div>
                                <h4 className="font-semibold text-slate-900 mb-3">Status Tindak Lanjut</h4>
                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                                    <div className="text-sm font-semibold text-slate-900">{mapTindakLanjutText(laporan.statusTindakLanjut)}</div>
                                    <div className="text-xs text-slate-500 mt-1">
                                        {laporan.statusTindakLanjut === 'menunggu'
                                            ? 'Menunggu tindak lanjut engineer'
                                            : laporan.statusTindakLanjut === 'dalam_proses'
                                                ? 'Sedang dikerjakan'
                                                : 'Selesai'
                                        }
                                    </div>
                                </div>
                            </div>

                            {/* Catatan Engineer (jika ada) */}
                            {catatanEngineer ? (
                                <div>
                                    <h4 className="font-semibold text-slate-900 mb-3">Catatan Engineer</h4>
                                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                                        <p className="text-slate-800 whitespace-pre-wrap">{catatanEngineer}</p>
                                    </div>
                                </div>
                            ) : null}
                        </>
                    )}
                </div>

                {/* Close button only */}
                <div className="p-6 bg-slate-50 border-t border-slate-200">
                    <button
                        className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
                        onClick={onClose}
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </>
    )
}

