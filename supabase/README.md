# Supabase schema (Sistem Pelaporan TPS Surabaya)

Jalankan isi file: `schema.sql` di Supabase SQL Editor / migration.

## Catatan
- `profiles.id` mengacu ke `auth.users.id`
- `laporan.status_kondisi` dibatasi: `baik | kurang | rusak`
- `laporan.status_tindak_lanjut` default: `menunggu` dan dibatasi: `menunggu | dalam_proses | selesai`

