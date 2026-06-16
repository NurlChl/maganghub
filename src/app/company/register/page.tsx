"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Building2, ArrowRight, Loader2, MapPin } from "lucide-react";
import Logo from "@/components/shared/Logo";
import SearchableSelect from "@/components/shared/SearchableSelect";

export default function CompanyRegisterPage() {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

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
  const [address, setAddress] = useState("");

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
    // Reset child inputs
    setSelectedRegencyId("");
    setSelectedRegencyName("");
    setSelectedDistrictId("");
    setSelectedDistrictName("");
  };

  const handleRegencyChange = (val: string) => {
    setSelectedRegencyId(val);
    const selected = regencies.find((r) => r.value === val);
    setSelectedRegencyName(selected ? selected.label : "");
    // Reset child inputs
    setSelectedDistrictId("");
    setSelectedDistrictName("");
  };

  const handleDistrictChange = (val: string) => {
    setSelectedDistrictId(val);
    const selected = districts.find((d) => d.value === val);
    setSelectedDistrictName(selected ? selected.label : "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!selectedProvinceName || !selectedRegencyName || !selectedDistrictName || !address) {
      setError("Silakan lengkapi Provinsi, Kota/Kabupaten, Kecamatan, dan Alamat kantor pusat.");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          role: "Company",
          companyName,
          province: selectedProvinceName,
          city: selectedRegencyName,
          district: selectedDistrictName,
          address,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Pendaftaran gagal");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/company/login");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat mendaftar");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 p-4 sm:p-8">
      <div className="w-full max-w-[440px] bg-white dark:bg-zinc-900 rounded-modal border border-zinc-200 dark:border-zinc-800 shadow-sm p-8 transition-all duration-300">
        
        {/* Brand & Heading */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <Logo />
          </div>
          <h1 className="font-sans font-bold text-2xl tracking-tight text-zinc-900 dark:text-white mb-1">
            Registrasi Mitra
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Daftarkan perusahaan Anda ke portal MagangHub
          </p>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="p-3.5 rounded-[6px] bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs mb-6">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3.5 rounded-[6px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs mb-6">
            Registrasi sukses! Dialihkan ke halaman login mitra...
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Company Name */}
          <div className="space-y-1.5">
            <label htmlFor="companyName" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Nama Perusahaan
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400">
                <Building2 className="w-4 h-4" />
              </span>
              <input
                id="companyName"
                type="text"
                required
                placeholder="PT Maju Karya Bersama"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-zinc-900 dark:focus:border-zinc-100 text-zinc-900 dark:text-white placeholder:text-zinc-400 text-sm transition-all duration-200"
              />
            </div>
          </div>

          {/* Provinsi */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Provinsi Kantor Pusat
            </label>
            <SearchableSelect
              options={provinces}
              value={selectedProvinceId}
              onChange={handleProvinceChange}
              placeholder="Pilih Provinsi"
            />
          </div>

          {/* Kota / Kabupaten */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Kota / Kabupaten
            </label>
            <SearchableSelect
              options={regencies}
              value={selectedRegencyId}
              onChange={handleRegencyChange}
              placeholder="Pilih Kota/Kabupaten"
              disabled={!selectedProvinceId}
            />
          </div>

          {/* Kecamatan */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Kecamatan
            </label>
            <SearchableSelect
              options={districts}
              value={selectedDistrictId}
              onChange={handleDistrictChange}
              placeholder="Pilih Kecamatan"
              disabled={!selectedRegencyId}
            />
          </div>

          {/* Alamat Lengkap */}
          <div className="space-y-1.5">
            <label htmlFor="address" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Alamat Lengkap Kantor Pusat
            </label>
            <textarea
              id="address"
              required
              rows={2}
              placeholder="Nama jalan, gedung, unit, RT/RW, dsb."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-zinc-900 dark:focus:border-zinc-100 text-zinc-900 dark:text-white placeholder:text-zinc-400 text-xs transition-all duration-200"
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Email Resmi Perusahaan
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                id="email"
                type="email"
                required
                placeholder="info@perusahaan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-zinc-900 dark:focus:border-zinc-100 text-zinc-900 dark:text-white placeholder:text-zinc-400 text-sm transition-all duration-200"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
              Kata Sandi
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="password"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-zinc-900 dark:focus:border-zinc-100 text-zinc-900 dark:text-white placeholder:text-zinc-400 text-sm transition-all duration-200"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || success}
            className="w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-[6px] py-2.5 text-xs font-semibold shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Mendaftarkan...
              </>
            ) : (
              <>
                Daftar Sebagai Mitra
                <Building2 className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Login Tautan */}
        <div className="mt-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Sudah terdaftar?{" "}
          <Link
            href="/company/login"
            className="text-zinc-900 dark:text-white font-semibold underline underline-offset-4 hover:text-zinc-600 transition-colors"
          >
            Masuk di sini
          </Link>
        </div>

      </div>
    </main>
  );
}
