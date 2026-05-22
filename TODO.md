# TODO - Implementasi Fitur

- [x] Update Otomatis Kondisi Alat menjadi "Baik" saat Tindak Lanjut "Selesai" di `components/tindak-lanjut-drawer.tsx`
- [x] Update tambahan tabel `peralatan` ketika `statusTindakLanjut === 'selesai'`
- [x] Tambah status `tidak_beroperasi` pada `components/peralatan-card.tsx` + badge gray + teks underscore jadi spasi
- [x] Ubah `app/master/page.tsx` menjadi: fetch peralatan + laporan hari ini sesuai shift aktif, lalu mapping status peralatan (punya laporan -> status_terkini/baik, tidak ada -> tidak_beroperasi)
- [ ] Bersihkan lint/typecheck error yang muncul dari perubahan kode (eslint/ts)

