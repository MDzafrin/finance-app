# Wealthline — Setup Guide

## 1. Buat project Supabase
1. Buat project baru di https://supabase.com
2. Buka SQL Editor, jalankan SQL skema yang sudah diberikan Claude di chat
3. Buka Project Settings > API, salin `Project URL` dan `anon public key`

## 2. Konfigurasi environment
1. Salin `.env.example` menjadi `.env`
2. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dengan nilai dari langkah 1

## 3. Jalankan lokal (opsional, untuk cek dulu)
```
npm install
npm run dev
```

## 4. Build untuk deploy ke Netlify
```
npm install
npm run build
```
Ini akan menghasilkan folder `dist/`. Drag & drop folder `dist` ke Netlify seperti biasa.

PENTING: Netlify butuh environment variable juga (Site settings > Environment variables),
isi dengan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY yang sama, lalu trigger rebuild
kalau kamu build langsung di Netlify. Kalau kamu upload folder `dist` hasil build lokal
(seperti biasa kamu lakukan), pastikan `.env` sudah benar SEBELUM menjalankan `npm run build`,
karena Vite meng-inject env variable saat build, bukan saat runtime.

## 5. Daftar akun pertama
Buka aplikasinya, klik "Daftar", buat akun. Supabase akan minta verifikasi email
(bisa dimatikan di Authentication > Providers > Email > "Confirm email" kalau mau
langsung pakai tanpa verifikasi, cocok untuk pemakaian pribadi).

## 6. Mulai pakai
1. Tambah minimal satu Akun/Rekening dulu (halaman Transaksi > "+ Akun")
2. Tambah beberapa Kategori (opsional, atau pakai SQL seed yang sudah disiapkan)
3. Mulai catat transaksi — dashboard akan otomatis update secara real-time
