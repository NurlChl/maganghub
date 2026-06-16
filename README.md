# MagangHub Redesign — Platform Manajemen Magang Nasional

MagangHub Redesign adalah platform manajemen pemagangan nasional modern. Sistem ini mempertemukan calon peserta magang (mahasiswa / lulusan baru) dengan mitra perusahaan (BUMN, Startup, Enterprise) dalam satu ekosistem digital yang diawasi langsung oleh **Kementerian Ketenagakerjaan RI**.

Desain visual platform ini dirancang dengan estetika **Linear App (Light Mode)** yang mengedepankan kesederhanaan teknis, tipografi rapat, garis pembatas tipis, bento-grid, dan animasi transisi yang halus (*framer-motion*).

---

## 🛠️ Tech Stack & Modul Utama

1. **Frontend**: Next.js App Router (v16), React 19, TypeScript, Tailwind CSS, Framer Motion.
2. **Backend**: Next.js Server-side Route Handlers, Mongoose ODM.
3. **Database**: MongoDB (Mongoose singleton connection).
4. **Keamanan**: JWT Access Token (JSON) & HTTP-Only Secure Refresh Token Rotation (RTR).
5. **RBAC**: Role-Based Access Control dengan custom guard untuk 3 peran (*Super Admin, Company, Participant*).

---

## 🔑 Akun & Kredensial Pengujian (Sandbox Seeding)

Saat pertama kali Anda mengakses portal (Homepage / Direktori), sistem akan secara otomatis melakukan seeding data dasar ke database MongoDB Anda (Kategori, Perusahaan Mitra, Lowongan Magang, Akun Simulasi). 

Anda dapat menggunakan kredensial di bawah ini untuk menguji masing-masing dashboard:

### 1. Super Admin (CMS Panel)
Akses untuk memverifikasi perusahaan & lowongan magang, mengelola kategori, mengatur periode/timeline pendaftaran, dan memantau audit logbook sistem.
* **Email**: `admin@maganghub.go.id`
* **Password**: `AdminPassword123!`
* **Cara Akses**: Masuk via halaman terdedikasi di `/admin/login` (diarahkan ke CMS dashboard di `/admin`).

### 2. Mitra Perusahaan (Company Control Center)
Akses untuk melengkapi profil legalitas, mengajukan verifikasi berkas NPWP/akta, menerbitkan program lowongan, dan mengevaluasi status berkas pelamar masuk.
* **Email**: `goto@company.com` | `telkom@company.com` | `vercel@company.com` | `linear@company.com`
* **Password**: `Password123!`
* **Cara Akses**: Masuk via halaman khusus di `/company/login` atau daftarkan perusahaan baru di `/company/register` (diarahkan ke CMS dashboard di `/company`).

### 3. Peserta Magang (Participant Workspace)
Akses untuk melengkapi CV/KTP hingga 100%, menjelajahi lowongan magang, melamar program magang, dan memantau status lamaran.
* **Cara Akses**: Buat akun baru di halaman khusus `/register` dan login di `/login` (diarahkan ke dashboard di `/dashboard` & profil di `/dashboard/profile`).

---

## ⚙️ Cara Kerja Sistem (Workflows)

### A. Alur Pencari Magang (Peserta)
1. **Registrasi Akun**: Melakukan registrasi di halaman `/register` khusus untuk Peserta.
2. **Kelengkapan Profil 100%**: Mengisi Tab Data Diri (20%), Pendidikan (20%), Keahlian (15%), Pengalaman (15%), berkas CV (15%), dan berkas KTP (15%). 
   > ⚠️ **Aturan Bisnis**: Berkas lamaran ke perusahaan hanya diizinkan terkirim jika kelengkapan profil Anda telah mencapai **100%**. Jika kurang dari 100%, sistem akan memblokir tombol lamaran dan mengarahkan peserta ke editor berkas.
3. **Cari & Lamar**: Menjelajahi program magang di direktori dan mengirimkan lamaran. Sistem memvalidasi timeline pendaftaran dan mencegah lamaran ganda pada lowongan yang sama.
4. **Pantau Notifikasi & Evaluasi**: Peserta menerima notifikasi in-app ketika perusahaan mengubah status lamaran mereka (*Reviewed, Shortlisted, Interview, Accepted, Rejected*).

### B. Alur Mitra Perusahaan (Penyedia Magang)
1. **Pendaftaran & Legalitas**: Mendaftarkan akun perusahaan di `/company/register` dan masuk via `/company/login`.
2. **Pengajuan Verifikasi (Legal Docs)**: Mengunggah data NPWP dan berkas pendirian untuk peninjauan Admin. Status awal adalah `Pending`. Admin harus menyetujui dokumen ini sebelum perusahaan dapat memposting lowongan magang.
3. **Penerbitan Lowongan (Publish)**: Setelah perusahaan berstatus `Approved`, fitur pembuatan lowongan magang akan terbuka. Durasi magang secara otomatis terkunci mengikuti default global (misalnya 6 bulan) yang diatur oleh Super Admin di panel pusat. Batas jumlah lowongan yang dapat diterbitkan per periode dibatasi oleh limit sistem global.
4. **Penyaringan Berkas Pelamar**: Meninjau data IPK, kompetensi, dan tautan berkas CV/KTP dari mahasiswa yang melamar. Perusahaan dapat mengubah status lamaran dan menambahkan catatan instruksi (misal jadwal wawancara).

### C. Alur Pengelola (Super Admin CMS)
1. **Persetujuan Kemitraan & Lowongan**: Memeriksa berkas legalitas perusahaan berstatus `Pending` serta lowongan baru yang diajukan oleh perusahaan (bisa diatur manual atau otomatis lewat switch auto-verify).
2. **Pengaturan Global**: Mengatur periode timeline pembukaan/penutupan pendaftaran, batasan maksimal jumlah loker per perusahaan, dan durasi magang default sistem.
3. **Kelola Kategori**: Mendaftarkan bidang klasifikasi baru (seperti Teknologi, Desain, Pemasaran) yang secara langsung memperbarui filter direktori.
4. **Audit Trail**: Memantau daftar log audit nasional untuk menjaga integritas operasional sistem dari tindakan administratif sensitif.

---

## 🚀 Instalasi & Menjalankan Proyek Lokal

1. **Clone Proyek & Install Dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Konfigurasi Environment**:
   Salin berkas `.env.local` dan sesuaikan URL database MongoDB Anda:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/maganghub-redesign
   JWT_SECRET=super-secret-key-maganghub-v16
   JWT_REFRESH_SECRET=super-refresh-secret-key-maganghub-v16
   ```
3. **Jalankan Mode Development**:
   ```bash
   npm run dev
   ```
4. **Verifikasi Build Produksi**:
   ```bash
   npm run build
   ```

---

## 🎨 Visual Design System (Linear Aesthetic)
* **Warna Dasar**: Putih (`#FFFFFF`), Abu-abu Terang (`#FAFBFB`), Garis Batas (`#E5E7EB` / `#ECECF0`), Teks Utama (`#09090B`).
* **Radius Border**: Tajam dan modern (Tombol `6px`, Kartu Grid `8px`).
* **Motion & Interaktivitas**: Menggunakan library `framer-motion` untuk efek spring dan fade transisi halaman yang memukau tanpa memperlambat waktu respon website.
