"use client"

import React, { useCallback, useState } from 'react'
import { SidebarDynamic } from '@/components/sidebar-dynamic'
import { Header } from '@/components/header'
import { Download, FileText, Calendar, Settings } from 'lucide-react'

import { supabase } from '@/lib/supabase'

import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'


function formatCsvValue(value: unknown) {
    if (value === null || value === undefined) return ''
    const str = String(value)
    // Escape double quotes by doubling them
    const escaped = str.replace(/"/g, '""')
    // Wrap in quotes if contains comma/newline/quote
    if (/[",\n\r]/.test(escaped)) return `"${escaped}"`
    return escaped
}

export default function ExportPage() {
    const [isDownloadingCSV, setIsDownloadingCSV] = useState(false)
    const [isExporting, setIsExporting] = useState(false)
    const [isGeneratingCustomExport, setIsGeneratingCustomExport] = useState(false)

    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [customStatusFilter, setCustomStatusFilter] = useState('Semua Status')


    type ExportRow = {
        id: string | number
        created_at?: string
        pelapor_id?: string
        status_kondisi?: string
        catatan?: string | null
        shift?: number
        status_tindak_lanjut?: string
        peralatan?: { nama?: string; area?: string | null }
        profiles?: { full_name?: string }
    }

    const getCurrentShift = () => {
        try {
            const savedShift = localStorage.getItem('currentShift')
            const parsed = savedShift ? Number(savedShift) : 1
            return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
        } catch {
            return 1
        }
    }

    const fetchLaporanBase = async () => {
        const currentShift = getCurrentShift()
        const { data, error } = await supabase
            .from('laporan')
            .select(
                'id, created_at, pelapor_id, status_kondisi, catatan, shift, status_tindak_lanjut, peralatan(nama, area), profiles(full_name)'
            )
            .eq('shift', currentShift)

        if (error) throw error
        return (data ?? []) as ExportRow[]
    }

    const handleExportExcel = useCallback(async () => {
        try {
            setIsExporting(true)

            const rows = await fetchLaporanBase()
            if (!rows.length) {
                alert('Data laporan untuk shift aktif kosong')
                return
            }

            const excelHeaders = [
                'No',
                'Waktu',
                'Pelapor',
                'Alat',
                'Area',
                'Shift',
                'Kondisi',
                'Status Tindak Lanjut',
                'Catatan',
            ]

            const aoa: unknown[][] = [excelHeaders]

            rows.forEach((r, idx) => {
                aoa.push([
                    idx + 1,
                    r.created_at ? new Date(r.created_at).toLocaleString('id-ID') : '',
                    r.profiles?.full_name ?? r.pelapor_id ?? '',
                    r.peralatan?.nama ?? '',
                    r.peralatan?.area ?? '',
                    r.shift ?? '',
                    r.status_kondisi ?? '',
                    r.status_tindak_lanjut ?? '',
                    r.catatan ?? '',
                ])
            })

            const wb = XLSX.utils.book_new()
            const ws = XLSX.utils.aoa_to_sheet(aoa)
            XLSX.utils.book_append_sheet(wb, ws, 'Laporan')

            const shift = getCurrentShift()
            XLSX.writeFile(wb, `Laporan_Harian_TPS_${shift}.xlsx`)
        } catch (e) {
            console.error('Gagal export XLSX:', e)
            alert('Gagal export XLSX')
        } finally {
            setIsExporting(false)
        }
    }, [])

    const handleExportPDF = useCallback(async () => {
        try {
            setIsExporting(true)

            const rows = await fetchLaporanBase()
            if (!rows.length) {
                alert('Data laporan untuk shift aktif kosong')
                return
            }

            const shift = getCurrentShift()

            const doc = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' })
            const pageWidth = doc.internal.pageSize.getWidth()

            doc.setFontSize(14)
            doc.setTextColor(0, 0, 0)
            const title = 'LAPORAN KERJA OPERATOR - TPS SURABAYA'
            doc.text(title, pageWidth / 2, 36, { align: 'center' })
            const head = [
                [
                    'No',
                    'Waktu',
                    'Pelapor',
                    'Alat',
                    'Area',
                    'Shift',
                    'Kondisi',
                    'Status Tindak Lanjut',
                    'Catatan',
                ],
            ]
            const body = rows.map((r, idx) => [
                idx + 1,
                r.created_at ? new Date(r.created_at).toLocaleString('id-ID') : '',
                r.profiles?.full_name ?? r.pelapor_id ?? '',
                r.peralatan?.nama ?? '',
                r.peralatan?.area ?? '',
                r.shift ?? '',
                r.status_kondisi ?? '',
                r.status_tindak_lanjut ?? '',
                r.catatan ?? '',
            ])

            autoTable(doc, {
                startY: 58,
                head,
                body,
                styles: {
                    fontSize: 8,
                    cellPadding: 3,
                    overflow: undefined,

                },

                headStyles: {
                    fillColor: [37, 99, 235],
                    textColor: 255,
                    fontStyle: 'bold',
                },
                theme: 'grid',
                columnStyles: {
                    0: { cellWidth: 30 },
                },
                margin: { left: 20, right: 20 },
            })


            doc.save('Ringkasan_Laporan_TPS.pdf')
        } catch (e) {
            console.error('Gagal export PDF:', e)
            alert('Gagal export PDF')
        } finally {
            setIsExporting(false)
        }
    }, [])


    const parseDateToRangeISO = (dateStr: string, mode: 'start' | 'end') => {
        // dateStr dari input type="date" format: YYYY-MM-DD (tanpa timezone)
        // Supabase timestamptz menerima ISO; kita buat jam WIB (diasumsikan WIB UTC+7)
        // Cara sederhana: buat Date UTC dengan menambahkan offset WIB.
        // start: 00:00:00, end: 23:59:59
        if (!dateStr) return null
        const [y, m, d] = dateStr.split('-').map((x) => Number(x))
        if (!y || !m || !d) return null

        const hours = mode === 'start' ? 0 : 23
        const minutes = mode === 'start' ? 0 : 59
        const seconds = mode === 'start' ? 0 : 59
        // End range harus tepat sampai 23:59:59 (tanpa ms tambahan) agar tidak melewati batas detik berikutnya
        const ms = mode === 'start' ? 0 : 0


        // WIB = UTC+7, jadi waktu WIB -> UTC dengan mengurangkan 7 jam
        const utcMillis = Date.UTC(y, m - 1, d, hours - 7, minutes, seconds, ms)
        return new Date(utcMillis).toISOString()
    }

    const handleGenerateCustomExport = useCallback(async () => {
        try {
            setIsGeneratingCustomExport(true)

            if (!startDate || !endDate) {
                alert('Pilih tanggal mulai dan tanggal selesai')
                return
            }

            const startIso = parseDateToRangeISO(startDate, 'start')
            const endIso = parseDateToRangeISO(endDate, 'end')

            if (!startIso || !endIso) {
                alert('Format tanggal tidak valid')
                return
            }

            let query = supabase
                .from('laporan')
                .select(
                    'id, created_at, pelapor_id, status_kondisi, catatan, shift, status_tindak_lanjut, peralatan(nama, area), profiles(full_name)'
                )
                .gte('created_at', startIso)
                .lte('created_at', endIso)

            // Map dropdown ke nilai status_kondisi
            if (customStatusFilter !== 'Semua Status') {
                // ekspektasi nilai: baik|kurang|rusak
                query = query.eq('status_kondisi', customStatusFilter)
            }

            const { data, error } = await query
            if (error) {
                console.error('Gagal fetch data custom export:', error)
                alert('Gagal mengambil data untuk export')
                return
            }

            const rows = (data ?? []) as ExportRow[]
            if (!rows.length) {
                alert('Tidak ada data pada periode tanggal tersebut')
                return
            }

            const excelHeaders = [
                'No',
                'Waktu',
                'Pelapor',
                'Alat',
                'Area',
                'Shift',
                'Kondisi',
                'Status Tindak Lanjut',
                'Catatan',
            ]

            const aoa: unknown[][] = [excelHeaders]
            rows.forEach((r, idx) => {
                aoa.push([
                    idx + 1,
                    r.created_at ? new Date(r.created_at).toLocaleString('id-ID') : '',
                    r.profiles?.full_name ?? r.pelapor_id ?? '',
                    r.peralatan?.nama ?? '',
                    r.peralatan?.area ?? '',
                    r.shift ?? '',
                    r.status_kondisi ?? '',
                    r.status_tindak_lanjut ?? '',
                    r.catatan ?? '',
                ])
            })

            const wb = XLSX.utils.book_new()
            const ws = XLSX.utils.aoa_to_sheet(aoa)
            XLSX.utils.book_append_sheet(wb, ws, 'Laporan')

            const fileName = `Laporan_Custom_${startDate}_sd_${endDate}.xlsx`
            XLSX.writeFile(wb, fileName)
        } catch (e) {
            console.error('Gagal generate export custom:', e)
            alert('Gagal generate export custom')
        } finally {
            setIsGeneratingCustomExport(false)
        }
    }, [startDate, endDate, customStatusFilter])

    const handleExportCSV = useCallback(async () => {

        try {
            setIsDownloadingCSV(true)

            const { data, error } = await supabase
                .from('laporan')
                .select(
                    'id, created_at, pelapor_id, status_kondisi, catatan, shift, status_tindak_lanjut, peralatan(nama, area), profiles(full_name)'
                )

            if (error) {

                console.error('Gagal fetch data untuk CSV export:', error)
                alert('Gagal mengambil data untuk export CSV')
                return
            }

            type ExportRow = {
                id: string | number
                created_at?: string
                pelapor_id?: string
                status_kondisi?: string
                catatan?: string | null
                shift?: number
                status_tindak_lanjut?: string
                peralatan?: { nama?: string }
                profiles?: { full_name?: string }
            }

            const rows = (data ?? []) as ExportRow[]


            const headers = [
                'ID',
                'Waktu',
                'Pelapor',
                'Alat',
                'Shift',
                'Kondisi',
                'Tindak Lanjut',
                'Catatan',
            ]

            const csvLines: string[] = []
            csvLines.push(headers.join(','))

            for (const r of rows) {
                const waktu = r.created_at ? new Date(r.created_at).toLocaleString('id-ID') : ''
                const pelapor = r.profiles?.full_name ?? r.pelapor_id ?? ''
                const alat = r.peralatan?.nama ?? ''

                csvLines.push(
                    [
                        r.id ?? '',
                        waktu,
                        pelapor,
                        alat,
                        r.shift ?? '',
                        r.status_kondisi ?? '',
                        r.status_tindak_lanjut ?? '',
                        r.catatan ?? '',
                    ]
                        .map(formatCsvValue)
                        .join(',')
                )
            }

            const csvContent = csvLines.join('\r\n')
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
            const url = URL.createObjectURL(blob)

            const a = document.createElement('a')
            a.href = url
            a.download = 'Data_Laporan_TPS.csv'
            document.body.appendChild(a)
            a.click()
            a.remove()

            URL.revokeObjectURL(url)
        } finally {
            setIsDownloadingCSV(false)
        }
    }, [])

    return (
        // Menggunakan flex-col pada container utama
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Sidebar (Fixed position dengan lebar w-64) */}
            <SidebarDynamic />

            <Header
                title="Export Laporan"
                subtitle="Unduh data dalam format Excel, PDF, atau CSV"
                shift={1}
                notifications={0}
            />

            {/* KONTEN UTAMA: Ditambahkan lg:ml-64 agar terdorong menjauhi Sidebar */}
            <main className="flex-1 overflow-y-auto lg:ml-64">
                <div className="p-6 space-y-8 max-w-7xl mx-auto">
                    {/* Page Header */}
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 mb-1">Export Data</h1>
                        <p className="text-sm font-medium text-slate-500">
                            Pilih jenis laporan dan periode untuk diunduh
                        </p>
                    </div>

                    {/* Export Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Laporan Harian */}
                        <div className="group bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all cursor-pointer h-auto flex flex-col justify-between gap-6">
                            <div>
                                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner group-hover:scale-105 transition-transform duration-300">
                                    <FileText className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-1">Laporan Harian</h3>
                                <p className="text-sm text-slate-500">Semua laporan per shift dalam format Excel</p>
                            </div>
                            <button
                                onClick={handleExportExcel}
                                disabled={isExporting}
                                className="w-full bg-blue-50 text-blue-700 group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-blue-700 group-hover:text-white font-semibold py-2.5 px-6 rounded-xl shadow-sm transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isExporting ? 'Mendownload...' : 'Export XLSX'}
                            </button>
                        </div>

                        {/* Laporan Mingguan */}
                        <div className="group bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all cursor-pointer h-auto flex flex-col justify-between gap-6">

                            <div>
                                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner group-hover:scale-105 transition-transform duration-300">
                                    <Calendar className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-1">Ringkasan Mingguan</h3>
                                <p className="text-sm text-slate-500">Summary performa peralatan per minggu (PDF)</p>
                            </div>
                            <button className="w-full bg-emerald-50 text-emerald-700 group-hover:bg-gradient-to-r group-hover:from-emerald-600 group-hover:to-emerald-700 group-hover:text-white font-semibold py-2.5 px-6 rounded-xl shadow-sm transition-all duration-300">
                                Export PDF
                            </button>
                        </div>

                        {/* Data Lengkap */}
                        <div className="group bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-purple-300 transition-all cursor-pointer h-auto flex flex-col justify-between gap-6">
                            <div>
                                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner group-hover:scale-105 transition-transform duration-300">
                                    <Download className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-1">Data Lengkap</h3>
                                <p className="text-sm text-slate-500">Seluruh database laporan dalam CSV</p>
                            </div>
                            <button
                                onClick={handleExportCSV}
                                disabled={isDownloadingCSV}
                                className="w-full bg-purple-50 text-purple-700 group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-purple-700 group-hover:text-white font-semibold py-2.5 px-6 rounded-xl shadow-sm transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isDownloadingCSV ? 'Mendownload...' : 'Export CSV'}
                            </button>
                        </div>
                    </div>

                    {/* Custom Export */}
                    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm relative overflow-hidden">
                        {/* Dekorasi Background */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none opacity-60" />

                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2.5 bg-slate-100 rounded-xl">
                                    <Settings className="w-5 h-5 text-slate-700" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">Custom Export</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
                                {/* Filter Periode */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-slate-700">Periode</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="date"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            className="flex-1 w-full px-3 py-2.5 text-sm text-slate-700 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                                        />
                                        <span className="text-slate-400 font-medium text-sm">s/d</span>
                                        <input
                                            type="date"
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            className="flex-1 w-full px-3 py-2.5 text-sm text-slate-700 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
                                        />
                                    </div>

                                </div>

                                {/* Filter Status */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-slate-700">Status</label>
                                    <select
                                        value={customStatusFilter}
                                        onChange={(e) => setCustomStatusFilter(e.target.value)}
                                        className="w-full px-3 py-2.5 text-sm text-slate-700 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow bg-white"
                                    >
                                        <option>Semua Status</option>
                                        <option>baik</option>
                                        <option>kurang</option>
                                        <option>rusak</option>
                                    </select>

                                </div>

                                {/* Tombol Generate */}
                                <div className="mt-4 md:mt-0">
                                    <button
                                        onClick={handleGenerateCustomExport}
                                        disabled={isGeneratingCustomExport}
                                        className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-6 rounded-xl shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        <Download className="w-4 h-4" />
                                        {isGeneratingCustomExport ? 'Generating...' : 'Generate Export'}
                                    </button>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

