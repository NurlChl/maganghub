"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { motion } from "framer-motion";
import { 
  UserPlus, FileCheck, CheckCircle2, Search, Send, FileText, 
  ArrowRight, ShieldCheck, HelpCircle, Building2, BadgeAlert, Plus
} from "lucide-react";

export default function AlurMagangPage() {
  const [activeRole, setActiveRole] = useState<"participant" | "company">("participant");

  const participantSteps = [
    {
      icon: UserPlus,
      title: "1. Registrasi Akun",
      desc: "Lakukan registrasi akun pada portal MagangHub RI. Isi email aktif dan verifikasi kata sandi Anda.",
    },
    {
      icon: FileText,
      title: "2. Lengkapi Profil 100%",
      desc: "Isi data diri lengkap, latar belakang pendidikan, keahlian, riwayat pengalaman, serta unggah berkas CV dan KTP wajib.",
    },
    {
      icon: Search,
      title: "3. Temukan Lowongan Magang",
      desc: "Gunakan fitur direktori dengan filter kategori, tipe kerja (onsite/remote/hybrid), dan durasi untuk menemukan program ideal.",
    },
    {
      icon: Send,
      title: "4. Ajukan Lamaran (Apply)",
      desc: "Kirim berkas lamaran Anda secara digital. Sistem akan memvalidasi kelengkapan berkas Anda secara otomatis sebelum terkirim.",
    },
    {
      icon: FileCheck,
      title: "5. Evaluasi & Interview",
      desc: "Pantau status berkas secara berkala. Mitra perusahaan akan melakukan seleksi administratif dan wawancara internal.",
    },
    {
      icon: CheckCircle2,
      title: "6. Diterima & Kontrak Magang",
      desc: "Jika dinyatakan lolos, Anda akan menandatangani Perjanjian Kerja Magang resmi secara tertulis dan siap memulai program.",
    },
  ];

  const companySteps = [
    {
      icon: Building2,
      title: "1. Registrasi Perusahaan",
      desc: "Daftarkan identitas badan usaha Anda, masukkan nama, deskripsi singkat, website, dan alamat kantor pusat.",
    },
    {
      icon: ShieldCheck,
      title: "2. Submit Berkas Verifikasi",
      desc: "Unggah dokumen NPWP dan Akta Legalitas perusahaan. Tim Administrator Kemnaker RI akan memverifikasi legalitas berkas Anda.",
    },
    {
      icon: Plus,
      title: "3. Terbitkan Lowongan (Publish)",
      desc: "Setelah diverifikasi, Anda dapat membuat lowongan magang dengan detail kualifikasi, benefit uang saku, kuota, dan durasi.",
    },
    {
      icon: UserPlus,
      title: "4. Evaluasi Berkas Pelamar",
      desc: "Tinjau data akademik pelamar, unduh CV/KTP mereka secara langsung, dan saring kandidat yang sesuai kualifikasi.",
    },
    {
      icon: Send,
      title: "5. Jadwal Interview & Seleksi",
      desc: "Perbarui status kandidat menjadi Shortlisted atau Interview, serta kirimkan pesan instruksi kelanjutan tes secara tertulis.",
    },
    {
      icon: CheckCircle2,
      title: "6. Diterima Magang",
      desc: "Selesaikan proses seleksi dengan mempublikasikan status pendaftaran Diterima (Accepted) dan terbitkan Perjanjian Magang.",
    },
  ];

  const currentSteps = activeRole === "participant" ? participantSteps : companySteps;

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-200 transition-colors duration-200">
        
        {/* Hero Section */}
        <section className="border-b border-zinc-100 dark:border-zinc-800 py-24 bg-zinc-50/50 dark:bg-zinc-900/10">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 mb-6"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-100" />
              SOP Resmi Penyelenggaraan Pemagangan
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6"
            >
              Alur Program MagangHub
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-base text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed"
            >
              Prosedur pendaftaran terintegrasi satu pintu bagi pencari magang (mahasiswa/lulusan baru) dan penyedia magang (mitra perusahaan nasional) sesuai standard industri.
            </motion.p>

            {/* Toggle Switch */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-10 inline-flex p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800"
            >
              <button
                onClick={() => setActiveRole("participant")}
                className={`px-5 py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  activeRole === "participant"
                    ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                Untuk Pencari Magang
              </button>
              <button
                onClick={() => setActiveRole("company")}
                className={`px-5 py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  activeRole === "company"
                    ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                Untuk Mitra Perusahaan
              </button>
            </motion.div>
          </div>
        </section>

        {/* Timeline Section */}
        <section className="py-20 max-w-3xl mx-auto px-6">
          <div className="relative border-l border-zinc-200 dark:border-zinc-800 pl-8 space-y-12">
            
            {currentSteps.map((step, idx) => {
              const StepIcon = step.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="relative group"
                >
                  {/* Timeline bullet icon */}
                  <span className="absolute left-[-49px] top-0.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-9 h-9 rounded-full flex items-center justify-center text-zinc-900 dark:text-zinc-100 group-hover:border-zinc-900 dark:group-hover:border-zinc-100 transition-colors shadow-xs">
                    <StepIcon className="w-4 h-4" />
                  </span>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
                      {step.title}
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-xl">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}

          </div>
        </section>

        {/* Call to action section */}
        <section className="border-t border-zinc-100 dark:border-zinc-800 py-20 bg-zinc-50/30 dark:bg-zinc-900/10">
          <div className="max-w-xl mx-auto px-6 text-center space-y-6">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">Siap Memulai Program Pemagangan?</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Bergabunglah bersama ribuan talenta nasional dan rasakan pengalaman magang terstandarisasi dengan payung hukum yang kuat.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                href="/register"
                className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-[6px] px-6 py-2.5 text-xs font-semibold shadow-xs flex items-center justify-center gap-1 transition-colors"
              >
                Daftar Akun
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/internships"
                className="bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 rounded-[6px] px-6 py-2.5 text-xs font-semibold shadow-xs flex items-center justify-center transition-colors dark:bg-zinc-900 dark:hover:bg-zinc-850 dark:border-zinc-800 dark:text-zinc-200"
              >
                Cari Lowongan Magang
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}
