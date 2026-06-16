"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Building, Settings, Shield, Plus, ShieldCheck, LogOut, Check, X,
  Briefcase, FileText, Loader2, UserPlus, Calendar, ShieldAlert
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "@/components/shared/ThemeProvider";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  // Data lists
  const [companies, setCompanies] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [internships, setInternships] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);

  // System settings states
  const [settings, setSettings] = useState<any>({
    activePeriod: "Periode Ganjil 2026",
    companyRegStart: "",
    companyRegEnd: "",
    companyVerificationStart: "",
    companyVerificationEnd: "",
    lokerPublishStart: "",
    lokerPublishEnd: "",
    applyStart: "",
    applyEnd: "",
    autoVerifyLoker: false,
    maxLokerPerCompany: 5,
    defaultInternshipDuration: 6,
  });

  const [activeTab, setActiveTab] = useState<"companies" | "categories" | "internships" | "settings" | "admins" | "logs">("companies");
  
  // Form submissions
  const [newCatName, setNewCatName] = useState("");
  const [catSubmitting, setCatSubmitting] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [adminSubmitting, setAdminSubmitting] = useState(false);
  const [settingsSubmitting, setSettingsSubmitting] = useState(false);

  // Feedback banner
  const [feedback, setFeedback] = useState({ success: false, message: "" });

  async function loadData() {
    try {
      let token = sessionStorage.getItem("accessToken");
      if (!token) {
        const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
        const refreshData = await refreshRes.json();
        if (refreshData.success && refreshData.data.accessToken) {
          token = refreshData.data.accessToken;
          sessionStorage.setItem("accessToken", token as string);
        } else {
          router.push("/admin/login");
          return;
        }
      }

      // Check user role
      const meRes = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const meData = await meRes.json();
      if (!meData.success || meData.data.user.role !== "Super Admin") {
        sessionStorage.removeItem("accessToken");
        router.push("/admin/login");
        return;
      }
      setUser(meData.data.user);

      // Fetch admin data
      const compRes = await fetch("/api/admin/companies", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const compData = await compRes.json();
      if (compData.success) setCompanies(compData.data);

      const intRes = await fetch("/api/admin/internships", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const intData = await intRes.json();
      if (intData.success) setInternships(intData.data);

      const logsRes = await fetch("/api/admin/audit-logs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const logsData = await logsRes.json();
      if (logsData.success) setAuditLogs(logsData.data);

      const catsRes = await fetch("/api/categories");
      const catsData = await catsRes.json();
      if (catsData.success) setCategories(catsData.data);

      const settingsRes = await fetch("/api/admin/settings");
      const settingsData = await settingsRes.json();
      if (settingsData.success && settingsData.data) {
        const s = settingsData.data;
        setSettings({
          activePeriod: s.activePeriod,
          companyRegStart: s.companyRegStart ? s.companyRegStart.split("T")[0] : "",
          companyRegEnd: s.companyRegEnd ? s.companyRegEnd.split("T")[0] : "",
          companyVerificationStart: s.companyVerificationStart ? s.companyVerificationStart.split("T")[0] : "",
          companyVerificationEnd: s.companyVerificationEnd ? s.companyVerificationEnd.split("T")[0] : "",
          lokerPublishStart: s.lokerPublishStart ? s.lokerPublishStart.split("T")[0] : "",
          lokerPublishEnd: s.lokerPublishEnd ? s.lokerPublishEnd.split("T")[0] : "",
          applyStart: s.applyStart ? s.applyStart.split("T")[0] : "",
          applyEnd: s.applyEnd ? s.applyEnd.split("T")[0] : "",
          autoVerifyLoker: s.autoVerifyLoker,
          maxLokerPerCompany: s.maxLokerPerCompany,
          defaultInternshipDuration: s.defaultInternshipDuration,
        });
      }

      const adminsRes = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const adminsData = await adminsRes.json();
      if (adminsData.success) setAdminUsers(adminsData.data);

    } catch (err) {
      console.error("Failed to load CMS data:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    sessionStorage.removeItem("accessToken");
    router.push("/admin/login");
  };

  const handleVerifyCompany = async (companyId: string, approve: boolean) => {
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ companyId, approve }),
      });
      const data = await res.json();
      if (data.success) {
        showFeedback(true, `Perusahaan berhasil ${approve ? "disetujui" : "ditolak"}`);
        loadData();
      } else {
        showFeedback(false, data.message);
      }
    } catch (err) {
      showFeedback(false, "Gagal mengubah status verifikasi");
    }
  };

  const handleVerifyInternship = async (internshipId: string, approve: boolean) => {
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch(`/api/admin/internships/${internshipId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ approve }),
      });
      const data = await res.json();
      if (data.success) {
        showFeedback(true, data.message);
        loadData();
      } else {
        showFeedback(false, data.message);
      }
    } catch (err) {
      showFeedback(false, "Gagal memverifikasi lowongan");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;
    setCatSubmitting(true);
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newCatName }),
      });
      const data = await res.json();
      if (data.success) {
        showFeedback(true, "Kategori baru berhasil ditambahkan");
        setNewCatName("");
        loadData();
      } else {
        showFeedback(false, data.message);
      }
    } catch (err) {
      showFeedback(false, "Gagal menambahkan kategori");
    } finally {
      setCatSubmitting(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail || !newAdminPassword) return;
    setAdminSubmitting(true);
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email: newAdminEmail, password: newAdminPassword }),
      });
      const data = await res.json();
      if (data.success) {
        showFeedback(true, "Akun admin baru berhasil dibuat");
        setNewAdminEmail("");
        setNewAdminPassword("");
        loadData();
      } else {
        showFeedback(false, data.message);
      }
    } catch (err) {
      showFeedback(false, "Gagal membuat akun admin");
    } finally {
      setAdminSubmitting(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSubmitting(true);
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        showFeedback(true, "Konfigurasi global berhasil disimpan");
        loadData();
      } else {
        showFeedback(false, data.message);
      }
    } catch (err) {
      showFeedback(false, "Gagal menyimpan pengaturan");
    } finally {
      setSettingsSubmitting(false);
    }
  };

  const showFeedback = (success: boolean, message: string) => {
    setFeedback({ success, message });
    setTimeout(() => setFeedback({ success: false, message: "" }), 4000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-900 dark:text-zinc-100" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans">
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-[6px] bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950">
              <Shield className="w-4 h-4" />
            </span>
            <div>
              <span className="font-bold text-base tracking-tight block">MagangHub Admin</span>
              <span className="text-[10px] text-zinc-500 font-mono">CMS Panel</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-[6px] text-xs font-semibold"
            >
              {theme === "light" ? "🌙 Dark" : "☀️ Light"}
            </button>
            <span className="text-xs bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full font-mono text-zinc-600 dark:text-zinc-400">
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="text-xs font-semibold text-red-600 hover:text-red-500 flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar */}
        <aside className="space-y-1">
          <button
            onClick={() => setActiveTab("companies")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "companies" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <Building className="w-4 h-4" />
            Verifikasi Perusahaan
          </button>
          
          <button
            onClick={() => setActiveTab("internships")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "internships" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Moderasi Lowongan
          </button>

          <button
            onClick={() => setActiveTab("categories")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "categories" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <Plus className="w-4 h-4" />
            Kelola Kategori
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "settings" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <Calendar className="w-4 h-4" />
            Pengaturan Periode & Timelines
          </button>

          <button
            onClick={() => setActiveTab("admins")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "admins" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <UserPlus className="w-4 h-4" />
            Tambah Admin
          </button>

          <button
            onClick={() => setActiveTab("logs")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "logs" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <FileText className="w-4 h-4" />
            Log Aktivitas / Audit
          </button>
        </aside>

        {/* Content Area */}
        <main className="md:col-span-3 space-y-6">
          
          {feedback.message && (
            <div className={`p-4 rounded-[6px] text-xs font-semibold border ${
              feedback.success 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" 
                : "bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400"
            }`}>
              {feedback.message}
            </div>
          )}

          {/* TAB 1: Companies */}
          {activeTab === "companies" && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs">
              <h2 className="text-lg font-bold tracking-tight mb-1">Daftar Kemitraan Perusahaan</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-6">Tinjau dan setujui berkas legalitas dari mitra industri baru.</p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      <th className="py-3 px-2">Nama Perusahaan</th>
                      <th className="py-3 px-2">Website</th>
                      <th className="py-3 px-2">Alamat</th>
                      <th className="py-3 px-2 text-center">Status</th>
                      <th className="py-3 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
                    {companies.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-zinc-400 font-mono">Belum ada perusahaan mendaftar</td>
                      </tr>
                    ) : (
                      companies.map((c) => (
                        <tr key={c._id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                          <td className="py-4 px-2 font-bold">{c.companyName}</td>
                          <td className="py-4 px-2">
                            {c.website ? (
                              <a href={c.website} target="_blank" className="underline hover:text-zinc-600 dark:hover:text-zinc-350 font-mono">{c.website}</a>
                            ) : "-"}
                          </td>
                          <td className="py-4 px-2 text-zinc-500 max-w-[200px] truncate">{c.address}</td>
                          <td className="py-4 px-2 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              c.verificationStatus === "Approved" 
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                                : c.verificationStatus === "Rejected"
                                ? "bg-red-500/10 text-red-600 dark:text-red-400"
                                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            }`}>
                              {c.verificationStatus}
                            </span>
                          </td>
                          <td className="py-4 px-2 text-right">
                            {c.verificationStatus === "Pending" ? (
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => handleVerifyCompany(c._id, true)}
                                  className="p-1 rounded-[4px] hover:bg-emerald-500/10 text-emerald-600 cursor-pointer"
                                  title="Approve"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleVerifyCompany(c._id, false)}
                                  className="p-1 rounded-[4px] hover:bg-red-500/10 text-red-600 cursor-pointer"
                                  title="Reject"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-zinc-400">-</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: Internships Moderation */}
          {activeTab === "internships" && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs">
              <h2 className="text-lg font-bold tracking-tight mb-1">Moderasi Lowongan Magang Nasional</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-6">Persetujuan program lowongan yang diposting oleh industri agar sesuai standar Kemnaker.</p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      <th className="py-3 px-2">Lowongan</th>
                      <th className="py-3 px-2">Perusahaan</th>
                      <th className="py-3 px-2">Kategori / Kuota</th>
                      <th className="py-3 px-2 text-center">Status Loker</th>
                      <th className="py-3 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
                    {internships.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-zinc-400 font-mono">Belum ada lowongan terdaftar</td>
                      </tr>
                    ) : (
                      internships.map((i) => (
                        <tr key={i._id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                          <td className="py-4 px-2">
                            <div className="font-bold">{i.title}</div>
                            <div className="text-[10px] text-zinc-400 font-mono">{i.location} ({i.workType})</div>
                          </td>
                          <td className="py-4 px-2 font-medium">{i.companyId?.companyName || "Unknown"}</td>
                          <td className="py-4 px-2">
                            <div>{i.categoryId?.name}</div>
                            <div className="text-[10px] text-zinc-400">{i.quota} Kuota | {i.duration} Bulan</div>
                          </td>
                          <td className="py-4 px-2 text-center">
                            <div className="flex flex-col gap-1 items-center">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                i.isApproved 
                                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                              }`}>
                                {i.isApproved ? "Approved" : "Pending Approval"}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-2 text-right">
                            {!i.isApproved ? (
                              <button
                                onClick={() => handleVerifyInternship(i._id, true)}
                                className="px-2.5 py-1 text-[10px] font-bold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 rounded-[4px] hover:opacity-90 cursor-pointer"
                              >
                                Approve
                              </button>
                            ) : (
                              <button
                                onClick={() => handleVerifyInternship(i._id, false)}
                                className="px-2.5 py-1 text-[10px] font-bold border border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-[4px] cursor-pointer"
                              >
                                Revoke
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Categories */}
          {activeTab === "categories" && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs space-y-8">
              <div>
                <h2 className="text-lg font-bold tracking-tight mb-1">Kelola Kategori Lowongan</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-6">Tambah kategori bidang baru untuk mempermudah pemetaan pencarian lowongan.</p>

                <form onSubmit={handleCreateCategory} className="flex gap-2 max-w-md">
                  <input
                    type="text"
                    required
                    placeholder="Nama Kategori Baru"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100"
                  />
                  <button
                    type="submit"
                    disabled={catSubmitting}
                    className="px-4 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold rounded-[6px] text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {catSubmitting ? "Loading..." : "Tambah"}
                  </button>
                </form>
              </div>

              <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6">
                <h3 className="text-sm font-bold mb-4">Kategori Terdaftar</h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <span 
                      key={c._id} 
                      className="px-3 py-1 rounded-full text-xs bg-zinc-100 dark:bg-zinc-800 border border-zinc-250 dark:border-zinc-700 text-zinc-800 dark:text-zinc-300 font-medium"
                    >
                      {c.name} <span className="text-[10px] text-zinc-400 font-mono">({c.slug})</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Period Settings */}
          {activeTab === "settings" && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs">
              <h2 className="text-lg font-bold tracking-tight mb-1">Pengaturan Periode & Timeline Global</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-6">Atur siklus pendaftaran industri, verifikasi berkas, penerbitan lowongan, dan masa melamar secara serentak.</p>

              <form onSubmit={handleSaveSettings} className="space-y-6 max-w-2xl">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">Nama Periode Aktif</label>
                    <input
                      type="text"
                      required
                      value={settings.activePeriod}
                      onChange={(e) => setSettings({ ...settings, activePeriod: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">Durasi Magang Global (Bulan)</label>
                    <select
                      value={settings.defaultInternshipDuration}
                      onChange={(e) => setSettings({ ...settings, defaultInternshipDuration: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                    >
                      <option value={3}>3 Bulan</option>
                      <option value={6}>6 Bulan (Default)</option>
                    </select>
                  </div>
                </div>

                <hr className="border-zinc-150 dark:border-zinc-800" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Company Reg Dates */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">1. Pendaftaran Perusahaan</h3>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-500">Tanggal Mulai</label>
                      <input
                        type="date"
                        required
                        value={settings.companyRegStart}
                        onChange={(e) => setSettings({ ...settings, companyRegStart: e.target.value })}
                        className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-500">Tanggal Selesai</label>
                      <input
                        type="date"
                        required
                        value={settings.companyRegEnd}
                        onChange={(e) => setSettings({ ...settings, companyRegEnd: e.target.value })}
                        className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs"
                      />
                    </div>
                  </div>

                  {/* Company Verify Dates */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">2. Verifikasi Dokumen Perusahaan</h3>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-500">Tanggal Mulai</label>
                      <input
                        type="date"
                        required
                        value={settings.companyVerificationStart}
                        onChange={(e) => setSettings({ ...settings, companyVerificationStart: e.target.value })}
                        className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-500">Tanggal Selesai</label>
                      <input
                        type="date"
                        required
                        value={settings.companyVerificationEnd}
                        onChange={(e) => setSettings({ ...settings, companyVerificationEnd: e.target.value })}
                        className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs"
                      />
                    </div>
                  </div>

                  {/* Loker Posting Dates */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">3. Unggah Lowongan (Loker)</h3>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-500">Tanggal Mulai</label>
                      <input
                        type="date"
                        required
                        value={settings.lokerPublishStart}
                        onChange={(e) => setSettings({ ...settings, lokerPublishStart: e.target.value })}
                        className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-500">Tanggal Selesai</label>
                      <input
                        type="date"
                        required
                        value={settings.lokerPublishEnd}
                        onChange={(e) => setSettings({ ...settings, lokerPublishEnd: e.target.value })}
                        className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs"
                      />
                    </div>
                  </div>

                  {/* Student Apply Dates */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">4. Pendaftaran Peserta (Apply)</h3>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-500">Tanggal Mulai</label>
                      <input
                        type="date"
                        required
                        value={settings.applyStart}
                        onChange={(e) => setSettings({ ...settings, applyStart: e.target.value })}
                        className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-500">Tanggal Selesai</label>
                      <input
                        type="date"
                        required
                        value={settings.applyEnd}
                        onChange={(e) => setSettings({ ...settings, applyEnd: e.target.value })}
                        className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs"
                      />
                    </div>
                  </div>
                </div>

                <hr className="border-zinc-150 dark:border-zinc-800" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Max lock limit */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">Limit Lowongan Per Perusahaan</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={settings.maxLokerPerCompany}
                      onChange={(e) => setSettings({ ...settings, maxLokerPerCompany: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                    />
                    <p className="text-[10px] text-zinc-400">Maksimal loker yang boleh diposting mitra perusahaan pada periode berjalan.</p>
                  </div>

                  {/* Auto Verify Toggle */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider block">Verifikasi Otomatis Lowongan (Auto-Verify)</label>
                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, autoVerifyLoker: !settings.autoVerifyLoker })}
                        className={`w-11 h-6 rounded-full transition-all relative ${
                          settings.autoVerifyLoker ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-200 dark:bg-zinc-800"
                        }`}
                      >
                        <span className={`w-4 h-4 rounded-full bg-white dark:bg-zinc-950 absolute top-1 transition-all ${
                          settings.autoVerifyLoker ? "left-6" : "left-1"
                        }`} />
                      </button>
                      <span className="text-xs font-medium">
                        {settings.autoVerifyLoker ? "Otomatis Disetujui (Auto)" : "Harus Disetujui Admin"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={settingsSubmitting}
                    className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold rounded-[6px] text-xs cursor-pointer disabled:opacity-50"
                  >
                    {settingsSubmitting ? "Menyimpan..." : "Simpan Konfigurasi Sistem"}
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* TAB 5: Add Admins */}
          {activeTab === "admins" && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs space-y-8">
              <div>
                <h2 className="text-lg font-bold tracking-tight mb-1">Manajemen Admin Tambahan</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-6">Daftarkan akun administrator baru untuk membantu pengelolaan platform.</p>

                <form onSubmit={handleCreateAdmin} className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Email Admin Baru</label>
                    <input
                      type="email"
                      required
                      placeholder="admin2@maganghub.go.id"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={adminSubmitting}
                    className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold rounded-[6px] text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    {adminSubmitting ? "Membuat Akun..." : "Buat Akun Admin"}
                  </button>
                </form>
              </div>

              <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6">
                <h3 className="text-sm font-bold mb-4">Daftar Admin Aktif</h3>
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {adminUsers.map((adm) => (
                    <div key={adm._id} className="py-3 flex items-center justify-between text-xs">
                      <div className="font-mono">{adm.email}</div>
                      <span className="px-2 py-0.5 rounded-[4px] bg-red-500/10 text-red-600 dark:text-red-400 text-[9px] font-bold uppercase">Super Admin</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Logs */}
          {activeTab === "logs" && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs">
              <h2 className="text-lg font-bold tracking-tight mb-1">Log Audit / Aktivitas Administratif</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-6 font-sans">Lacak seluruh riwayat penambahan kategori, persetujuan perusahaan, verifikasi loker, dan modifikasi settings.</p>

              <div className="space-y-3">
                {auditLogs.length === 0 ? (
                  <div className="py-8 text-center text-zinc-400 font-mono text-xs">Belum ada catatan aktivitas</div>
                ) : (
                  auditLogs.map((log) => (
                    <div 
                      key={log._id} 
                      className="p-3.5 rounded-[6px] border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="font-semibold text-zinc-800 dark:text-zinc-200">{log.action}</div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400">{log.details}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="block text-[10px] font-bold font-mono text-zinc-500">{log.actorId?.email || "System"}</span>
                        <span className="text-[9px] text-zinc-400">{new Date(log.createdAt).toLocaleString("id-ID")}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </main>
      </div>

    </div>
  );
}
