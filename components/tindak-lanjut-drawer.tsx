"use client"

import React, { useEffect, useMemo, useState } from 'react'
import { Badge } from './ui/badge'
import type { Laporan, StatusTindakLanjut } from '@/lib/types'
import { supabase } from '@/lib/supabase'


interface TindakLanjutDrawerProps {
    isOpen: boolean
    onClose: () => void
    laporanId: string | null
}

export function TindakLanjutDrawer({ isOpen, onClose, laporanId }: TindakLanjutDrawerProps) {
    const [laporan, setLaporan] = useState<Laporan | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const [statusTindakLanjut, setStatusTindakLanjut] = useState<StatusTindakLanjut>('menunggu')



    const [catatanEngineer, setCatatanEngineer] = useState('')

    useEffect(() => {
        const loadLaporan = async () => {
            if (!laporanId) {
                setLaporan(null)
                return
            }

            setIsLoading(true)

            const { data, error } = await supabase
                .from('laporan')
                .select('*, profiles(full_name), peralatan(nama, area)')
                .eq('id', laporanId)
                .single()


            if (error) {
                console.error('Gagal fetch laporan untuk drawer:', error)
                setLaporan(null)
                setIsLoading(false)
                return
            }

            // Catatan: LaporanTable mengirim id sebagai string.
            const mapped: Laporan = {
                id: String(data.id),
                peralatanId: data.peralatan_id,
                namaAlat: '',
                area: '',
                shift: Number(data.shift),
                status: data.status_kondisi,
                catatan: data.catatan ?? '',
                pelaporId: data.pelapor_id,
                pelaporNama: data.profiles?.full_name || 'Operator Tidak Diketahui',
                timestamp: (data as { created_at?: string }).created_at ?? new Date().toISOString(),


                statusTindakLanjut: data.status_tindak_lanjut,
                engineerNama: null,
            }

            setLaporan(mapped)
            setStatusTindakLanjut(mapped.statusTindakLanjut)
            setCatatanEngineer('')
            setIsLoading(false)
        }

        if (isOpen) {
            loadLaporan()
        }
    }, [isOpen, laporanId])

    if (!isOpen) return null
    if (isLoading || !laporan) {

        return (
            <>
                {isOpen && (
                    <div
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
                        onClick={onClose}
                    />
                )}
                <div
                    className="fixed inset-y-0 right-0 w-[420px] bg-white shadow-2xl border-l-2 border-slate-200 z-50"
                >
                    <div className="p-6 border-b border-slate-200">Memuat...</div>
                </div>
            </>
        )
    }



    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Drawer */}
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
                        <h2 className="text-xl font-bold text-slate-900">Detail Laporan & Tindak Lanjut</h2>
                        <div className="w-6" />
                    </div>
                </div>

                <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-140px)]">
                    {/* Info Laporan */}
                    <div className="space-y-3">
                        <div className="flex items-start gap-3">
                            <Badge variant="rusak" className="text-sm px-3 py-1.5 mt-0.5 flex-shrink-0">
                                {laporan?.status?.toUpperCase()}

                            </Badge>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">{laporan?.namaAlat}</h3>
                                <p className="text-sm text-slate-500">{laporan?.area}</p>

                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-slate-500">ID Laporan:</span>
                                <div className="font-mono font-medium text-slate-900">{laporan?.id}</div>
                            </div>
                            <div>
                                <span className="text-slate-500">Dilaporkan:</span>
                                <div>{laporan?.pelaporNama || 'Operator Tidak Diketahui'}</div>

                            </div>
                            <div>
                                <span className="text-slate-500">Waktu:</span>
                                <div>
                                    {laporan?.timestamp
                                        ? new Date(laporan.timestamp).toLocaleString('id-ID', {
                                            dateStyle: 'short',
                                            timeStyle: 'medium'
                                        })
                                        : '-'}
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-500">Shift:</span>
                                <div>S{laporan?.shift ?? '-'}</div>
                            </div>
                        </div>
                    </div>

                    {/* Catatan Pegawai */}
                    <div>
                        <h4 className="font-semibold text-slate-900 mb-3">Catatan Pegawai</h4>
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                            <p className="text-slate-800 whitespace-pre-wrap">
                                {laporan?.catatan || 'Tidak ada catatan'}
                            </p>
                        </div>
                    </div>

                    {/* Foto Dokumentasi */}
                    <div>
                        <h4 className="font-semibold text-slate-900 mb-3">Foto Dokumentasi</h4>
                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center bg-slate-50 hover:border-slate-400 transition-colors cursor-pointer">
                            <svg className="w-12 h-12 mx-auto mb-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-sm font-medium text-slate-900 mb-1">Tap untuk ambil foto</p>

                            <p className="text-xs text-slate-500">atau pilih dari galeri</p>
                        </div>
                    </div>

                    {/* Form Tindak Lanjut */}
                    <div>
                        <h4 className="font-semibold text-slate-900 mb-4">Perbarui Status Perbaikan</h4>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Status Tindak Lanjut</label>
                                <select
                                    value={statusTindakLanjut}
                                    onChange={(e) => setStatusTindakLanjut(e.target.value as StatusTindakLanjut)}
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                                >
                                    <option value="menunggu">Belum Diproses</option>
                                    <option value="dalam_proses">Sedang Diproses</option>
                                    <option value="selesai">Selesai</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Catatan Engineer (opsional)</label>
                                <textarea
                                    value={catatanEngineer}
                                    onChange={(e) => setCatatanEngineer(e.target.value)}
                                    placeholder="Tambahkan keterangan tindakan yang dilakukan..."
                                    rows={3}
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-vertical text-sm"
                                />
                            </div>
                        </div>
                    </div>


                    {/* Riwayat Status */}
                    {laporan.statusTindakLanjut !== 'menunggu' && (
                        <div>
                            <h4 className="font-semibold text-slate-900 mb-3">Riwayat Status</h4>
                            <div className="space-y-2">
                                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                                    <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                                        ●
                                    </div>
                                    <div className="text-sm">
                                        <div className="font-medium text-slate-900">
                                            {laporan?.timestamp
                                                ? new Date(laporan.timestamp).toLocaleTimeString('id-ID', {
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                }) + ' WIB'
                                                : '—'}
                                        </div>
                                        <div className="text-slate-600">Dilaporkan oleh {laporan?.pelaporNama || 'Operator'}</div>

                                    </div>
                                </div>
                                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                                        ●
                                    </div>
                                    <div className="text-sm">
                                        <div className="font-medium text-slate-900">
                                            {laporan?.timestamp
                                                ? new Date(laporan.timestamp).toLocaleTimeString('id-ID', {
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                }) + ' WIB'
                                                : '—'}
                                        </div>
                                        <div className="text-slate-600">Diambil oleh Riko Prasetyo ({laporan.statusTindakLanjut})</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="p-6 bg-slate-50 border-t border-slate-200 flex gap-3">
                    <button
                        className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors"
                        onClick={onClose}
                    >
                        Batalkan
                    </button>
                    <button
                        className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
                        onClick={async () => {
                            if (!laporan) return
                            if (!statusTindakLanjut) {
                                alert('Pilih status tindak lanjut terlebih dahulu')
                                return
                            }

                            const { error } = await supabase
                                .from('laporan')
                                .update({
                                    status_tindak_lanjut: statusTindakLanjut,
                                    catatan_engineer: catatanEngineer,
                                    ...(statusTindakLanjut === 'selesai' ? { status_kondisi: 'baik' } : {}),
                                })
                                .eq('id', laporan.id)


                            if (error) {
                                console.error('Gagal update tindak lanjut:', error)
                                alert('Gagal menyimpan perubahan')
                                return
                            }

                            if (statusTindakLanjut === 'selesai') {
                                // Pastikan field id peralatan yang dipakai sesuai objek laporan
                                const laporanPeralatanId = laporan.peralatanId || (laporan as unknown as { peralatan_id?: string }).peralatan_id
                                if (laporanPeralatanId) {
                                    const { error: updatePeralatanError } = await supabase
                                        .from('peralatan')
                                        .update({ status_terkini: 'baik' })
                                        .eq('id', laporanPeralatanId)

                                    if (updatePeralatanError) {
                                        console.error('Gagal update peralatan.status_terkini:', updatePeralatanError)
                                        alert('Status berhasil diperbarui, namun gagal menyinkronkan kondisi peralatan.')
                                        onClose()
                                        window.location.reload()
                                        return
                                    }
                                }
                            }

                            alert('Status berhasil diperbarui')
                            onClose()
                            window.location.reload()
                        }}

                    >
                        Simpan Perubahan →
                    </button>

                </div>
            </div>
        </>
    )
}

