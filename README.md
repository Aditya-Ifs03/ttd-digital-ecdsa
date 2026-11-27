# Aplikasi Web Tanda Tangan Digital Dokumen (SHA-256 + ECDSA)

Aplikasi web untuk membangkitkan pasangan kunci ECDSA, menandatangani dokumen, dan memverifikasi keaslian dokumen. Seluruh proses kriptografi berjalan **di browser** menggunakan **Web Crypto API**; kunci privat tidak pernah dikirim ke server.

- **Demo:** https://ttd-digital-ecdsa.vercel.app
- **Video demo:** https://LINK-YOUTUBE-KAMU

## Fitur
1. **Manajemen Pasangan Kunci** – membangkitkan kunci ECDSA P-256 (format PEM), unduh kunci privat, publikasi kunci publik ke direktori.
2. **Penandatanganan Dokumen** – hash SHA-256 + ECDSA di sisi klien, menghasilkan berkas *detached signature* `.sig.json` berisi (r, s), algoritma, timestamp, dan identitas/kunci publik penandatangan.
3. **Verifikasi Dokumen** – status VALID / TIDAK VALID beserta perbandingan hash SHA-256 (karakter yang berbeda disorot).
4. **Panel Inspeksi Kriptografi** – menampilkan digest SHA-256, r, s, dan koordinat kunci publik Q (x, y).

## Teknologi
- React + Vite
- Web Crypto API (`crypto.subtle`) – ECDSA kurva NIST P-256 (secp256r1), SHA-256
- Supabase (PostgreSQL) – direktori kunci publik
- Vercel – hosting

## Instalasi Lokal
```bash
git clone https://github.com/USERNAME/ttd-digital-ecdsa.git
cd ttd-digital-ecdsa
npm install
```
Buat file `.env` di root proyek:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxxx
```
Jalankan:
```bash
npm run dev
```
Buka http://localhost:5173

## Skema Database (Supabase SQL Editor)
```sql
create table public_keys (
  id bigint generated always as identity primary key,
  name text not null,
  public_key_pem text not null,
  created_at timestamptz default now()
);
alter table public_keys enable row level security;
create policy "baca semua" on public_keys for select using (true);
create policy "publikasi" on public_keys for insert with check (true);
```

## Format Berkas Tanda Tangan (`.sig.json`)
```json
{
  "version": 1,
  "algorithm": "ECDSA",
  "curve": "P-256 (secp256r1)",
  "hash": "SHA-256",
  "document": { "name": "kontrak.txt", "size": 120, "sha256": "..." },
  "signature": { "r": "...", "s": "...", "base64": "..." },
  "signer": { "name": "Alice", "publicKey": "-----BEGIN PUBLIC KEY-----..." },
  "timestamp": "2026-11-27T07:00:00.000Z"
}
```

## Cara Pakai
1. Tab **Kunci**: isi nama → Bangkitkan → unduh kunci privat → Publikasikan kunci publik.
2. Tab **Tanda Tangan**: unggah dokumen + kunci privat, pilih kunci publik → Tandatangani → unduh `.sig.json`.
3. Tab **Verifikasi**: unggah dokumen + `.sig.json`, pilih kunci publik pengirim → Verifikasi.

## Penyusun
Aditya Putera Keliat — 11S24003
