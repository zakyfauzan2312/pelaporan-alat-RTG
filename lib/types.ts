export interface Peralatan {
    id: string;
    nama: string;
    area: string;
    kategori: string;
}

export interface Laporan {
    id: string;
    peralatanId: string;
    namaAlat: string;
    area: string;
    shift: number;
    status: 'baik' | 'kurang' | 'rusak';
    catatan: string;
    pelaporId: string;
    pelaporNama: string;
    timestamp: string;
    statusTindakLanjut: 'menunggu' | 'dalam_proses' | 'selesai';
    engineerNama: string | null;
}

export type StatusKondisi = 'baik' | 'kurang' | 'rusak';
export type StatusTindakLanjut = 'menunggu' | 'dalam_proses' | 'selesai';

export interface User {
    id: string;
    nama: string;
    role: 'pegawai' | 'engineer' | 'manager';
    area?: string;
    shift?: number;
}

