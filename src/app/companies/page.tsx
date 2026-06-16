"use client";

import React, { useState, useEffect, Suspense } from "react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Building2, MapPin, Globe, ExternalLink, 
  ArrowRight, ShieldCheck, HelpCircle, Briefcase, Calendar, X
} from "lucide-react";

function CompaniesContent() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  
  // Specific company detail modal/sidepanel state
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [companyInternships, setCompanyInternships] = useState<any[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchCompanies = async (query = "") => {
    setLoading(true);
    try {
      const res = await fetch(`/api/companies?search=${encodeURIComponent(query)}`);
      const json = await res.json();
      if (json.success) {
        setCompanies(json.data);
      }
    } catch (err) {
      console.error("Failed to load companies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCompanies(search);
  };

  const handleViewDetails = async (company: any) => {
    setSelectedCompany(company);
    setDetailLoading(true);
    setCompanyInternships([]);
    try {
      const res = await fetch(`/api/companies/${company._id}`);
      const json = await res.json();
      if (json.success) {
        setCompanyInternships(json.data.internships);
      }
    } catch (err) {
      console.error("Failed to load company internships:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-200 transition-colors duration-200">
        
        {/* Sub Header */}
        <section className="bg-zinc-50/50 dark:bg-zinc-900/10 border-b border-zinc-100 dark:border-zinc-800 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">Mitra Perusahaan Nasional</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Temukan profil badan usaha dan program rekrutmen dari seluruh BUMN, start-up, dan industri nasional</p>

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="mt-8 flex gap-3 max-w-xl">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari berdasarkan nama perusahaan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none focus:ring-2 focus:ring-zinc-900/10 text-zinc-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-[6px] px-6 text-xs font-semibold shadow-xs cursor-pointer transition-colors"
              >
                Cari Mitra
              </button>
            </form>
          </div>
        </section>

        {/* Directory Grid */}
        <section className="max-w-7xl mx-auto px-6 py-12">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white dark:bg-zinc-900 p-6 border border-zinc-100 dark:border-zinc-800 rounded-lg space-y-4">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-zinc-100 dark:bg-zinc-800 rounded-md w-3/4" />
                      <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded-md w-1/2" />
                    </div>
                  </div>
                  <div className="h-10 bg-zinc-100 dark:bg-zinc-800 rounded-md w-full" />
                </div>
              ))}
            </div>
          ) : companies.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 rounded-lg space-y-4 max-w-md mx-auto">
              <Building2 className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mx-auto" />
              <h3 className="text-sm font-bold text-zinc-955 dark:text-white">Mitra Perusahaan Tidak Ditemukan</h3>
              <p className="text-xs text-zinc-400">Coba ubah kata kunci pencarian Anda atau periksa kembali ejaan.</p>
              <button
                onClick={() => { setSearch(""); fetchCompanies(""); }}
                className="bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-850 dark:text-zinc-250 rounded-[6px] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {companies.map((company) => {
                const initials = company.companyName?.slice(0, 1) || "C";
                return (
                  <motion.div
                    key={company._id}
                    layoutId={`company-card-${company._id}`}
                    onClick={() => handleViewDetails(company)}
                    className="group border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 rounded-lg hover:border-zinc-400 dark:hover:border-zinc-650 hover:shadow-xs transition-all duration-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4 mb-4">
                        {company.logo ? (
                          <img
                            src={company.logo}
                            alt={company.companyName}
                            className="w-12 h-12 rounded-lg border border-zinc-200 dark:border-zinc-800 object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-bold text-zinc-600 dark:text-zinc-350 shrink-0">
                            {initials}
                          </div>
                        )}
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-success bg-success/5 px-2.5 py-0.5 rounded-full border border-success/10">
                          <ShieldCheck className="w-3 h-3" />
                          Verified
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight mb-2 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">
                        {company.companyName}
                      </h3>
                      <p className="text-xs text-zinc-450 dark:text-zinc-400 line-clamp-3 leading-relaxed mb-6 font-normal">
                        {company.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-normal pt-4 border-t border-zinc-100 dark:border-zinc-800">
                      <MapPin className="w-4 h-4 text-zinc-350 dark:text-zinc-500" />
                      <span className="truncate">{company.address}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Dynamic Detail Sidebar / Drawer (Framer Motion) */}
        <AnimatePresence>
          {selectedCompany && (
            <div className="fixed inset-0 z-50 flex justify-end bg-zinc-950/40 backdrop-blur-xs">
              
              {/* Backdrop closer click */}
              <div className="absolute inset-0 cursor-pointer" onClick={() => setSelectedCompany(null)} />

              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="relative z-10 w-[550px] max-w-full bg-white dark:bg-zinc-900 h-full shadow-2xl border-l border-zinc-200 dark:border-zinc-800 p-8 flex flex-col justify-between overflow-y-auto"
              >
                <div className="space-y-8">
                  {/* Closer Header */}
                  <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-4">
                    <span className="text-xs font-mono text-zinc-400">PROFIL MITRA PEMAGANGAN</span>
                    <button 
                      onClick={() => setSelectedCompany(null)}
                      className="p-1 rounded-md text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Company Info Header */}
                  <div className="flex items-start gap-4">
                    {selectedCompany.logo ? (
                      <img
                        src={selectedCompany.logo}
                        alt={selectedCompany.companyName}
                        className="w-16 h-16 rounded-xl border border-zinc-200 dark:border-zinc-800 object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-bold text-xl text-zinc-600 dark:text-zinc-350">
                        {selectedCompany.companyName?.slice(0, 1)}
                      </div>
                    )}
                    <div className="space-y-1">
                      <h2 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">
                        {selectedCompany.companyName}
                      </h2>
                      {selectedCompany.website && (
                        <a
                          href={selectedCompany.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary dark:text-zinc-300 hover:underline"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          Website Resmi
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Description & Address */}
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Tentang Perusahaan</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
                        {selectedCompany.description}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Lokasi Kantor</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                        {selectedCompany.address}
                      </p>
                    </div>
                  </div>

                  {/* Active Internships */}
                  <div className="space-y-4 pt-6 border-t border-zinc-100 dark:border-zinc-800">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Lowongan Magang AKTIF</h3>
                    
                    {detailLoading ? (
                      <div className="space-y-2 animate-pulse">
                        <div className="h-10 bg-zinc-50 dark:bg-zinc-800 rounded-md w-full" />
                        <div className="h-10 bg-zinc-50 dark:bg-zinc-800 rounded-md w-full" />
                      </div>
                    ) : companyInternships.length === 0 ? (
                      <p className="text-xs text-zinc-400 italic">Saat ini mitra tidak menerbitkan lowongan magang aktif</p>
                    ) : (
                      <div className="space-y-3">
                        {companyInternships.map((job) => (
                          <div 
                            key={job._id}
                            className="p-4 border border-zinc-205 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 rounded-lg flex items-center justify-between gap-4 transition-colors bg-zinc-50/20 dark:bg-zinc-950/20"
                          >
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{job.title}</h4>
                              <p className="text-[10px] text-zinc-400 flex items-center gap-2">
                                <span>{job.workType} ({job.location})</span>
                                <span>•</span>
                                <span>{job.duration} Bulan</span>
                              </p>
                            </div>
                            <Link
                              href={`/internships/${job._id}`}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-primary dark:text-zinc-350 hover:underline"
                            >
                              Detail
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-zinc-100 dark:border-zinc-800 pt-6 mt-8 flex justify-end">
                  <button
                    onClick={() => setSelectedCompany(null)}
                    className="bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-800 rounded-[6px] px-6 py-2.5 text-xs font-semibold cursor-pointer dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:border-zinc-700 dark:text-zinc-200"
                  >
                    Tutup Profil
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </main>

      <Footer />
    </>
  );
}

export default function CompaniesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-6 h-6 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <CompaniesContent />
    </Suspense>
  );
}
