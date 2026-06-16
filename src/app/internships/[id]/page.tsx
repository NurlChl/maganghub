"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { 
  ArrowLeft, MapPin, Briefcase, Clock, Users, Calendar, 
  CheckCircle, AlertCircle, Send, ExternalLink, Loader2, Sparkles
} from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function InternshipDetailPage({ params }: PageProps) {
  const router = useRouter();
  const [unwrappedParams, setUnwrappedParams] = useState<{ id: string } | null>(null);
  const [internship, setInternship] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Application process states
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Unwrap params
  useEffect(() => {
    params.then(p => setUnwrappedParams(p));
  }, [params]);

  // Load Internship & User status
  useEffect(() => {
    if (!unwrappedParams) return;

    async function loadData() {
      try {
        // 1. Fetch Internship Details
        const res = await fetch(`/api/internships/${unwrappedParams!.id}`);
        const json = await res.json();
        if (json.success) {
          setInternship(json.data);
        } else {
          setErrorMessage(json.message || "Lowongan tidak ditemukan");
        }

        // 2. Fetch User session info if available
        let token: string | null = sessionStorage.getItem("accessToken");
        if (!token) {
          // Try refresh
          const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
          const refreshData = await refreshRes.json();
          if (refreshData.success && refreshData.data.accessToken) {
            const newAccToken = refreshData.data.accessToken as string;
            token = newAccToken;
            sessionStorage.setItem("accessToken", newAccToken);
          }
        }

        if (token) {
          const meRes = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });
          const meData = await meRes.json();
          if (meData.success) {
            setUser(meData.data.user);
            setProfile(meData.data.profile);

            // If user is Participant, check if they have already applied to this specific internship
            if (meData.data.user.role === "Participant") {
              const appRes = await fetch("/api/participant/applications", {
                headers: { Authorization: `Bearer ${token}` },
              });
              const appData = await appRes.json();
              if (appData.success) {
                const alreadyApplied = appData.data.some(
                  (app: any) => app.internshipId?._id === unwrappedParams!.id
                );
                setHasApplied(alreadyApplied);
              }
            }
          }
        }
      } catch (err) {
        console.error("Error loading detail data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [unwrappedParams]);

  // Apply to Internship
  const handleApply = async () => {
    if (!user) {
      router.push(`/login?callbackUrl=/internships/${unwrappedParams!.id}`);
      return;
    }

    if (user.role !== "Participant") {
      setErrorMessage("Hanya akun dengan role Peserta (Participant) yang dapat melamar lowongan magang.");
      return;
    }

    if (!profile || profile.completionPercentage < 100) {
      router.push("/dashboard/profile");
      return;
    }

    setApplying(true);
    setErrorMessage("");
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ internshipId: internship._id }),
      });

      const result = await res.json();
      if (result.success) {
        setApplySuccess(true);
        setHasApplied(true);
      } else {
        setErrorMessage(result.message || "Gagal mengirimkan lamaran");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Terjadi kesalahan koneksi");
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary text-sm">Memuat detail lowongan...</p>
        </div>
      </div>
    );
  }

  if (errorMessage && !internship) {
    return (
      <div className="min-h-screen bg-surface flex flex-col justify-between">
        <Navbar />
        <div className="flex-1 max-w-md mx-auto flex flex-col items-center justify-center text-center p-6 gap-4">
          <AlertCircle className="w-12 h-12 text-danger" />
          <h2 className="text-xl font-bold text-text-primary">Terjadi Kesalahan</h2>
          <p className="text-text-secondary text-sm">{errorMessage}</p>
          <Link
            href="/internships"
            className="bg-primary hover:bg-primary-hover text-white text-xs font-semibold px-5 py-2.5 rounded-lg shadow-xs"
          >
            Kembali ke Direktori
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const company = internship?.companyId;
  const initials = company?.companyName?.slice(0, 1) || "C";

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-surface font-sans py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          {/* Back Button */}
          <Link
            href="/internships"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-hover mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Direktori Lowongan
          </Link>

          {/* Error notice if state failed */}
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Job Main Header Card */}
          <div className="bg-white p-6 sm:p-8 rounded-card border border-border-custom shadow-xs mb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
              
              {/* Job Titles & Company */}
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
                  <Sparkles className="w-3 h-3" />
                  {internship.categoryId?.name || "Kategori Umum"}
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight leading-tight">
                  {internship.title}
                </h1>
                <div className="flex items-center gap-2 text-text-secondary text-sm">
                  <strong className="font-semibold text-text-primary">{company?.companyName || "Perusahaan Mitra"}</strong>
                  {company?.website && (
                    <a 
                      href={company.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline flex items-center gap-0.5 text-xs"
                    >
                      Kunjungi Website
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Logo */}
              {company?.logo ? (
                <img
                  src={company.logo}
                  alt={company.companyName}
                  className="w-16 h-16 rounded-2xl border border-border-custom object-cover"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-xl text-primary">
                  {initials}
                </div>
              )}

            </div>

            {/* Quick Metadata Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-border-custom/60 pt-6 mt-8">
              <div className="space-y-1">
                <p className="text-[11px] text-text-secondary uppercase tracking-wider font-semibold">Lokasi Kerja</p>
                <div className="flex items-center gap-1 text-xs text-text-primary font-bold">
                  <MapPin className="w-3.5 h-3.5 text-text-secondary" />
                  {internship.location}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] text-text-secondary uppercase tracking-wider font-semibold">Metode Kerja</p>
                <div className="flex items-center gap-1 text-xs text-text-primary font-bold">
                  <Briefcase className="w-3.5 h-3.5 text-text-secondary" />
                  {internship.workType}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] text-text-secondary uppercase tracking-wider font-semibold">Durasi Kontrak</p>
                <div className="flex items-center gap-1 text-xs text-text-primary font-bold">
                  <Clock className="w-3.5 h-3.5 text-text-secondary" />
                  {internship.duration} Bulan
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] text-text-secondary uppercase tracking-wider font-semibold">Kuota Penerimaan</p>
                <div className="flex items-center gap-1 text-xs text-text-primary font-bold">
                  <Users className="w-3.5 h-3.5 text-text-secondary" />
                  {internship.quota} Orang
                </div>
              </div>
            </div>
          </div>

          {/* Two Column details layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Descriptions */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Description */}
              <div className="bg-white p-6 sm:p-8 rounded-card border border-border-custom shadow-xs space-y-4">
                <h2 className="text-base font-bold text-text-primary border-b border-border-custom pb-2">Deskripsi Pekerjaan</h2>
                <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                  {internship.description}
                </p>
              </div>

              {/* Requirements */}
              <div className="bg-white p-6 sm:p-8 rounded-card border border-border-custom shadow-xs space-y-4">
                <h2 className="text-base font-bold text-text-primary border-b border-border-custom pb-2">Kualifikasi / Persyaratan</h2>
                <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                  {internship.requirements}
                </p>
              </div>

              {/* Benefits */}
              {internship.benefits && (
                <div className="bg-white p-6 sm:p-8 rounded-card border border-border-custom shadow-xs space-y-4">
                  <h2 className="text-base font-bold text-text-primary border-b border-border-custom pb-2">Benefit & Fasilitas</h2>
                  <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                    {internship.benefits}
                  </p>
                </div>
              )}
            </div>

            {/* Right Column: Sidebar Action & Guidelines */}
            <div className="space-y-6">
              
              {/* Application Block */}
              <div className="bg-white p-6 rounded-card border border-border-custom shadow-xs space-y-4 text-center lg:text-left">
                <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">Pendaftaran Magang</h3>
                
                <div className="flex items-center justify-between text-xs text-text-secondary border-b border-border-custom/50 pb-3">
                  <span>Batas Akhir:</span>
                  <strong className="text-text-primary font-bold flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(internship.deadline).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })}
                  </strong>
                </div>

                {/* Conditional Actions */}
                {applySuccess ? (
                  <div className="p-4 rounded-xl bg-success/10 border border-success/20 text-success text-xs text-center space-y-2">
                    <CheckCircle className="w-6 h-6 mx-auto" />
                    <p className="font-bold">Lamaran Terkirim!</p>
                    <p className="text-[11px] leading-relaxed">Lamaran Anda sukses dikirimkan ke mitra perusahaan. Pantau status lamaran di dashboard.</p>
                    <Link
                      href="/dashboard"
                      className="block bg-success hover:bg-success-dark text-white rounded-lg py-2 font-semibold text-[11px] mt-2 text-center"
                    >
                      Pantau Lamaran
                    </Link>
                  </div>
                ) : hasApplied ? (
                  <button
                    disabled
                    className="w-full bg-success/10 text-success border border-success/20 rounded-button py-3 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Sudah Dilamar
                  </button>
                ) : (
                  <div className="space-y-4">
                    {/* If user is logged in but profile not complete */}
                    {user && user.role === "Participant" && profile && profile.completionPercentage < 100 && (
                      <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs space-y-2">
                        <div className="flex gap-1.5 font-bold">
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>Profil Belum Lengkap ({profile.completionPercentage}%)</span>
                        </div>
                        <p className="text-[11px] text-left leading-relaxed">Sistem mewajibkan kelengkapan data 100% untuk memvalidasi lampiran CV/KTP sebelum melamar.</p>
                        <Link
                          href="/dashboard/profile"
                          className="block text-center bg-amber-600 hover:bg-amber-700 text-white rounded-lg py-2 font-bold text-[11px]"
                        >
                          Lengkapi Profil Sekarang
                        </Link>
                      </div>
                    )}

                    {/* Main Apply Button */}
                    <button
                      onClick={handleApply}
                      disabled={applying || (user && user.role !== "Participant")}
                      className="w-full bg-primary hover:bg-primary-hover disabled:bg-border-custom text-white disabled:text-text-secondary rounded-button py-3 text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {applying ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Mengirim Lamaran...
                        </>
                      ) : !user ? (
                        <>
                          Login & Lamar Magang
                          <Send className="w-4 h-4" />
                        </>
                      ) : user.role !== "Participant" ? (
                        "Hanya untuk Peserta"
                      ) : profile?.completionPercentage < 100 ? (
                        "Lengkapi Profil untuk Melamar"
                      ) : (
                        <>
                          Kirim Lamaran Sekarang
                          <Send className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Platform Guidelines */}
              <div className="bg-white p-6 rounded-card border border-border-custom shadow-xs text-xs text-text-secondary space-y-3 leading-relaxed">
                <h4 className="font-bold text-text-primary flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5 text-primary" />
                  Jaminan Keamanan Magang
                </h4>
                <p>
                  Seluruh program magang di platform ini dilindungi oleh regulasi Kemnaker RI.
                </p>
                <p>
                  Perusahaan dilarang menarik biaya apa pun dari peserta selama proses pendaftaran maupun pelaksanaan magang.
                </p>
              </div>

            </div>

          </div>

        </div>
      </main>

      <Footer />
    </>
  );
}
