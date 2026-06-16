"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  User, FileText, CheckCircle, Clock, AlertCircle, 
  ArrowRight, Loader2, LogOut, Settings, ExternalLink
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { useTheme } from "@/components/shared/ThemeProvider";

export default function ParticipantDashboardPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);

  async function loadDashboardData() {
    try {
      let token = sessionStorage.getItem("accessToken");
      if (!token) {
        const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
        const refreshData = await refreshRes.json();
        if (refreshData.success && refreshData.data.accessToken) {
          token = refreshData.data.accessToken;
          sessionStorage.setItem("accessToken", token as string);
        } else {
          router.push("/login");
          return;
        }
      }

      // Fetch User context
      const meRes = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const meData = await meRes.json();
      
      if (!meData.success) {
        sessionStorage.removeItem("accessToken");
        router.push("/login");
        return;
      }

      const role = meData.data.user.role;
      if (role === "Super Admin") {
        router.push("/admin");
        return;
      } else if (role === "Company") {
        router.push("/company");
        return;
      }

      setUser(meData.data.user);
      setProfile(meData.data.profile);

      // Fetch student applications
      const appRes = await fetch("/api/participant/applications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const appData = await appRes.json();
      if (appData.success) {
        setApplications(appData.data);
      }

    } catch (err) {
      console.error("Error loading participant dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    sessionStorage.removeItem("accessToken");
    router.push("/login");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Accepted":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">Diterima</span>;
      case "Rejected":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-600 dark:text-red-400">Ditolak</span>;
      case "Shortlisted":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-600 dark:text-sky-400">Shortlisted</span>;
      case "Interview":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400">Interview</span>;
      case "Reviewed":
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">Ditinjau</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400">Terkirim</span>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-900 dark:text-zinc-100" />
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-200">
        
        {/* Banner Section */}
        <section className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 py-12">
          <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight">Halo, {profile?.fullName || user?.email}</h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Pantau kelengkapan profil Anda dan status lamaran magang di bawah ini.</p>
            </div>
            <div className="flex items-center gap-3">
              <Link 
                href="/dashboard/profile"
                className="px-4 py-2 text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-[6px] shadow-xs flex items-center gap-1.5 transition-colors"
              >
                <Settings className="w-4 h-4" />
                Edit Profil Berkas
              </Link>
              <button 
                onClick={handleLogout}
                className="px-4 py-2 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-[6px] shadow-xs transition-colors flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </section>

        {/* Workspace Panels */}
        <section className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left: Completeness Card */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-[6px] bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100">
                  <User className="w-4 h-4" />
                </span>
                <h3 className="font-bold text-xs uppercase tracking-wider text-zinc-400">Kelengkapan Profil</h3>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-end text-xs">
                  <span className="font-bold text-lg">{profile?.completionPercentage || 0}%</span>
                  <span className="text-zinc-400 font-medium">Syarat minimal 100%</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-zinc-900 dark:bg-zinc-100 h-full rounded-full transition-all duration-500"
                    style={{ width: `${profile?.completionPercentage || 0}%` }}
                  />
                </div>
              </div>

              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-2">
                <p>⚠️ **Aturan Penting**: Tombol kirim berkas (Apply) hanya akan aktif jika profil kelengkapan Anda telah mencapai **100%**.</p>
                <Link href="/dashboard/profile" className="text-zinc-900 dark:text-white font-bold inline-flex items-center gap-1 hover:underline">
                  Lengkapi berkas profil Anda sekarang
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Applications list */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <h3 className="font-bold text-sm uppercase tracking-wider text-zinc-400">Riwayat Lamaran Anda</h3>
                <span className="text-xs bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full text-zinc-600 dark:text-zinc-400 font-mono font-bold">
                  {applications.length} Posisi
                </span>
              </div>

              {applications.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <FileText className="w-8 h-8 mx-auto text-zinc-300 dark:text-zinc-700" />
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Anda belum melamar program magang apapun.</p>
                  <Link href="/internships" className="text-zinc-900 dark:text-white font-bold text-xs inline-flex items-center gap-1 hover:underline">
                    Cari Lowongan Magang
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {applications.map((app) => (
                    <div key={app._id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="font-bold text-sm text-zinc-900 dark:text-white hover:underline">
                          <Link href={`/internships/${app.internshipId?._id}`}>
                            {app.internshipId?.title || "Lowongan Dihapus"}
                          </Link>
                        </div>
                        <div className="text-xs text-zinc-500 font-medium">{app.companyId?.companyName}</div>
                        <div className="text-[10px] text-zinc-450 dark:text-zinc-400 font-mono flex items-center gap-2">
                          <span>Dikirim: {new Date(app.createdAt).toLocaleDateString("id-ID")}</span>
                          <span>•</span>
                          <span>Durasi: {app.internshipId?.duration || 6} Bulan</span>
                        </div>
                        {app.notes && (
                          <div className="mt-2 text-[10px] text-indigo-600 dark:text-indigo-400 bg-indigo-500/5 border border-indigo-500/10 p-2 rounded-[4px] font-sans">
                            <strong>Instruksi Mitra:</strong> {app.notes}
                          </div>
                        )}
                      </div>
                      <div className="shrink-0 flex items-center gap-3">
                        {getStatusBadge(app.status)}
                        <Link 
                          href={`/internships/${app.internshipId?._id}`}
                          className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </section>

      </main>

      <Footer />
    </>
  );
}
