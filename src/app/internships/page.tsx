"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { 
  Search, MapPin, Briefcase, Clock, Users, ChevronRight, 
  SlidersHorizontal, X, LayoutGrid, Sparkles, Loader2
} from "lucide-react";
import SearchableSelect from "@/components/shared/SearchableSelect";

function InternshipDirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Search parameters from URL
  const initialKeyword = searchParams.get("keyword") || "";
  const initialCategory = searchParams.get("category") || "";

  // State
  const [internships, setInternships] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [keyword, setKeyword] = useState(initialKeyword);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedWorkType, setSelectedWorkType] = useState<string>("");
  const [selectedDuration, setSelectedDuration] = useState<string>("");

  // Region Data States
  const [provinces, setProvinces] = useState<any[]>([]);
  const [regencies, setRegencies] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);

  const [selectedProvinceId, setSelectedProvinceId] = useState("");
  const [selectedProvinceName, setSelectedProvinceName] = useState("");
  const [selectedRegencyId, setSelectedRegencyId] = useState("");
  const [selectedRegencyName, setSelectedRegencyName] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [selectedDistrictName, setSelectedDistrictName] = useState("");

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Fetch Provinces on Mount
  useEffect(() => {
    async function fetchProvinces() {
      try {
        const res = await fetch("https://emsifa.github.io/api-wilayah-indonesia/api/provinces.json");
        if (res.ok) {
          const data = await res.json();
          setProvinces(data.map((p: any) => ({ value: p.id, label: p.name })));
        }
      } catch (err) {
        console.error("Failed to load provinces:", err);
      }
    }
    fetchProvinces();
  }, []);

  // Fetch Regencies on Province Change
  useEffect(() => {
    if (!selectedProvinceId) {
      setRegencies([]);
      setSelectedRegencyId("");
      setSelectedRegencyName("");
      return;
    }
    async function fetchRegencies() {
      try {
        const res = await fetch(`https://emsifa.github.io/api-wilayah-indonesia/api/regencies/${selectedProvinceId}.json`);
        if (res.ok) {
          const data = await res.json();
          setRegencies(data.map((r: any) => ({ value: r.id, label: r.name })));
        }
      } catch (err) {
        console.error("Failed to load regencies:", err);
      }
    }
    fetchRegencies();
  }, [selectedProvinceId]);

  // Fetch Districts on Regency Change
  useEffect(() => {
    if (!selectedRegencyId) {
      setDistricts([]);
      setSelectedDistrictId("");
      setSelectedDistrictName("");
      return;
    }
    async function fetchDistricts() {
      try {
        const res = await fetch(`https://emsifa.github.io/api-wilayah-indonesia/api/districts/${selectedRegencyId}.json`);
        if (res.ok) {
          const data = await res.json();
          setDistricts(data.map((d: any) => ({ value: d.id, label: d.name })));
        }
      } catch (err) {
        console.error("Failed to load districts:", err);
      }
    }
    fetchDistricts();
  }, [selectedRegencyId]);

  const handleProvinceChange = (val: string) => {
    setSelectedProvinceId(val);
    const selected = provinces.find((p) => p.value === val);
    setSelectedProvinceName(selected ? selected.label : "");
    // Reset child options
    setSelectedRegencyId("");
    setSelectedRegencyName("");
    setSelectedDistrictId("");
    setSelectedDistrictName("");
  };

  const handleRegencyChange = (val: string) => {
    setSelectedRegencyId(val);
    const selected = regencies.find((r) => r.value === val);
    setSelectedRegencyName(selected ? selected.label : "");
    // Reset child options
    setSelectedDistrictId("");
    setSelectedDistrictName("");
  };

  const handleDistrictChange = (val: string) => {
    setSelectedDistrictId(val);
    const selected = districts.find((d) => d.value === val);
    setSelectedDistrictName(selected ? selected.label : "");
  };

  // Fetch all initial categories
  useEffect(() => {
    async function fetchFilters() {
      try {
        const res = await fetch("/api/categories");
        const json = await res.json();
        if (json.success) {
          setCategories(json.data);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    }
    fetchFilters();
  }, []);

  // Fetch internships based on active filters
  const loadInternships = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (keyword) query.set("keyword", keyword);
      if (selectedProvinceName) query.set("province", selectedProvinceName);
      if (selectedRegencyName) query.set("city", selectedRegencyName);
      if (selectedDistrictName) query.set("district", selectedDistrictName);
      if (selectedCategory) query.set("category", selectedCategory);
      if (selectedWorkType) query.set("workType", selectedWorkType);
      if (selectedDuration) query.set("duration", selectedDuration);

      const res = await fetch(`/api/internships?${query.toString()}`);
      const json = await res.json();
      if (json.success) {
        setInternships(json.data);
      }
    } catch (err) {
      console.error("Error fetching internships:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInternships();
  }, [selectedCategory, selectedWorkType, selectedDuration, selectedProvinceName, selectedRegencyName, selectedDistrictName]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadInternships();
  };

  const handleResetFilters = () => {
    setKeyword("");
    setSelectedCategory("");
    setSelectedWorkType("");
    setSelectedDuration("");
    setSelectedProvinceId("");
    setSelectedProvinceName("");
    setSelectedRegencyId("");
    setSelectedRegencyName("");
    setSelectedDistrictId("");
    setSelectedDistrictName("");
    router.replace("/internships");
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

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans transition-colors duration-200">
        
        {/* Sleek Sub-Header */}
        <section className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800/80 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold tracking-tight mb-2">Direktori Magang Nasional</h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs font-normal">Temukan ribuan program magang resmi yang diawasi dan diverifikasi oleh Kemnaker RI</p>

            {/* Keyword Search Block */}
            <form onSubmit={handleSearchSubmit} className="mt-8 flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-4.5 h-4.5" />
                <input
                  type="text"
                  placeholder="Cari posisi magang, teknologi, kata kunci..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 rounded-[6px] focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 text-xs"
                />
              </div>
              <button
                type="submit"
                className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-[6px] px-8 py-2.5 text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Cari Program
              </button>
            </form>
          </div>
        </section>

        {/* Directory Layout */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Left Sidebar Filter (Desktop) */}
            <aside className="hidden lg:block w-64 shrink-0 col-span-1">
              <div className="sticky top-24 space-y-6">
                <div className="flex justify-between items-center border-b border-zinc-200 dark:border-zinc-805 pb-4">
                  <h2 className="text-xs font-bold flex items-center gap-1.5 uppercase tracking-wider text-zinc-400">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Filter Pencarian
                  </h2>
                  <button
                    onClick={handleResetFilters}
                    className="text-[10px] uppercase font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Reset All
                  </button>
                </div>

                {/* Filter: Kategori */}
                <div className="space-y-3">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Kategori Program</h3>
                  <div className="space-y-1 max-h-48 overflow-y-auto pr-2 text-xs">
                    <button
                      onClick={() => setSelectedCategory("")}
                      className={`w-full flex items-center gap-2 text-left py-1.5 rounded-[4px] px-2 transition-colors cursor-pointer ${
                        !selectedCategory 
                          ? "bg-zinc-100 dark:bg-zinc-850 font-bold" 
                          : "hover:bg-zinc-100/40 dark:hover:bg-zinc-850/40 text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      Semua Kategori
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat._id}
                        onClick={() => setSelectedCategory(cat.slug)}
                        className={`w-full flex items-center gap-2 text-left py-1.5 rounded-[4px] px-2 transition-colors cursor-pointer ${
                          selectedCategory === cat.slug 
                            ? "bg-zinc-100 dark:bg-zinc-850 font-bold" 
                            : "hover:bg-zinc-100/40 dark:hover:bg-zinc-850/40 text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filter: Wilayah Penempatan */}
                <div className="space-y-3 border-t border-zinc-200 dark:border-zinc-850 pt-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Wilayah Penempatan</h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400">Provinsi</label>
                      <SearchableSelect
                        options={provinces}
                        value={selectedProvinceId}
                        onChange={handleProvinceChange}
                        placeholder="Semua Provinsi"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400">Kota / Kabupaten</label>
                      <SearchableSelect
                        options={regencies}
                        value={selectedRegencyId}
                        onChange={handleRegencyChange}
                        placeholder="Semua Kota"
                        disabled={!selectedProvinceId}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400">Kecamatan</label>
                      <SearchableSelect
                        options={districts}
                        value={selectedDistrictId}
                        onChange={handleDistrictChange}
                        placeholder="Semua Kecamatan"
                        disabled={!selectedRegencyId}
                      />
                    </div>
                  </div>
                </div>

                {/* Filter: Tipe Kerja */}
                <div className="space-y-3 border-t border-zinc-200 dark:border-zinc-850 pt-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Metode Kerja</h3>
                  <div className="space-y-1 text-xs">
                    {[
                      { id: "", label: "Semua Metode" },
                      { id: "Onsite", label: "Onsite (Di Kantor)" },
                      { id: "Remote", label: "Remote (Dari Rumah)" },
                      { id: "Hybrid", label: "Hybrid (Kombinasi)" },
                    ].map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setSelectedWorkType(type.id)}
                        className={`w-full flex items-center gap-2 text-left py-1.5 rounded-[4px] px-2 transition-colors cursor-pointer ${
                          selectedWorkType === type.id 
                            ? "bg-zinc-100 dark:bg-zinc-850 font-bold" 
                            : "hover:bg-zinc-100/40 dark:hover:bg-zinc-850/40 text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filter: Durasi */}
                <div className="space-y-3 border-t border-zinc-200 dark:border-zinc-850 pt-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Durasi Program</h3>
                  <div className="space-y-1 text-xs">
                    {[
                      { id: "", label: "Semua Durasi" },
                      { id: "3", label: "3 Bulan" },
                      { id: "6", label: "6 Bulan" },
                      { id: "12", label: "12 Bulan" },
                    ].map((dur) => (
                      <button
                        key={dur.id}
                        onClick={() => setSelectedDuration(dur.id)}
                        className={`w-full flex items-center gap-2 text-left py-1.5 rounded-[4px] px-2 transition-colors cursor-pointer ${
                          selectedDuration === dur.id 
                            ? "bg-zinc-100 dark:bg-zinc-850 font-bold" 
                            : "hover:bg-zinc-100/40 dark:hover:bg-zinc-850/40 text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {dur.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            {/* Mobile Filter Toggle */}
            <div className="lg:hidden w-full flex items-center justify-between border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 rounded-xl shadow-xs">
              <span className="text-xs font-bold">Temukan lowongan magang</span>
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex items-center gap-1 bg-zinc-50 dark:bg-zinc-850 border border-zinc-250 dark:border-zinc-800 text-xs font-semibold px-4 py-2 rounded-[6px] cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filter
              </button>
            </div>

            {/* Right Pane: Listings */}
            <div className="flex-1 space-y-6">
              <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">
                  Menampilkan <strong className="text-zinc-900 dark:text-white font-bold">{internships.length}</strong> Program Lowongan Aktif
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-455">
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Grid View
                </span>
              </div>

              {loading ? (
                // Skeletons
                <div className="grid grid-cols-1 gap-4">
                  <InternshipCardSkeleton />
                  <InternshipCardSkeleton />
                  <InternshipCardSkeleton />
                </div>
              ) : internships.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 p-12 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xs text-center space-y-4">
                  <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto text-zinc-400 font-mono text-xl font-bold">
                    ∅
                  </div>
                  <h3 className="text-base font-bold">Program Magang Tidak Ditemukan</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto font-normal">
                    Coba sesuaikan kata kunci pencarian Anda atau reset filter untuk mengeksplorasi program magang menarik lainnya.
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-[6px] px-5 py-2 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Reset Semua Filter
                  </button>
                </div>
              ) : (
                // Actual Listings
                <div className="grid grid-cols-1 gap-4">
                  {internships.map((job) => {
                    const initials = job.companyId?.companyName?.slice(0, 1) || "P";
                    return (
                      <div 
                        key={job._id}
                        className="group bg-white dark:bg-zinc-900 p-6 border border-zinc-205 dark:border-zinc-850 hover:border-zinc-400 dark:hover:border-zinc-700 rounded-card transition-all duration-200 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-start gap-4 mb-4">
                            <div>
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-750 text-zinc-800 dark:text-zinc-350">
                                <Sparkles className="w-3 h-3" />
                                {job.categoryId?.name || "Kategori"}
                              </span>
                              <h3 className="text-base font-bold tracking-tight mt-3 group-hover:text-zinc-500 dark:group-hover:text-zinc-300 transition-colors">
                                <Link href={`/internships/${job._id}`}>
                                  {job.title}
                                </Link>
                              </h3>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-0.5">
                                {job.companyId?.companyName || "Mitra Perusahaan"}
                              </p>
                            </div>
                            
                            {/* Company Logo Display */}
                            <div className="w-12 h-12 rounded-[6px] bg-zinc-950 dark:bg-zinc-800 flex items-center justify-center font-bold text-white text-xs shrink-0 overflow-hidden border border-zinc-200 dark:border-zinc-750">
                              {job.companyId?.logo ? (
                                <img
                                  src={job.companyId.logo}
                                  alt="logo"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="font-bold">{initials}</div>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-6 font-normal line-clamp-2">
                            {job.description}
                          </p>
                        </div>

                        {/* Metadata Tag Row */}
                        <div className="flex flex-wrap items-center gap-y-3 gap-x-6 pt-4 border-t border-zinc-100 dark:border-zinc-850 text-xs text-zinc-400 dark:text-zinc-500 font-normal">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-zinc-300" />
                            {job.location}
                          </span>
                          <span>Durasi: {job.duration} Bulan</span>
                          <span>{job.workType}</span>
                          <span>Kuota: {job.quota} Orang</span>
                          <span className="text-zinc-800 dark:text-zinc-200 font-bold font-mono ml-auto">
                            Deadline: {new Date(job.deadline).toLocaleDateString("id-ID")}
                          </span>
                        </div>

                        {/* Detail Link CTA */}
                        <div className="mt-4 flex justify-end">
                          <Link
                            href={`/internships/${job._id}`}
                            className="inline-flex items-center gap-1 text-xs font-bold hover:opacity-80 transition-colors"
                          >
                            Lihat Rincian Program
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </section>

        {/* Mobile Filter Slide Over */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/45 backdrop-blur-xs">
            <div className="w-80 max-w-full bg-white dark:bg-zinc-900 h-full p-6 flex flex-col justify-between overflow-y-auto border-l border-zinc-200 dark:border-zinc-800">
              <div>
                <div className="flex justify-between items-center border-b border-zinc-200 dark:border-zinc-850 pb-4 mb-6">
                  <h2 className="text-xs font-bold flex items-center gap-1.5 uppercase tracking-wider text-zinc-400">
                    <SlidersHorizontal className="w-4 h-4" />
                    Filter Pencarian
                  </h2>
                  <button onClick={() => setMobileFilterOpen(false)} className="cursor-pointer">
                    <X className="w-5 h-5 text-zinc-500" />
                  </button>
                </div>

                <div className="space-y-6 text-xs font-semibold">
                  {/* Filter: Kategori */}
                  <div className="space-y-3">
                    <h3 className="text-[10px] uppercase tracking-wider text-zinc-400">Kategori Program</h3>
                    <div className="space-y-2">
                      <button
                        onClick={() => { setSelectedCategory(""); setMobileFilterOpen(false); }}
                        className={`w-full text-left py-1 ${!selectedCategory ? "text-zinc-900 dark:text-white font-bold" : "text-zinc-500"}`}
                      >
                        Semua Kategori
                      </button>
                      {categories.map((cat) => (
                        <button
                          key={cat._id}
                          onClick={() => { setSelectedCategory(cat.slug); setMobileFilterOpen(false); }}
                          className={`w-full text-left py-1 ${selectedCategory === cat.slug ? "text-zinc-900 dark:text-white font-bold" : "text-zinc-500"}`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Filter: Wilayah Penempatan */}
                  <div className="space-y-3 border-t border-zinc-200 dark:border-zinc-855 pt-4 font-semibold">
                    <h3 className="text-[10px] uppercase tracking-wider text-zinc-400">Wilayah Penempatan</h3>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-400">Provinsi</label>
                        <SearchableSelect
                          options={provinces}
                          value={selectedProvinceId}
                          onChange={handleProvinceChange}
                          placeholder="Semua Provinsi"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-400">Kota / Kabupaten</label>
                        <SearchableSelect
                          options={regencies}
                          value={selectedRegencyId}
                          onChange={handleRegencyChange}
                          placeholder="Semua Kota"
                          disabled={!selectedProvinceId}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-400">Kecamatan</label>
                        <SearchableSelect
                          options={districts}
                          value={selectedDistrictId}
                          onChange={handleDistrictChange}
                          placeholder="Semua Kecamatan"
                          disabled={!selectedRegencyId}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Filter: Tipe Kerja */}
                  <div className="space-y-3 border-t border-zinc-200 dark:border-zinc-855 pt-4">
                    <h3 className="text-[10px] uppercase tracking-wider text-zinc-400">Metode Kerja</h3>
                    <div className="space-y-2">
                      {[
                        { id: "", label: "Semua Metode" },
                        { id: "Onsite", label: "Onsite" },
                        { id: "Remote", label: "Remote" },
                        { id: "Hybrid", label: "Hybrid" },
                      ].map((type) => (
                        <button
                          key={type.id}
                          onClick={() => { setSelectedWorkType(type.id); setMobileFilterOpen(false); }}
                          className={`w-full text-left py-1 ${selectedWorkType === type.id ? "text-zinc-900 dark:text-white font-bold" : "text-zinc-500"}`}
                        >
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Filter: Durasi */}
                  <div className="space-y-3 border-t border-zinc-200 dark:border-zinc-855 pt-4">
                    <h3 className="text-[10px] uppercase tracking-wider text-zinc-400">Durasi Program</h3>
                    <div className="space-y-2">
                      {[
                        { id: "", label: "Semua Durasi" },
                        { id: "3", label: "3 Bulan" },
                        { id: "6", label: "6 Bulan" },
                        { id: "12", label: "12 Bulan" },
                      ].map((dur) => (
                        <button
                          key={dur.id}
                          onClick={() => { setSelectedDuration(dur.id); setMobileFilterOpen(false); }}
                          className={`w-full text-left py-1 ${selectedDuration === dur.id ? "text-zinc-900 dark:text-white font-bold" : "text-zinc-500"}`}
                        >
                          {dur.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-zinc-200 dark:border-zinc-850 pt-6 mt-6">
                <button
                  onClick={handleResetFilters}
                  className="w-full border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-semibold py-2.5 rounded-[6px]"
                >
                  Reset Filter
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export default function InternshipDirectory() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-900 dark:text-zinc-100" />
      </div>
    }>
      <InternshipDirectoryContent />
    </Suspense>
  );
}
