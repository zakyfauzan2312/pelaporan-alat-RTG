"use client"

import React, { useMemo, useState } from 'react'
import { mockPeralatan } from '@/lib/mock-data'
import { supabase } from '@/lib/supabase'


type StatusKondisi = 'baik' | 'kurang' | 'rusak'

type ChecklistState = Record<string, {
  status: StatusKondisi | null
  catatan: string
}>

export default function OperatorChecklist() {

  // PERUBAHAN 1: Membuat daftar RTG secara manual dari nomor 38 sampai 64
  const peralatanRTG = useMemo(() => {
    const rtgs = [];
    for (let i = 38; i <= 64; i++) {
      rtgs.push({
        id: `rtg-${i}`,
        nama: `RTG ${i}`,
        kategori: 'RTG',
      });
    }
    return rtgs;
  }, []);

  const peralatanQCC = useMemo(
    () => mockPeralatan.filter((p) => p.kategori === 'Crane' && p.id.startsWith('QC-')),
    []
  )

  const [checklist, setChecklist] = useState<ChecklistState>(() => {
    const init: ChecklistState = {}
    const allPeralatan = [...peralatanRTG, ...peralatanQCC]
    for (const p of allPeralatan) {
      init[p.id] = { status: null, catatan: '' }
    }
    return init
  })

  const setStatus = (id: string, status: StatusKondisi) => {
    setChecklist((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        status,
      },
    }))
  }

  const setCatatan = (id: string, catatan: string) => {
    setChecklist((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        catatan,
      },
    }))
  }

  const getShiftByCurrentTime = () => {
    const hour = new Date().getHours()
    if (hour >= 8 && hour < 16) return 1 // Shift 1: 08.00 - 16.00
    if (hour >= 16 && hour <= 23) return 2 // Shift 2: 16.00 - 00.00
    return 3 // Shift 3: 00.00 - 08.00
  }

  const handleSubmit = async () => {
    let shift: number | null = null

    const savedShift = localStorage.getItem('selectedShift')
    const parsed = savedShift ? Number(savedShift) : NaN
    if (Number.isFinite(parsed) && parsed > 0) {
      shift = parsed
    } else {
      // Fallback: deteksi shift otomatis berdasarkan jam lokal saat submit
      shift = getShiftByCurrentTime()
      localStorage.setItem('selectedShift', String(shift))
    }

    if (!shift || Number.isNaN(shift)) {
      alert('Shift gagal dideteksi. Silakan refresh halaman atau pilih shift terlebih dahulu.')
      return
    }


    const { data: authUser } = await supabase.auth.getUser()
    const userId = authUser.user?.id

    if (!userId) {
      alert('Sesi login tidak ditemukan. Silakan login ulang.')
      return
    }

    const allPeralatan = [...peralatanRTG, ...peralatanQCC]

    // Insert hanya untuk peralatan yang statusnya sudah dipilih
    const rowsToInsert = allPeralatan
      .map((p) => {
        const status = checklist[p.id]?.status
        if (!status) return null

        const alatId = p.id
        const formattedPeralatanId = alatId.toLowerCase().replace(/\s+/g, '-')

        return {
          peralatan_id: formattedPeralatanId,
          pelapor_id: userId,
          status_kondisi: status,
          catatan: checklist[p.id]?.catatan ?? '',
          shift,
          // status_tindak_lanjut biarkan default: 'menunggu'
        }

      })
      .filter((row): row is NonNullable<typeof row> => row !== null)


    if (rowsToInsert.length === 0) {
      alert('Tidak ada checklist yang dipilih. Pilih status untuk minimal 1 alat.')
      return
    }

    console.log('Data yang akan diinsert:', rowsToInsert);

    const { error } = await supabase.from('laporan').insert(rowsToInsert)

    if (error) {
      alert(`Gagal menyimpan laporan: ${error.message}`)
      return
    }

    // Sinkronisasi status peralatan berdasarkan checklist terbaru
    // Setelah insert laporan berhasil, update peralatan.status_terkini
    const updateRows = rowsToInsert.map((row) => ({
      peralatan_id: row.peralatan_id as string,
      status_kondisi: row.status_kondisi as StatusKondisi,
    }))

    // Debug yang diminta
    updateRows.forEach((r) => {
      console.log('Mencoba update peralatan ID:', r.peralatan_id, 'dengan status:', r.status_kondisi)
    })

    // Pakai UPDATE (bukan upsert) agar behavior sesuai requirement
    let firstUpdateError: unknown = null

    for (const r of updateRows) {
      if (!r.peralatan_id) continue

      const { error } = await supabase
        .from('peralatan')
        .update({ status_terkini: r.status_kondisi })
        .eq('id', r.peralatan_id)

      if (error) {
        firstUpdateError = error
        break
      }
    }

    const updateError = firstUpdateError as { message?: string } | null


    if (updateError) {
      console.error('Gagal update peralatan.status_terkini:', JSON.stringify(updateError))
      alert('Checklist tersimpan, namun gagal menyinkronkan status peralatan.')
      return
    }


    alert('Checklist tersimpan dan status peralatan tersinkron.')
  }


  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Checklist RTG & QCC</h2>
          <p className="text-sm text-slate-500 mt-1">
            Pilih status untuk tiap alat (Baik / Kurang / Rusak) dan isi keterangan.
          </p>
        </div>
        <button
          onClick={handleSubmit}
          className="shrink-0 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors shadow-sm"
        >
          Simpan Checklist
        </button>
      </div>

      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 border-b border-slate-200 pb-2">Daftar RTG</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {peralatanRTG.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-blue-200 transition-colors">
              <div className="font-bold text-lg text-slate-900 truncate">{p.nama}</div>
              {/* PERUBAHAN 2: Teks area/tempat dihapus di sini */}

              <div className="mt-4">
                <div className="text-xs text-slate-600 font-semibold mb-2 uppercase tracking-wider">Status</div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setStatus(p.id, 'baik')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${checklist[p.id]?.status === 'baik'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                  >
                    Baik
                  </button>
                  <button
                    onClick={() => setStatus(p.id, 'kurang')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${checklist[p.id]?.status === 'kurang'
                      ? 'bg-amber-50 border-amber-300 text-amber-700 shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                  >
                    Kurang
                  </button>
                  <button
                    onClick={() => setStatus(p.id, 'rusak')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${checklist[p.id]?.status === 'rusak'
                      ? 'bg-red-50 border-red-300 text-red-700 shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                  >
                    Rusak
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <div className="text-xs text-slate-600 font-semibold mb-2 uppercase tracking-wider">Keterangan</div>
                <textarea
                  value={checklist[p.id]?.catatan ?? ''}
                  onChange={(e) => setCatatan(p.id, e.target.value)}
                  placeholder="Tulis keterangan kondisi/temuan..."
                  className="w-full min-h-[90px] resize-none px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow bg-slate-50 focus:bg-white"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 pt-6">
        <h3 className="text-lg font-bold text-slate-800 border-b border-slate-200 pb-2">Daftar QCC</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {peralatanQCC.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-blue-200 transition-colors">
              <div className="font-bold text-lg text-slate-900 truncate">{p.nama}</div>
              <div className="text-xs font-medium text-slate-500 mt-1">{p.area}</div>

              <div className="mt-4">
                <div className="text-xs text-slate-600 font-semibold mb-2 uppercase tracking-wider">Status</div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setStatus(p.id, 'baik')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${checklist[p.id]?.status === 'baik'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                  >
                    Baik
                  </button>
                  <button
                    onClick={() => setStatus(p.id, 'kurang')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${checklist[p.id]?.status === 'kurang'
                      ? 'bg-amber-50 border-amber-300 text-amber-700 shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                  >
                    Kurang
                  </button>
                  <button
                    onClick={() => setStatus(p.id, 'rusak')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${checklist[p.id]?.status === 'rusak'
                      ? 'bg-red-50 border-red-300 text-red-700 shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                  >
                    Rusak
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <div className="text-xs text-slate-600 font-semibold mb-2 uppercase tracking-wider">Keterangan</div>
                <textarea
                  value={checklist[p.id]?.catatan ?? ''}
                  onChange={(e) => setCatatan(p.id, e.target.value)}
                  placeholder="Tulis keterangan kondisi/temuan..."
                  className="w-full min-h-[90px] resize-none px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow bg-slate-50 focus:bg-white"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}