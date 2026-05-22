export const mockPeralatan = [
    { id: "QC-001", nama: "Quay Crane #1", area: "Dermaga Utara", kategori: "Crane" },
    { id: "QC-002", nama: "Quay Crane #2", area: "Dermaga Utara", kategori: "Crane" },
    { id: "QC-003", nama: "Quay Crane #3", area: "Dermaga Selatan", kategori: "Crane" },
    { id: "RTG-001", nama: "RTG #1", area: "Container Yard A", kategori: "RTG" },
    { id: "RTG-002", nama: "RTG #2", area: "Container Yard A", kategori: "RTG" },
    { id: "RTG-003", nama: "RTG #3", area: "Container Yard B", kategori: "RTG" },
    { id: "RS-001", nama: "Reach Stacker #1", area: "Container Yard B", kategori: "Kendaraan" },
    { id: "RS-002", nama: "Reach Stacker #2", area: "Container Yard C", kategori: "Kendaraan" },
    { id: "FL-001", nama: "Forklift #1", area: "Gudang", kategori: "Kendaraan" },
    { id: "FL-002", nama: "Forklift #2", area: "Gudang", kategori: "Kendaraan" },
    { id: "HT-001", nama: "Head Truck #1", area: "Gate", kategori: "Kendaraan" },
    { id: "HT-002", nama: "Head Truck #2", area: "Gate", kategori: "Kendaraan" },
]

export const mockLaporan = [
    {
        id: "RPT-20250512-001", peralatanId: "QC-001", namaAlat: "Quay Crane #1",
        area: "Dermaga Utara", shift: 1, status: "rusak",
        catatan: "Kabel hidrolik bocor di bagian spreader, perlu penggantian segera",
        pelaporId: "EMP-045", pelaporNama: "Budi Santoso",
        timestamp: "2025-05-12T07:45:00", statusTindakLanjut: "menunggu", engineerNama: null,
    },
    {
        id: "RPT-20250512-002", peralatanId: "RTG-002", namaAlat: "RTG #2",
        area: "Container Yard A", shift: 1, status: "kurang",
        catatan: "Rem kurang responsif saat beban penuh, perlu kalibrasi",
        pelaporId: "EMP-032", pelaporNama: "Sari Dewi",
        timestamp: "2025-05-12T08:10:00", statusTindakLanjut: "dalam_proses", engineerNama: "Riko Prasetyo",
    },
    {
        id: "RPT-20250512-003", peralatanId: "RS-001", namaAlat: "Reach Stacker #1",
        area: "Container Yard B", shift: 1, status: "rusak",
        catatan: "Mesin tidak mau menyala, diduga masalah pada sistem starter",
        pelaporId: "EMP-018", pelaporNama: "Doni Irawan",
        timestamp: "2025-05-12T09:22:00", statusTindakLanjut: "dalam_proses", engineerNama: "Ahmad Fauzi",
    },
    {
        id: "RPT-20250512-004", peralatanId: "FL-001", namaAlat: "Forklift #1",
        area: "Gudang", shift: 1, status: "baik",
        catatan: "", pelaporId: "EMP-051", pelaporNama: "Wahyu Nugroho",
        timestamp: "2025-05-12T10:05:00", statusTindakLanjut: "selesai", engineerNama: "Riko Prasetyo",
    },
    {
        id: "RPT-20250512-005", peralatanId: "HT-001", namaAlat: "Head Truck #1",
        area: "Gate", shift: 2, status: "kurang",
        catatan: "Lampu indikator dashboard berkedip tidak normal",
        pelaporId: "EMP-029", pelaporNama: "Rina Marlina",
        timestamp: "2025-05-12T14:30:00", statusTindakLanjut: "menunggu", engineerNama: null,
    },
    {
        id: "RPT-20250512-006", peralatanId: "QC-003", namaAlat: "Quay Crane #3",
        area: "Dermaga Selatan", shift: 2, status: "baik",
        catatan: "", pelaporId: "EMP-037", pelaporNama: "Hendra Kusuma",
        timestamp: "2025-05-12T15:12:00", statusTindakLanjut: "selesai", engineerNama: null,
    },
]

export const mockUser = {
    pegawai: { id: "EMP-045", nama: "Budi Santoso", role: "pegawai", area: "Dermaga Utara", shift: 1 },
    engineer: { id: "ENG-012", nama: "Riko Prasetyo", role: "engineer" },
    manager: { id: "MGR-001", nama: "Dewi Kusuma", role: "manager" },
}

