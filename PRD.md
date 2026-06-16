# PRODUCT REQUIREMENT DOCUMENT (PRD)

## Project Name

Magang Platform Indonesia

---

# Vision

Membangun platform manajemen magang nasional modern yang mempertemukan peserta dan perusahaan dalam satu ekosistem digital yang aman, cepat, dan mudah digunakan.

Flow bisnis mengikuti MagangHub Kemnaker namun dengan pengalaman pengguna yang jauh lebih modern, intuitif, dan scalable.

---

# Core Objectives

* Mempermudah peserta mencari program magang
* Mempermudah perusahaan membuka program magang
* Mempermudah proses verifikasi perusahaan
* Memusatkan seluruh proses dalam satu platform
* Menyediakan dashboard monitoring untuk admin

---

# User Roles

## Guest

Dapat:

* Melihat homepage
* Melihat lowongan
* Melihat detail perusahaan
* Melihat FAQ

Tidak dapat:

* Melamar
* Menyimpan lowongan

---

## Participant

Dapat:

* Registrasi
* Login
* Melengkapi profil
* Upload dokumen
* Melamar magang
* Melihat status lamaran
* Bookmark lowongan

---

## Company

Dapat:

* Registrasi perusahaan
* Submit verifikasi
* Membuat lowongan magang
* Mengelola lowongan
* Mengelola pelamar

---

## Super Admin

Dapat:

* Verifikasi perusahaan
* Mengelola peserta
* Mengelola lowongan
* Mengelola kategori
* Mengelola banner
* Mengelola pengumuman
* Mengelola seluruh sistem

---

# Main Modules

## Public Website

### Homepage

Sections:

* Hero
* Search Internship
* Statistics
* Featured Internship
* How It Works
* Partner Companies
* Testimonials
* FAQ
* Footer

### Internship Listing

Filter:

* Lokasi
* Remote
* Kategori
* Durasi
* Perusahaan

### Internship Detail

Informasi:

* Judul
* Perusahaan
* Lokasi
* Durasi
* Kuota
* Persyaratan
* Benefit
* Deadline

---

# Participant Module

## Profile Completion

Personal Information

Education

Skills

Experience

Portfolio

Documents

### Required Documents

* CV
* KTP
* KTM (optional)
* Sertifikat (optional)

Profile harus 100% lengkap sebelum dapat melamar.

---

## Application Process

Flow:

Cari Magang
→ Detail
→ Apply
→ Konfirmasi Data
→ Submit

Status:

* Submitted
* Reviewed
* Shortlisted
* Interview
* Accepted
* Rejected

---

# Company Module

## Company Registration

Data:

* Nama Perusahaan
* Email
* Password

---

## Company Verification

Data:

* Nama Perusahaan
* NPWP
* Legalitas
* Website
* Alamat
* Logo

Status:

* Pending
* Approved
* Rejected

---

## Internship Management

CRUD:

* Create
* Read
* Update
* Archive

Field:

* Judul
* Deskripsi
* Persyaratan
* Benefit
* Kuota
* Durasi
* Lokasi
* Deadline

---

# Admin CMS

## Dashboard

Menampilkan:

* Total Peserta
* Total Perusahaan
* Total Lowongan
* Total Lamaran

## Modules

* User Management
* Company Verification
* Internship Management
* Category Management
* Announcement Management
* Banner Management
* Audit Logs
* Settings

---

# Notification System

Trigger:

* Perusahaan diverifikasi
* Lamaran masuk
* Status lamaran berubah
* Lowongan ditutup

Channel:

* Email
* In App Notification

---

# Technical Requirements

Frontend:

* Next.js
* TypeScript
* Tailwind CSS

Backend:

* Next.js Server Actions
* API Routes

Database:

* MongoDB

Authentication:

* JWT
* Refresh Token

Storage:

* S3 Compatible Storage

Deployment:

* Docker
* VPS / Cloud

---

# Non Functional Requirements

* Mobile First
* Lighthouse > 90
* Accessibility AA
* SEO Friendly
* Secure by Default
* Scalable Architecture
