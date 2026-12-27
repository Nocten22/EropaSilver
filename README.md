# Eropa Silver

**Sistem Informasi Penjualan dan Pemesanan Perhiasan Toko Eropa Silver Berbasis Web**

Aplikasi web statis tanpa framework (*Vanilla HTML, CSS, & JavaScript*) untuk katalog, penjualan, dan pemesanan kustom perhiasan perak murni 925. Proyek ini dilengkapi simulasi manajemen data berbasis `localStorage` serta skema basis data relasional SQL.

---

## Fitur Utama

- **Katalog Perhiasan 925 (`index.html`)**
  - 5 kategori utama (**Kalung, Gelang, Anting, Cincin, Liontin**) dengan 17 model perhiasan.
  - Perhitungan harga otomatis berbasis gramasi (`berat × tarif per gram × Rp 1.000`).
- **Autentikasi & Registrasi (`login.html`)**
  - Login dengan deteksi peran otomatis (**Pelanggan**, **Admin Operasional**, dan **Pemilik Toko**).
  - Pendaftaran akun member baru secara mandiri.
- **Dashboard Pelanggan (`pelanggan.html`)**
  - Melihat riwayat transaksi & status pesanan.
  - Unggah bukti pembayaran dan pantau progres pesanan kustom (*custom order*).
- **Dashboard Admin Operasional (`admin.html`)**
  - Manajemen katalog & stok perhiasan.
  - Verifikasi pembayaran pelanggan dan pembaruan tahap produksi pesanan kustom (*Desain Disetujui → Peleburan → Pemolesan → Dikirim*).
- **Dashboard Pemilik / Owner (`owner.html`)**
  - Ringkasan eksekutif penjualan, performa kategori, dan manajemen staf operasional.
- **Laporan Harga Gramasi (`laporan-harga.html`)**
  - Rekapitulasi daftar berat, tarif per gram, dan harga seluruh model perhiasan.

---

## Teknologi yang Digunakan

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (tanpa framework / tanpa build step)
- **Penyimpanan Sisi Klien:** Browser `localStorage`
- **Basis Data (Skema SQL):** MySQL / MariaDB (`database/schema_eropa_silver.sql`)

---

## Struktur Proyek

```text
EropaSilver/
├── index.html                   # Halaman utama & katalog perhiasan
├── login.html                   # Halaman masuk & registrasi member
├── pelanggan.html               # Dashboard pelanggan
├── admin.html                   # Dashboard admin operasional
├── owner.html                   # Dashboard pemilik toko
├── laporan-harga.html           # Laporan daftar harga & gramasi
├── logo_128x128.png             # Logo utama aplikasi
├── assets/
│   ├── css/
│   │   └── style.css            # Stylesheet utama
│   ├── js/
│   │   ├── store.js             # Data master, sesi autentikasi, & state localStorage
│   │   └── app.js               # Logika interaksi antarmuka
│   └── img/
│       ├── Foto Perhiasan/      # Foto produk per kategori
│       └── logo/                # Aset logo & favicon
└── database/
    └── schema_eropa_silver.sql  # Skema tabel & seed data MySQL/MariaDB
```

---

## Cara Menjalankan Proyek

1. **Clone repository:**
   ```bash
   git clone https://github.com/Nocten22/EropaSilver.git
   cd EropaSilver
   ```
2. **Jalankan di browser:**
   - Buka langsung file `index.html` di browser, **atau**
   - Gunakan server lokal seperti ekstensi **Live Server** di VS Code, atau jalankan perintah berikut:
     ```bash
     python3 -m http.server 8000
     ```
     Lalu buka `http://localhost:8000` di browser.

3. **Opsional — Import skema database:**
   Jika ingin menggunakan skema basis data pada MySQL/MariaDB, jalankan file `database/schema_eropa_silver.sql`:
   ```bash
   mysql -u root -p < database/schema_eropa_silver.sql
   ```

---

## Akun Demo

Gunakan kredensial berikut pada halaman `login.html` untuk mencoba masing-masing peran:

| Peran | Email | Kata Sandi |
| :--- | :--- | :--- |
| **Pelanggan Member** | `paril@gmail.com` | `eropasilver2026` |
| **Admin Operasional** | `rina.admin@eropasilver.id` | `eropasilver2026` |
| **Pemilik Toko (Owner)** | `owner@eropasilver.id` | `eropasilver2026` |

---

## Lisensi

Proyek ini dikembangkan untuk kebutuhan Sistem Informasi Toko Perhiasan **Eropa Silver**.
