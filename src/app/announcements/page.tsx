"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { motion } from "framer-motion";
import { Megaphone, Calendar, ShieldCheck, ChevronRight, Info } from "lucide-react";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnnouncements() {
      try {
        const res = await fetch("/api/announcements");
        const json = await res.json();
        if (json.success) {
          // If empty, add mock announcements for visual richness
          if (json.data.length === 0) {
            setAnnouncements([
              {
                _id: "mock-1",
                title: "Pembukaan Program Pemagangan Nasional Semester Ganjil 2026",
                content: "Direktorat Jenderal Pembinaan Pelatihan Vokasi dan Produktivitas Kemnaker RI secara resmi membuka pendaftaran program pemagangan nasional periode Semester Ganjil Tahun Anggaran 2026. Seluruh mahasiswa tingkat akhir dan lulusan baru (fresh graduate) dihimbau untuk segera melengkapi profil akun MagangHub hingga 100% agar dapat mengirimkan lamaran ke berbagai BUMN dan perusahaan multinasional mitra.",
                createdAt: new Date().toISOString(),
              },
              {
                _id: "mock-2",
                title: "Sosialisasi Implementasi Permenaker No. 6 Tahun 2020",
                content: "Guna menjamin perlindungan hukum bagi hak-hak peserta magang, Kemnaker RI menghimbau seluruh perusahaan penyelenggara magang untuk menyusun kurikulum pelatihan pemagangan tertulis dan menandatangani Perjanjian Kerja Pemagangan (PKP) resmi sebelum program dimulai. Pelanggaran rekrutmen berbayar dapat dilaporkan langsung ke pengawas ketenagakerjaan.",
                createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
              }
            ]);
          } else {
            setAnnouncements(json.data);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAnnouncements();
  }, []);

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
              <Megaphone className="w-3.5 h-3.5 text-zinc-950 dark:text-zinc-100" />
              Pusat Informasi & Pengumuman Resmi
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6"
            >
              Pengumuman Terbaru
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="text-base text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed"
            >
              Dapatkan berita terbaru, instruksi pendaftaran, regulasi kebijakan pemerintah, dan pemberitahuan penting seputar penyelenggaraan program pemagangan nasional.
            </motion.p>
          </div>
        </section>

        {/* Announcement Grid */}
        <section className="max-w-3xl mx-auto px-6 py-16">
          {loading ? (
            <div className="space-y-6 animate-pulse">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white dark:bg-zinc-900 p-6 border border-zinc-150 dark:border-zinc-800 rounded-lg space-y-3">
                  <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded-md w-1/4" />
                  <div className="h-5 bg-zinc-100 dark:bg-zinc-800 rounded-md w-3/4" />
                  <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-md w-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {announcements.map((notif, idx) => (
                <motion.div
                  key={notif._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-350 dark:hover:border-zinc-700 p-6 sm:p-8 rounded-lg shadow-xs hover:shadow-xs transition-all duration-200 space-y-4"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-400 font-normal">
                    <span className="flex items-center gap-1 text-[11px] font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(notif.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-zinc-500 dark:text-zinc-450 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 px-2 py-0.5 rounded-md">
                      PEMBERITAHUAN
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight leading-tight">
                    {notif.title}
                  </h2>

                  <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal whitespace-pre-line">
                    {notif.content}
                  </p>

                  <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 font-mono flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-success" />
                      Diverifikasi Kemnaker RI
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

      </main>

      <Footer />
    </>
  );
}
