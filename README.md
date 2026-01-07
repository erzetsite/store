# Toko Cloudflare Pages (React + Hono + Google Sheets)

Ini adalah katalog e-commerce serverless yang ditenagai oleh Cloudflare Pages.
- **Frontend**: React + Vite + TypeScript
- **Backend**: Hono (berjalan di Cloudflare Pages Functions)
- **Database**: Google Sheets (Read-Only / Hanya Baca)

## Instruksi Setup

### 1. Setup Google Cloud (Langkah Demi Langkah)
Agar aplikasi bisa membaca data dari Google Sheet Anda, kita perlu membuat "Service Account" (akun robot) dan memberinya akses ke file spreadsheet Anda.

1. **Buat Project**:
   - Buka [Google Cloud Console](https://console.cloud.google.com/).
   - Klik dropdown project di bagian atas, lalu klik **"New Project"**.
   - Beri nama (misal: `toko-online`), lalu klik **"Create"**. Pastikan project tersebut terpilih.

2. **Aktifkan Google Sheets API**:
   - Di kolom pencarian bagian atas, ketik **"Google Sheets API"**.
   - Klik hasil pencarian (Marketplace), lalu klik tombol **"ENABLE"**.

3. **Buat Service Account**:
   - Buka menu navigasi (garis tiga di kiri atas) -> **"IAM & Admin"** -> **"Service Accounts"**.
   - Klik tombol **"+ CREATE SERVICE ACCOUNT"** di bagian atas.
   - **Step 1**: Isi "Service account name" (misal: `bot-toko`). Klik **"Create and Continue"**.
   - **Step 2 (Role)**: Lewati saja (klik "Continue").
   - **Step 3**: Klik **"Done"**.

4. **Buat Kunci (JSON Key)**:
   - Di daftar Service Accounts, klik pada email service account yang baru saja Anda buat (formatnya mirip: `bot-toko@nama-project.iam.gserviceaccount.com`).
   - Masuk ke tab **"KEYS"**.
   - Klik **"ADD KEY"** -> **"Create new key"**.
   - Pilih tipe **"JSON"** dan klik **"CREATE"**.
   - File `.json` akan otomatis terunduh ke komputer Anda. **Simpan file ini, jangan sampai hilang!**

5. **Share Google Sheet**:
   - Buka file JSON yang tadi diunduh dengan text editor (Notepad, VS Code, dll).
   - Cari tulisan `"client_email"`. Copy email tersebut.
   - Buka Google Sheet yang berisi data produk Anda.
   - Klik tombol **"Share" (Bagikan)** di pojok kanan atas.
   - Paste email service account tadi, pilih akses **"Viewer" (Penglihat)**, lalu klik **"Send" (Kirim)**.

### 2. Environment Variables (Variabel Lingkungan)
Anda perlu mengatur "rahasia" agar aplikasi bisa login.

**Variabel yang dibutuhkan:**
- `GOOGLE_SHEET_ID`: ID dari URL Google Sheet Anda.
  - Contoh URL: `https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit`
  - ID-nya adalah: `1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`: Isi dengan `client_email` dari file JSON.
- `GOOGLE_PRIVATE_KEY`: Isi dengan `private_key` dari file JSON.
  - **Penting**: Copy **semua** isi private key termasuk `-----BEGIN PRIVATE KEY-----` sampai `-----END PRIVATE KEY-----`.

---

**Untuk Development Lokal (di komputer sendiri):**
Buat file bernama `.dev.vars` di folder utama project (jangan commit file ini ke Git!). Isinya seperti ini:

```ini
GOOGLE_SHEET_ID="masukkan_id_sheet_disini"
GOOGLE_SERVICE_ACCOUNT_EMAIL="bot-toko@nama-project.iam.gserviceaccount.com"
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEv... (pastikan satu baris panjang atau format \n) ...\n-----END PRIVATE KEY-----\n"
```
*Tips: Jika terjadi error saat copy private key di file .dev.vars, pastikan baris baru diganti dengan karakter `\n` agar menjadi satu baris panjang.*

### 3. Struktur Google Sheet
Gunakan file `spreadsheet_template.csv` sebagai contoh. Kolom (Header) harus persis seperti ini:

1. `Nama` (Kolom A)
2. `Kategori` (Kolom B)
3. `url_image` (Kolom C)
4. `Harga` (Kolom D) - Hanya angka (contoh: 15000)
5. `Stok` (Kolom E) - Hanya angka (contoh: 100)
6. `Deskripsi` (Kolom F)

### 4. Menjalankan Aplikasi

Install semua library dulu:
```bash
npm install
```

Jalankan server lokal (mode full-stack dengan backend):
```bash
npx wrangler pages dev .
```
Aplikasi akan berjalan di `http://localhost:8788`.

*Catatan: `npm run dev` hanya menjalankan frontend (React), backend tidak akan jalan.*

### 5. Deployment ke Cloudflare
1. Push kode ini ke GitHub/GitLab.
2. Masuk ke dashboard Cloudflare -> **Pages**.
3. Connect to Git -> Pilih repository ini.
4. Setting Build:
   - **Build Command**: `npm run build`
   - **Build Output Directory**: `dist`
5. Masukkan **Environment Variables** (langkah 2) di pengaturan Cloudflare Pages.
6. Klik **Save and Deploy**.
