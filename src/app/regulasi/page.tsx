"use client";

import React, { useState } from "react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, ShieldCheck, Scale, Library, HelpCircle, 
  ChevronDown, BookOpen, AlertTriangle, ChevronRight, Download
} from "lucide-react";

export default function RegulasiPage() {
  const [activeReg, setActiveReg] = useState<string | null>("permenaker-6-2020");

  const regulations = [
    {
      id: "permenaker-6-2020",
      title: "Permenaker No. 6 Tahun 2020",
      subtitle: "Penyelenggaraan Pemagangan di Dalam Negeri",
      desc: "Peraturan menteri ini merupakan landasan teknis utama operasional pemagangan di Indonesia, yang mengatur hak, kewajiban, tata cara, serta pelaporan program magang.",
      points: [
        {
          head: "Perjanjian Tertulis Wajib",
          body: "Magang wajib diselenggarakan berdasarkan Perjanjian Pemagangan yang ditandatangani tertulis antara peserta dengan pengusaha, yang memuat hak dan kewajiban masing-masing."
        },
        {
          head: "Hak Uang Saku",
          body: "Peserta magang berhak mendapatkan uang saku (mencakup uang transport, uang makan, dan insentif), jaminan sosial kecelakaan kerja dan kematian, serta sertifikat magang."
        },
        {
          head: "Kewajiban Perusahaan",
          body: "Perusahaan wajib menyediakan mentor magang (pembimbing), menyusun program kurikulum pelatihan kerja, menyediakan fasilitas K3, dan melaporkan berkas evaluasi akhir secara berkala."
        },
        {
          head: "Bukan Hubungan Karyawan",
          body: "Pemagangan berstatus sebagai bagian pelatihan kerja, bukan hubungan kerja formal. Namun jika tidak ada kontrak tertulis, hubungan tersebut secara hukum dapat beralih menjadi hubungan kerja."
        }
      ]
    },
    {
      id: "uu-13-2003",
      title: "UU No. 13 Tahun 2003 Ketenagakerjaan",
      subtitle: "Bab V, Pasal 21 s.d. Pasal 29 tentang Pemagangan",
      desc: "Undang-Undang payung ketenagakerjaan nasional yang melegitimasi bahwa setiap pencari kerja berhak memperoleh kompetensi kerja melalui pelatihan sistem magang terstandarisasi.",
      points: [
        {
          head: "Definisi Legal Pemagangan",
          body: "Bagian dari sistem pelatihan kerja yang diselenggarakan secara terpadu antara pelatihan di lembaga latihan dengan bekerja secara langsung di bawah bimbingan dan pengawasan instruktur."
        },
        {
          head: "Validitas Program Kerja",
          body: "Pemagangan yang diselenggarakan tidak memenuhi ketentuan tertulis dianggap tidak sah, dan hak peserta magang secara hukum disamakan dengan hak pekerja/buruh perusahaan."
        },
        {
          head: "Pengakuan Kompetensi",
          body: "Setiap peserta yang menyelesaikan program berhak mengikuti uji kompetensi untuk memperoleh sertifikat pengakuan kualifikasi keahlian berskala nasional."
        }
      ]
    },
    {
      id: "larangan-biaya",
      title: "Larangan Pungutan Biaya",
      subtitle: "Proteksi Peserta & Transparansi Rekrutmen",
      desc: "Ketentuan ketenagakerjaan menegaskan perlindungan penuh bagi mahasiswa dan pencari kerja dari tindak eksploitasi rekrutmen berbayar.",
      points: [
        {
          head: "Nol Pungutan (Zero-Fee)",
          body: "Perusahaan penyelenggara dilarang keras menarik biaya pendaftaran, biaya seragam, jaminan uang muka, atau potongan administrasi apa pun dari pelamar magang."
        },
        {
          head: "Sanksi Pelanggaran",
          body: "Mitra usaha yang terbukti melakukan komersialisasi program magang akan dicabut hak penerbitan lowongan di portal MagangHub dan dilaporkan ke Pengawas Ketenagakerjaan Kemnaker RI."
        }
      ]
    }
  ];

  const currentReg = regulations.find(r => r.id === activeReg) || regulations[0];

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-200 transition-colors duration-200">
        
        {/* Header Hero */}
        <section className="border-b border-zinc-100 dark:border-zinc-800 py-24 bg-zinc-50/50 dark:bg-zinc-900/10">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 mb-6"
            >
              <Scale className="w-3.5 h-3.5 text-zinc-950 dark:text-zinc-100" />
              Payung Hukum Regulasi Resmi
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6"
            >
              Dasar Hukum & Regulasi
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="text-base text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed"
            >
              Penyelenggaraan pemagangan dalam negeri diatur secara tertulis untuk menjamin keadilan bagi perusahaan mitra dan memberikan proteksi hukum bagi mahasiswa/peserta magang.
            </motion.p>
          </div>
        </section>

        {/* Legal Document Workspace Layout */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Left Selector Sidebar */}
            <div className="space-y-2 lg:col-span-1">
              <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider px-3 mb-4">Daftar Dokumen Hukum</p>
              {regulations.map((reg) => (
                <button
                  key={reg.id}
                  onClick={() => setActiveReg(reg.id)}
                  className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-left text-xs font-semibold transition-all cursor-pointer ${
                    activeReg === reg.id
                      ? "bg-zinc-900 dark:bg-zinc-105 text-white dark:text-zinc-900"
                      : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
                >
                  <span>{reg.title}</span>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${activeReg === reg.id ? "rotate-90 lg:rotate-0" : ""}`} />
                </button>
              ))}
            </div>

            {/* Right Document viewer content */}
            <div className="lg:col-span-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentReg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 sm:p-8 space-y-8 shadow-xs"
                >
                  {/* Title Area */}
                  <div className="border-b border-zinc-100 dark:border-zinc-850 pb-6 space-y-2">
                    <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono">
                      <Library className="w-4 h-4 text-zinc-900 dark:text-zinc-100" />
                      KONSTITUSI REPUBLIK INDONESIA
                    </div>
                    <h2 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">{currentReg.title}</h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">{currentReg.subtitle}</p>
                  </div>

                  {/* Summary / Description */}
                  <p className="text-sm text-zinc-650 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-950 p-4 rounded-lg border border-zinc-100 dark:border-zinc-850 font-normal">
                    {currentReg.desc}
                  </p>

                  {/* Core points list */}
                  <div className="space-y-6">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Butir-Butir Utama Regulasi</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {currentReg.points.map((point, idx) => (
                        <div key={idx} className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-lg hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xs transition-all duration-200 space-y-2">
                          <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4 text-zinc-500" />
                            {point.head}
                          </h4>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
                            {point.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Exclusions Notice */}
                  {currentReg.id === "larangan-biaya" && (
                    <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-105 dark:border-red-900/30 text-red-800 dark:text-red-400 text-xs flex gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>PENTING:</strong> Segala bentuk rekrutmen magang yang meminta pembayaran biaya di awal dengan kedok seleksi/pelatihan pra-kerja adalah <strong>Tindakan Penipuan</strong>. Laporkan pelanggaran tersebut melalui pusat bantuan.
                      </div>
                    </div>
                  )}

                  {/* Download PDF button simulation */}
                  <div className="border-t border-zinc-100 dark:border-zinc-850 pt-6 flex justify-end">
                    <button
                      onClick={() => alert("Mengunduh salinan resmi dokumen hukum (Simulasi PDF)...")}
                      className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-[6px] px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Unduh Salinan Undang-Undang
                    </button>
                  </div>

                </motion.div>
              </AnimatePresence>
            </div>

          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}
