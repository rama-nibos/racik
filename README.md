# Racik

Aplikasi resep masakan berbasis React Native dan Expo,
dibuat sebagai Tugas Praktikum Pemrograman Android (Kasus A).

## Tangkapan Layar

![Beranda Racik](dokumentasi/tugas-4.png)

## Fitur

- Daftar resep masakan dari API DummyJSON (`/recipes`) dalam grid dua kolom
- Pencarian resep berdasarkan nama atau asal masakan
- Filter **Semua** / **Tersimpan** dan filter tingkat kesulitan (**Semua**, **Easy**, **Medium**)
- Label warna tingkat kesulitan (`Easy` hijau, `Medium` kuning)
- Simpan resep favorit secara permanen dengan AsyncStorage (`resep-tersimpan`)
- Halaman detail resep: foto, asal masakan, porsi, kalori, daftar bahan, langkah memasak bernomor, tombol simpan, dan **Resep Serupa** berdasarkan tag
- Tarik untuk menyegarkan (*pull to refresh*) dan tampilan memuat / gagal dengan tombol Coba Lagi

## Cara Menjalankan

1. Jalankan `npm install`
2. Jalankan `npx expo start`, lalu scan QR code dengan Expo Go

Dibuat oleh: Muhammad Fithri Ramadhan (2310010633)
