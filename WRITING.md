# Menambah tulisan

## 1. Buat artikel

```bash
hugo new content posts/judul-artikel-anda/index.md
```

Nama folder menjadi URL: `/posts/judul-artikel-anda/`. Pakai huruf kecil dan tanda hubung.

## 2. Isi bagian atas

```yaml
---
title: "Judul artikel"
description: "Satu atau dua kalimat, maksimal sekitar 150 karakter."
date: 2026-12-25
tags: [Kubernetes, Bare Metal]
draft: true
---
```

- **tags:** minimal satu topik: Security, Kubernetes, Containers, CI/CD, Observability, Architecture, Infrastructure, Reliability, Teams. Topik menentukan tombol filter. Sesudahnya boleh ditambah tag khusus, misalnya Docker.
- Daftar topik ada di `config.toml` (`topics`).

## 3. Tulis isinya

- Mulai langsung dengan paragraf pembuka, tanpa judul "Introduction".
- Pakai `##` untuk bagian dan `###` untuk subbagian. Daftar isi dibuat otomatis.
- Beri nama bahasa pada blok kode (`bash`, `yaml`, `dockerfile`, `json`) supaya berwarna.
- Gambar: simpan di folder artikel, lalu tulis `![Penjelasan gambar](diagram.png)`. Ukuran dan format WebP diurus otomatis.
- Gambar preview link (opsional): simpan sebagai `cover.png`, 1200x630. Gambar ini tidak tampil di halaman. Tanpa file ini, dipakai gambar preview umum situs.

## 4. Lihat hasilnya

```bash
hugo server -D
```

Buka http://localhost:1313.

## 5. Terbitkan

Hapus baris `draft: true`, lalu:

```bash
git add content/posts/judul-artikel-anda
git commit -m "content: judul artikel"
git push
```

Netlify langsung membangun dan menerbitkannya. Pemeriksaan di GitHub gagal jika deskripsi atau topik belum diisi, atau jika ada link internal yang rusak.

## Mengubah artikel lama

- Isi berubah: perbarui `lastmod`.
- Nama folder berubah: tambahkan alamat lama, supaya link lama tetap jalan.

```yaml
aliases:
  - /posts/nama-lama/
```
