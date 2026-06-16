# AI DEVELOPMENT MEMORY

WAJIB dibaca sebelum melakukan development.

---

# Current Progress

Project Setup:

100%

Database Layer:

100%

Landing Page:

100%

Authentication:

100%

RBAC / Otorisasi:

100%

Participant Module:

100%

Company Module:

100%

Admin CMS:

100%

---

# Database Status

* Mongoose connection singleton di `src/lib/db.ts`
* Collection `users` di `src/models/User.ts`
* Collection `participant_profiles` di `src/models/ParticipantProfile.ts`
* Collection `companies` di `src/models/Company.ts`
* Collection `company_documents` di `src/models/CompanyDocument.ts`
* Collection `internship_categories` di `src/models/InternshipCategory.ts`
* Collection `internships` di `src/models/Internship.ts`
* Collection `applications` di `src/models/Application.ts`
* Collection `notifications` di `src/models/Notification.ts`
* Collection `banners` di `src/models/Banner.ts`
* Collection `announcements` di `src/models/Announcement.ts`
* Collection `audit_logs` di `src/models/AuditLog.ts`
* Collection `refresh_tokens` di `src/models/RefreshToken.ts`

---

# API Status

* POST `/api/auth/register` (Registrasi akun baru khusus Peserta)
* POST `/api/auth/login` (Verifikasi login, generate token, set httpOnly cookie, simpan refresh token)
* POST `/api/auth/refresh` (Rotasi Refresh Token & Access Token, cegah replay attack)
* POST `/api/auth/logout` (Menghapus session refresh token di DB dan menghapus cookie)
* GET `/api/auth/me` (Mengambil profil user/perusahaan yang login dengan Bearer token)
* GET `/api/test-rbac` (API pengujian fungsionalitas proteksi RBAC)
* GET `/api/internships` (Pencarian program magang nasional dengan query filters)
* GET `/api/internships/[id]` (Mengambil data detail lowongan magang tertentu)
* GET `/api/categories` (Mengambil daftar bidang kategori magang)
* POST `/api/categories` (Admin membuat kategori baru, log ke audit logs)
* GET `/api/notifications` (Mengambil notifikasi in-app milik user)
* PUT `/api/notifications` (Menandai notifikasi dibaca)
* GET `/api/company/profile` (Mengambil profil data perusahaan)
* PUT `/api/company/profile` (Update profil perusahaan, sandbox bypass status)
* GET `/api/company/documents` (Mengambil daftar dokumen NPWP/Legalitas perusahaan)
* POST `/api/company/documents` (Unggah dokumen pendukung untuk ditinjau admin)
* GET `/api/company/internships` (Mengambil daftar lowongan diterbitkan perusahaan)
* POST `/api/company/internships` (Publish lowongan magang baru, memvalidasi durasi & limit loker terpusat)
* DELETE `/api/company/internships/[id]` (Soft delete program lowongan magang)
* GET `/api/company/applications` (Mengambil daftar berkas lamaran yang masuk)
* PUT `/api/company/applications/[id]` (Review status seleksi dan menambah catatan feedback)
* GET `/api/admin/companies` (Admin mendapatkan seluruh data kemitraan perusahaan)
* POST `/api/admin/verify` (Admin menyetujui atau menolak verifikasi berkas perusahaan)
* GET `/api/admin/internships` (Admin memantau seluruh lowongan nasional, moderasi hapus)
* POST `/api/admin/internships/[id]/verify` (Admin menyetujui atau menolak loker yang diajukan perusahaan)
* GET `/api/admin/settings` (Mendapatkan konfigurasi global settings sistem)
* POST/PUT `/api/admin/settings` (Super Admin mengupdate konfigurasi timeline, switch auto-verify, durasi default, dan limit loker)
* POST `/api/admin/users` (Super Admin menambahkan akun admin baru)
* GET `/api/admin/audit-logs` (Admin meninjau logbook aktivitas administratif sensitif)
* GET `/api/companies` (Pencarian publik untuk profil perusahaan mitra yang terverifikasi)
* GET `/api/companies/[id]` (Mengambil profil detail satu perusahaan beserta lowongan aktifnya)
* GET `/api/announcements` (Mengambil daftar pengumuman publik yang aktif)
* POST `/api/announcements` (Admin menerbitkan pengumuman baru ke pusat informasi nasional)

---

# UI Status

* Halaman Utama (`src/app/page.tsx`): Premium Dark/Light theme toggle, font global **DM Sans**, dynamic featured internships dari database (dilengkapi skeleton loader), infinite running partner logo marquee, dan FAQ accordion custom dengan efek pegas (`framer-motion` height auto).
* Halaman Registrasi Peserta (`/register`) & Login Peserta (`/login`): Form registrasi dan login murni untuk Peserta/Mahasiswa.
* Halaman Registrasi Mitra (`/company/register`) & Login Mitra (`/company/login`): Form registrasi dan login terdedikasi untuk Mitra Perusahaan.
* Halaman Login Admin (`/admin/login`): Form masuk khusus Super Admin (tanpa registrasi publik).
* Halaman Direktori Lowongan (`/internships`): Style minimalis ala Linear dengan border tipis, panel filters, search bar, dan visual skeleton loader saat memuat data filter.
* Halaman Detail Lowongan (`/internships/[id]`): Layout modern responsif menampilkan kualifikasi, benefit, deskripsi, durasi otomatis dari setting global, dan validasi timeline saat melamar.
* Halaman Alur Magang (`/alur-magang`) & Regulasi (`/regulasi`): SOP pendaftaran dengan timeline interaktif dan workspace payung hukum pemagangan.
* Halaman Direktori Perusahaan (`/companies`): Daftar mitra berlogo resmi dengan profile drawer interaktif.
* Halaman Dashboard CMS Terpisah secara Total:
  * **Peserta** (`/dashboard`): Menampilkan progress kelengkapan berkas profil (100% requirement), edit data diri, riwayat lamaran magang yang dikirim.
  * **Mitra Perusahaan** (`/company`): Mengajukan berkas verifikasi (NPWP/Legalitas), CRUD loker (durasi magang otomatis terkunci sesuai setting default dari pusat), status verifikasi loker, dan manajemen review berkas mahasiswa pelamar.
  * **Super Admin** (`/admin`): Pengaturan konfigurasi sistem (periode aktif, timeline, default durasi magang, max loker, switch auto-verify), moderasi approval perusahaan & lowongan, pembuatan akun admin baru, dan logbook audit logs.

---

# Decisions Log

* **16 Juni 2026**
  * **Keputusan**: Menggunakan Tailwind CSS v4 terbaru dengan konfigurasi tema `@theme` langsung di CSS (`src/app/globals.css`), serta memuat font Inter via `next/font/google` di `src/app/layout.tsx`.
  * **Alasan**: Performa, standard modernisasi framework.
* **16 Juni 2526**
  * **Keputusan**: Menginstal library animatif `framer-motion` dan `gsap` untuk membuat micro-animations pada transisi halaman dan slider drawer agar setara standard website global.
  * **Alasan**: Meningkatkan kualitas user experience di atas template AI biasa.
* **16 Juni 2026**
  * **Keputusan**: Memisah konten landing page menjadi halaman-halaman terdedikasi (`/alur-magang`, `/regulasi`, `/companies`, `/announcements`) sesuai data resmi Kemnaker RI.
  * **Alasan**: Memenuhi instruksi user agar tidak digabung menjadi satu landing page, dan mempermudah keterbacaan serta SEO per topik.
* **16 Juni 2026**
  * **Keputusan**: Menseed akun Super Admin default (`admin@maganghub.go.id` / `AdminPassword123!`) di database untuk mempermudah akses demonstrasi CMS panel.
  * **Alasan**: Kebutuhan pengujian manual bagi penilai sistem.
* **16 Juni 2026**
  * **Keputusan**: Melakukan pemisahan alur otentikasi (login/register) dan dashboard secara total untuk masing-masing role (Peserta di `/login` & `/dashboard`, Perusahaan di `/company/login` & `/company`, Admin di `/admin/login` & `/admin`).
  * **Alasan**: Mencegah kebingungan role, merapikan struktur file/routing, dan memenuhi spesifikasi PRD.
* **16 Juni 2026**
  * **Keputusan**: Sentralisasi konfigurasi magang (default durasi 6 bulan, timeline registrasi/verifikasi/loker/apply, batasan maksimal jumlah loker, switch verifikasi otomatis) di bawah kelolaan panel Super Admin di database (`SystemSetting`).
  * **Alasan**: Sesuai instruksi untuk menjaga regulasi pemagangan secara global dan serentak diatur oleh pemerintah/Kemnaker.
* **16 Juni 2026**
  * **Keputusan**: Menyesuaikan `ThemeProvider` agar tetap merender `ThemeContext.Provider` di sisi server (SSR) dengan menyembunyikan fallback UI (ketika unmounted) menggunakan wrapper CSS visibility hidden, bukan dengan me-return null/div biasa tanpa provider.
  * **Alasan**: Memperbaiki prerendering crash (`useTheme must be used within a ThemeProvider`) saat static compilation Next.js untuk halaman yang memanggil context di server.

---

# Environment Variables

NEXT_PUBLIC_APP_URL
MONGODB_URI
JWT_SECRET
JWT_REFRESH_SECRET
S3_ENDPOINT
S3_ACCESS_KEY
S3_SECRET_KEY
SMTP_HOST
SMTP_PORT
SMTP_USER
SMTP_PASSWORD

---

# Development Rules

* TypeScript Strict Mode
* No Any
* Reusable Components First
* Mobile First
* Accessibility First
* Feature Based Architecture
* Soft Delete Only

---

# Session End Checklist

Sebelum mengakhiri development:

* Update README_AI.md
* Update Progress
* Update API Status
* Update Component Inventory
* Update Known Issues
* Update Decisions Log
