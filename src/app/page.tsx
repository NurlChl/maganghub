"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, MapPin, Briefcase, ChevronRight, Award, 
  ShieldCheck, Users, ArrowRight, Sparkles, Loader2 
} from "lucide-react";

const FAQItem = ({ q, a, isOpen, onClick }: { q: string; a: string; isOpen: boolean; onClick: () => void }) => {
  return (
    <div className="border border-zinc-200 dark:border-zinc-800 rounded-card bg-white dark:bg-zinc-900 overflow-hidden transition-all duration-300">
      <button
        onClick={onClick}
        className="w-full flex items-center justify-between p-5 text-sm font-bold text-left text-zinc-900 dark:text-white tracking-tight cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors select-none"
      >
        <span>{q}</span>
        <motion.span
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="text-zinc-400 dark:text-zinc-500 shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
          >
            <div className="p-5 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed bg-zinc-50/30 dark:bg-zinc-900/10">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const InternshipCardSkeleton = () => (
  <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-card animate-pulse space-y-5">
    <div className="flex justify-between items-start">
      <div className="space-y-2.5 flex-1">
        <div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
        <div className="h-5 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded-[4px]" />
        <div className="h-4 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded-[4px]" />
      </div>
      <div className="w-10 h-10 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
    </div>
    <div className="pt-4 border-t border-zinc-100 dark:border-zinc-850 flex justify-between">
      <div className="h-3.5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded-[4px]" />
      <div className="h-3.5 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-[4px]" />
      <div className="h-3.5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-[4px]" />
    </div>
  </div>
);

export default function Home() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  
  const [featuredInternships, setFeaturedInternships] = useState<any[]>([]);
  const [loadingInternships, setLoadingInternships] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await fetch("/api/internships");
        const data = await res.json();
        if (data.success && data.data) {
          // Slice the first 4 active items
          setFeaturedInternships(data.data.slice(0, 4));
        }
      } catch (err) {
        console.error("Failed to load homepage internships:", err);
      } finally {
        setLoadingInternships(false);
      }
    }
    fetchFeatured();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (keyword) query.set("keyword", keyword);
    if (location) query.set("location", location);
    router.push(`/internships?${query.toString()}`);
  };

  const faqs = [
    {
      q: "Apakah program magang di platform ini dipungut biaya?",
      a: "Tidak. Sesuai dengan dasar regulasi ketenagakerjaan Kemnaker RI, perusahaan dilarang keras memungut biaya pendaftaran atau administrasi rekrutmen magang dalam bentuk apa pun. Program pemagangan ini 100% bebas biaya (Zero-Fee)."
    },
    {
      q: "Bagaimana dasar hukum pemberian uang saku magang?",
      a: "Merujuk pada Permenaker No. 6 Tahun 2020, peserta magang berhak mendapatkan uang saku yang disepakati secara tertulis dalam Perjanjian Kerja Pemagangan (PKP). Uang saku tersebut mencakup biaya transport, biaya makan, dan insentif pelatihan kerja."
    },
    {
      q: "Apa itu persentase 100% kelengkapan berkas profil peserta?",
      a: "Untuk memvalidasi keseriusan mahasiswa, sistem mewajibkan pengisian data 100% lengkap yang mencakup Data Diri (20%), Pendidikan (20%), Keahlian (15%), Pengalaman (15%), unggahan CV resmi (15%), dan unggahan KTP valid (15%) sebelum diizinkan melamar lowongan magang."
    }
  ];

  return (
    <>
      <Navbar />

      <main className="flex-1 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-200 overflow-x-hidden transition-colors duration-200">
        
        {/* Hero Section */}
        <section className="relative py-24 lg:py-36 bg-zinc-50/50 dark:bg-zinc-900/10 border-b border-zinc-200 dark:border-zinc-800/80 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
            
            {/* Tag Badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-650 dark:text-zinc-400 mb-8 shadow-xs"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-100" />
              Sistem Pemagangan Resmi Kemnaker RI
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.08] max-w-4xl mx-auto mb-8"
            >
              Platform magang nasional modern.
            </motion.h1>

            {/* Sub-headline */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-base sm:text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-12 font-normal"
            >
              Menghubungkan mahasiswa dan lulusan baru dengan program pemagangan berkualitas dari perusahaan BUMN, startup, dan enterprise nasional.
            </motion.p>

            {/* Search Input Bar (Linear style focus block) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="max-w-3xl mx-auto"
            >
              <form
                onSubmit={handleSearch}
                className="flex flex-col md:flex-row gap-3 p-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-card shadow-sm focus-within:ring-2 focus-within:ring-zinc-900/10 focus-within:border-zinc-400"
              >
                <div className="flex-1 flex items-center relative px-2.5">
                  <Search className="text-zinc-400 w-4 h-4 mr-2" />
                  <input
                    type="text"
                    placeholder="Posisi magang, teknologi (e.g. React)..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    className="w-full py-2 bg-transparent text-xs placeholder-zinc-400 focus:outline-none"
                  />
                </div>
                <div className="w-full md:w-56 flex items-center border-t md:border-t-0 md:border-l border-zinc-150 dark:border-zinc-800 relative px-2.5 py-2 md:py-0">
                  <MapPin className="text-zinc-400 w-4 h-4 mr-2" />
                  <input
                    type="text"
                    placeholder="Kota atau wilayah..."
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-transparent text-xs placeholder-zinc-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-xs font-semibold rounded-[6px] px-6 py-3 cursor-pointer transition-colors shadow-xs"
                >
                  Cari Lowongan
                </button>
              </form>
            </motion.div>

            {/* Secondary CTA links */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="mt-8 flex justify-center gap-6 text-xs text-zinc-500 font-semibold"
            >
              <Link href="/companies" className="hover:text-zinc-800 dark:hover:text-white transition-colors flex items-center gap-1">
                Eksplorasi Perusahaan Mitra <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span>•</span>
              <Link href="/alur-magang" className="hover:text-zinc-800 dark:hover:text-white transition-colors flex items-center gap-1">
                Pelajari Alur Magang <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>

          </div>
        </section>

        {/* Partner Companies scrolling marquee */}
        <section id="mitra" className="py-10 border-b border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 overflow-hidden">
          <div className="w-full">
            <p className="text-center text-[9px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-6">
              Bekerjasama dengan institusi nasional & global terpercaya
            </p>
            
            <div className="relative w-full overflow-hidden mask-[linear-gradient(to_right,transparent,white_15%,white_85%,transparent)] py-2 flex whitespace-nowrap">
              <div className="animate-marquee flex gap-20 items-center shrink-0 pr-20">
                {[
                  "PT TELEKOMUNIKASI INDONESIA",
                  "PERTAMINA PERSERO",
                  "PT GOTO GOJEK TOKOPEDIA",
                  "BANK MANDIRI PERUSAHAAN",
                  "VERCEL CLOUD TECH",
                  "LINEAR DESIGN INDONESIA",
                  "PT KAI PERSERO BUMN",
                ].map((logo, index) => (
                  <span key={index} className="font-bold text-xs font-mono tracking-widest text-zinc-400 dark:text-zinc-600 uppercase shrink-0 select-none">
                    {logo}
                  </span>
                ))}
              </div>
              
              {/* Duplicate for infinite loop */}
              <div className="animate-marquee flex gap-20 items-center shrink-0 pr-20">
                {[
                  "PT TELEKOMUNIKASI INDONESIA",
                  "PERTAMINA PERSERO",
                  "PT GOTO GOJEK TOKOPEDIA",
                  "BANK MANDIRI PERUSAHAAN",
                  "VERCEL CLOUD TECH",
                  "LINEAR DESIGN INDONESIA",
                  "PT KAI PERSERO BUMN",
                ].map((logo, index) => (
                  <span key={index} className="font-bold text-xs font-mono tracking-widest text-zinc-400 dark:text-zinc-600 uppercase shrink-0 select-none">
                    {logo}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid Platform Statistics */}
        <section className="py-24 max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">STATISTIK PLATFORM</span>
            <h2 className="text-3xl font-bold tracking-tight">Penyebaran Program Terluas</h2>
            <p className="text-sm text-zinc-500 font-normal">Dampak nyata pemagangan bagi pertumbuhan keahlian kerja talenta muda Indonesia.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Stat Card 1 */}
            <div className="p-8 border border-zinc-200 dark:border-zinc-800 rounded-card bg-white dark:bg-zinc-900 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center mb-6">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-4xl font-bold tracking-tight">120K+</h3>
              <p className="text-xs font-bold uppercase tracking-wider mt-3">Peserta Terdaftar</p>
              <p className="text-xs text-zinc-400 mt-1 font-normal leading-relaxed">Mahasiswa dan lulusan perguruan tinggi seluruh Indonesia.</p>
            </div>

            {/* Stat Card 2 */}
            <div className="p-8 border border-zinc-200 dark:border-zinc-800 rounded-card bg-white dark:bg-zinc-900 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center mb-6">
                <Briefcase className="w-5 h-5" />
              </div>
              <h3 className="text-4xl font-bold tracking-tight">4,200+</h3>
              <p className="text-xs font-bold uppercase tracking-wider mt-3">Mitra Industri</p>
              <p className="text-xs text-zinc-400 mt-1 font-normal leading-relaxed">Perusahaan nasional, startup, dan BUMN resmi terverifikasi.</p>
            </div>

            {/* Stat Card 3 */}
            <div className="p-8 border border-zinc-200 dark:border-zinc-800 rounded-card bg-white dark:bg-zinc-900 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center mb-6">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-4xl font-bold tracking-tight">92%</h3>
              <p className="text-xs font-bold uppercase tracking-wider mt-3">Tingkat Penyerapan</p>
              <p className="text-xs text-zinc-400 mt-1 font-normal leading-relaxed">Peserta magang yang langsung direkrut kerja pasca-program.</p>
            </div>

          </div>
        </section>

        {/* Featured Internship */}
        <section className="py-24 bg-zinc-50/50 dark:bg-zinc-900/10 border-y border-zinc-200 dark:border-zinc-850">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-16">
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">PROGRAM PILIHAN</span>
                <h2 className="text-3xl font-bold tracking-tight">Lowongan Magang Unggulan</h2>
                <p className="text-sm text-zinc-500 font-normal">Program magang dengan uang saku terstandar dan bimbingan mentor terbaik.</p>
              </div>
              <Link
                href="/internships"
                className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-[6px] px-5 py-2.5 text-xs font-semibold shadow-xs flex items-center gap-1 transition-colors self-start sm:self-auto cursor-pointer"
              >
                Lihat Direktori Magang
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Dynamic Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {loadingInternships ? (
                <>
                  <InternshipCardSkeleton />
                  <InternshipCardSkeleton />
                  <InternshipCardSkeleton />
                  <InternshipCardSkeleton />
                </>
              ) : featuredInternships.length === 0 ? (
                <div className="col-span-2 text-center py-12 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-500 text-xs font-mono bg-white dark:bg-zinc-900">
                  Tidak ada lowongan aktif yang ditemukan
                </div>
              ) : (
                featuredInternships.map((job) => (
                  <div
                    key={job._id}
                    className="group bg-white dark:bg-zinc-900 p-6 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 rounded-card transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-4 mb-4">
                        <div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-350 border border-zinc-200 dark:border-zinc-750">
                            <Sparkles className="w-3 h-3" />
                            {job.categoryId?.name || "Kategori"}
                          </span>
                          <h3 className="text-base font-bold tracking-tight mt-3 group-hover:text-zinc-500 dark:group-hover:text-zinc-300 transition-colors">
                            <Link href={`/internships/${job._id}`}>
                              {job.title}
                            </Link>
                          </h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">{job.companyId?.companyName || "Mitra Perusahaan"}</p>
                        </div>
                        
                        <div className="w-10 h-10 rounded-[6px] bg-zinc-950 dark:bg-zinc-800 flex items-center justify-center font-bold text-white text-xs shrink-0 overflow-hidden border border-zinc-200 dark:border-zinc-700">
                          {job.companyId?.logo ? (
                            <img src={job.companyId.logo} alt="logo" className="w-full h-full object-cover" />
                          ) : (
                            (job.companyId?.companyName || "M").substring(0, 1).toUpperCase()
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between text-xs text-zinc-400 dark:text-zinc-500 font-normal gap-4">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-350" />
                        {job.location}
                      </span>
                      <span>Durasi: {job.duration} Bulan</span>
                      <span className="text-zinc-800 dark:text-zinc-200 font-bold font-mono">Deadline: {new Date(job.deadline).toLocaleDateString("id-ID")}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-24 max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">SOP INTEGRASI</span>
            <h2 className="text-3xl font-bold tracking-tight">Alur Kerja Sistem Pemagangan</h2>
            <p className="text-sm text-zinc-500 font-normal">Panduan langkah terstandar yang terbagi untuk Peserta dan Mitra Perusahaan.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Box 1 */}
            <div className="p-8 border border-zinc-200 dark:border-zinc-800 rounded-card bg-zinc-50/50 dark:bg-zinc-900/40 space-y-6 flex flex-col justify-between">
              <div className="space-y-3">
                <h3 className="text-xl font-bold tracking-tight">Panduan bagi Pencari Magang</h3>
                <p className="text-xs text-zinc-500 leading-relaxed font-normal">
                  Pelajari tata cara pendaftaran akun, sinkronisasi profil akademik 100%, serta tata cara melamar lowongan resmi bebas pungutan biaya.
                </p>
              </div>
              <Link
                href="/alur-magang"
                className="inline-flex items-center gap-1 text-xs font-bold text-zinc-900 dark:text-white hover:opacity-80 transition-colors"
              >
                Lihat Alur Pencari Magang <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Box 2 */}
            <div className="p-8 border border-zinc-200 dark:border-zinc-800 rounded-card bg-zinc-50/50 dark:bg-zinc-900/40 space-y-6 flex flex-col justify-between">
              <div className="space-y-3">
                <h3 className="text-xl font-bold tracking-tight">Panduan bagi Mitra Perusahaan</h3>
                <p className="text-xs text-zinc-500 leading-relaxed font-normal">
                  Alur lengkap verifikasi legalitas Akta/NPWP perusahaan, kurikulum program magang nasional, hingga rekrutmen dan tanda tangan kontrak pemagangan resmi.
                </p>
              </div>
              <Link
                href="/alur-magang"
                className="inline-flex items-center gap-1 text-xs font-bold text-zinc-900 dark:text-white hover:opacity-80 transition-colors"
              >
                Lihat Alur Mitra Perusahaan <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>
        </section>

        {/* Semantic FAQ Section */}
        <section id="faq" className="py-24 bg-zinc-50/50 dark:bg-zinc-900/10 border-t border-zinc-200 dark:border-zinc-800/80">
          <div className="max-w-4xl mx-auto px-6">
            
            <div className="text-center mb-16 space-y-3">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">FAQ DOKUMENTASI</span>
              <h2 className="text-3xl font-bold tracking-tight">Pertanyaan yang Sering Diajukan</h2>
              <p className="text-sm text-zinc-500 font-normal">Informasi ringkas mengenai regulasi dasar hukum pemagangan Kemnaker.</p>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <FAQItem
                  key={idx}
                  q={faq.q}
                  a={faq.a}
                  isOpen={openFaq === idx}
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                />
              ))}
            </div>

            <div className="text-center mt-12">
              <Link
                href="/regulasi"
                className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              >
                Pelajari regulasi dasar hukum lebih mendalam <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}
