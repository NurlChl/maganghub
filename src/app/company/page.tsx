"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Building2, Briefcase, FileText, CheckCircle, Clock, AlertCircle, 
  Plus, LogOut, ArrowRight, Settings, Loader2, Check, X, ShieldAlert,
  MapPin
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "@/components/shared/ThemeProvider";
import SearchableSelect from "@/components/shared/SearchableSelect";

export default function CompanyDashboardPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  
  // Data States
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [internships, setInternships] = useState<any[]>([]);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [globalSettings, setGlobalSettings] = useState<any>(null);

  // Tab State
  const [activeTab, setActiveTab] = useState<"overview" | "postings" | "applicants" | "profile">("overview");

  // Create Internship Modal Form
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: "",
    categoryId: "",
    description: "",
    requirements: "",
    benefits: "",
    quota: 1,
    location: "",
    province: "",
    city: "",
    district: "",
    addressDetail: "",
    workType: "Hybrid",
    deadline: "",
  });

  // Edit Company Profile Form
  const [editProfileForm, setEditProfileForm] = useState({
    companyName: "",
    website: "",
    logo: "",
    description: "",
    address: "",
    province: "",
    city: "",
    district: "",
  });
  const [profileSubmitting, setProfileSubmitting] = useState(false);

  // Profile Edit Region States
  const [profileProvinces, setProfileProvinces] = useState<any[]>([]);
  const [profileRegencies, setProfileRegencies] = useState<any[]>([]);
  const [profileDistricts, setProfileDistricts] = useState<any[]>([]);

  const [profileProvId, setProfileProvId] = useState("");
  const [profileRegId, setProfileRegId] = useState("");
  const [profileDistId, setProfileDistId] = useState("");

  // Create Loker Region States
  const [lokerProvinces, setLokerProvinces] = useState<any[]>([]);
  const [lokerRegencies, setLokerRegencies] = useState<any[]>([]);
  const [lokerDistricts, setLokerDistricts] = useState<any[]>([]);

  const [lokerProvId, setLokerProvId] = useState("");
  const [lokerRegId, setLokerRegId] = useState("");
  const [lokerDistId, setLokerDistId] = useState("");

  // Fetch Provinces on Mount
  useEffect(() => {
    async function fetchProvinces() {
      try {
        const res = await fetch("https://emsifa.github.io/api-wilayah-indonesia/api/provinces.json");
        if (res.ok) {
          const data = await res.json();
          const mapped = data.map((p: any) => ({ value: p.id, label: p.name }));
          setProfileProvinces(mapped);
          setLokerProvinces(mapped);
        }
      } catch (err) {
        console.error("Failed to load provinces:", err);
      }
    }
    fetchProvinces();
  }, []);

  // Fetch Regencies for Profile Edit
  useEffect(() => {
    if (!profileProvId) {
      setProfileRegencies([]);
      setProfileRegId("");
      return;
    }
    async function fetchRegencies() {
      try {
        const res = await fetch(`https://emsifa.github.io/api-wilayah-indonesia/api/regencies/${profileProvId}.json`);
        if (res.ok) {
          const data = await res.json();
          setProfileRegencies(data.map((r: any) => ({ value: r.id, label: r.name })));
        }
      } catch (err) {
        console.error("Failed to load regencies for profile:", err);
      }
    }
    fetchRegencies();
  }, [profileProvId]);

  // Fetch Districts for Profile Edit
  useEffect(() => {
    if (!profileRegId) {
      setProfileDistricts([]);
      setProfileDistId("");
      return;
    }
    async function fetchDistricts() {
      try {
        const res = await fetch(`https://emsifa.github.io/api-wilayah-indonesia/api/districts/${profileRegId}.json`);
        if (res.ok) {
          const data = await res.json();
          setProfileDistricts(data.map((d: any) => ({ value: d.id, label: d.name })));
        }
      } catch (err) {
        console.error("Failed to load districts for profile:", err);
      }
    }
    fetchDistricts();
  }, [profileRegId]);

  // Fetch Regencies for Loker Modal
  useEffect(() => {
    if (!lokerProvId) {
      setLokerRegencies([]);
      setLokerRegId("");
      return;
    }
    async function fetchRegencies() {
      try {
        const res = await fetch(`https://emsifa.github.io/api-wilayah-indonesia/api/regencies/${lokerProvId}.json`);
        if (res.ok) {
          const data = await res.json();
          setLokerRegencies(data.map((r: any) => ({ value: r.id, label: r.name })));
        }
      } catch (err) {
        console.error("Failed to load regencies for loker:", err);
      }
    }
    fetchRegencies();
  }, [lokerProvId]);

  // Fetch Districts for Loker Modal
  useEffect(() => {
    if (!lokerRegId) {
      setLokerDistricts([]);
      setLokerDistId("");
      return;
    }
    async function fetchDistricts() {
      try {
        const res = await fetch(`https://emsifa.github.io/api-wilayah-indonesia/api/districts/${lokerRegId}.json`);
        if (res.ok) {
          const data = await res.json();
          setLokerDistricts(data.map((d: any) => ({ value: d.id, label: d.name })));
        }
      } catch (err) {
        console.error("Failed to load districts for loker:", err);
      }
    }
    fetchDistricts();
  }, [lokerRegId]);

  // Map Profile Text Names from DB to API IDs dynamically
  useEffect(() => {
    if (profileProvinces.length > 0 && editProfileForm.province && !profileProvId) {
      const match = profileProvinces.find(
        (p) => p.label.toLowerCase() === editProfileForm.province.toLowerCase()
      );
      if (match) setProfileProvId(match.value);
    }
  }, [profileProvinces, editProfileForm.province]);

  useEffect(() => {
    if (profileRegencies.length > 0 && editProfileForm.city && !profileRegId) {
      const match = profileRegencies.find(
        (r) => r.label.toLowerCase() === editProfileForm.city.toLowerCase()
      );
      if (match) setProfileRegId(match.value);
    }
  }, [profileRegencies, editProfileForm.city]);

  useEffect(() => {
    if (profileDistricts.length > 0 && editProfileForm.district && !profileDistId) {
      const match = profileDistricts.find(
        (d) => d.label.toLowerCase() === editProfileForm.district.toLowerCase()
      );
      if (match) setProfileDistId(match.value);
    }
  }, [profileDistricts, editProfileForm.district]);

  // Upload Legal Docs
  const [npwpUrl, setNpwpUrl] = useState("");
  const [legalitasUrl, setLegalitasUrl] = useState("");
  const [docSubmitting, setDocSubmitting] = useState(false);

  // Review Student Application Modal
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [reviewStatus, setReviewStatus] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Feedback Notification
  const [feedback, setFeedback] = useState({ success: false, message: "" });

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
          router.push("/company/login");
          return;
        }
      }

      // Fetch User context
      const meRes = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const meData = await meRes.json();
      if (!meData.success || meData.data.user.role !== "Company") {
        sessionStorage.removeItem("accessToken");
        router.push("/company/login");
        return;
      }
      setUser(meData.data.user);
      setProfile(meData.data.profile);

      // Load Business info to form
      const comp = meData.data.profile;
      if (comp) {
        setEditProfileForm({
          companyName: comp.companyName || "",
          website: comp.website || "",
          logo: comp.logo || "",
          description: comp.description || "",
          address: comp.address || "",
          province: comp.province || "",
          city: comp.city || "",
          district: comp.district || "",
        });
      }

      // Fetch active internships published by the company
      const intRes = await fetch("/api/company/internships", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const intData = await intRes.json();
      if (intData.success) {
        setInternships(intData.data);
      }

      // Fetch applicant profiles applying to company
      const appRes = await fetch("/api/company/applications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const appData = await appRes.json();
      if (appData.success) {
        setApplicants(appData.data);
      }

      // Fetch system categories
      const catRes = await fetch("/api/categories");
      const catData = await catRes.json();
      if (catData.success) {
        setCategories(catData.data);
      }

      // Fetch legal documents
      const docsRes = await fetch("/api/company/documents", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const docsData = await docsRes.json();
      if (docsData.success) {
        const npwpDoc = docsData.data.find((d: any) => d.documentType === "NPWP");
        const legalDoc = docsData.data.find((d: any) => d.documentType === "Legalitas");
        if (npwpDoc) setNpwpUrl(npwpDoc.fileUrl);
        if (legalDoc) setLegalitasUrl(legalDoc.fileUrl);
      }

      // Fetch system settings
      const settingsRes = await fetch("/api/admin/settings");
      const settingsData = await settingsRes.json();
      if (settingsData.success) {
        setGlobalSettings(settingsData.data);
      }

    } catch (err) {
      console.error("Error loading company dashboard data:", err);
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
    router.push("/company/login");
  };

  const handleProfileProvinceChange = (val: string) => {
    setProfileProvId(val);
    const selected = profileProvinces.find((p) => p.value === val);
    const provName = selected ? selected.label : "";
    setEditProfileForm((prev) => ({
      ...prev,
      province: provName,
      city: "",
      district: "",
    }));
    // Reset regency and district
    setProfileRegId("");
    setProfileDistId("");
  };

  const handleProfileRegencyChange = (val: string) => {
    setProfileRegId(val);
    const selected = profileRegencies.find((r) => r.value === val);
    const cityName = selected ? selected.label : "";
    setEditProfileForm((prev) => ({
      ...prev,
      city: cityName,
      district: "",
    }));
    // Reset district
    setProfileDistId("");
  };

  const handleProfileDistrictChange = (val: string) => {
    setProfileDistId(val);
    const selected = profileDistricts.find((d) => d.value === val);
    const distName = selected ? selected.label : "";
    setEditProfileForm((prev) => ({
      ...prev,
      district: distName,
    }));
  };

  const handleLokerProvinceChange = (val: string) => {
    setLokerProvId(val);
    const selected = lokerProvinces.find((p) => p.value === val);
    const provName = selected ? selected.label : "";
    setCreateForm((prev) => ({
      ...prev,
      province: provName,
      city: "",
      district: "",
    }));
    setLokerRegId("");
    setLokerDistId("");
  };

  const handleLokerRegencyChange = (val: string) => {
    setLokerRegId(val);
    const selected = lokerRegencies.find((r) => r.value === val);
    const cityName = selected ? selected.label : "";
    setCreateForm((prev) => ({
      ...prev,
      city: cityName,
      district: "",
    }));
    setLokerDistId("");
  };

  const handleLokerDistrictChange = (val: string) => {
    setLokerDistId(val);
    const selected = lokerDistricts.find((d) => d.value === val);
    const distName = selected ? selected.label : "";
    setCreateForm((prev) => ({
      ...prev,
      district: distName,
    }));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSubmitting(true);
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch("/api/company/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(editProfileForm),
      });
      const data = await res.json();
      if (data.success) {
        showFeedback(true, "Informasi perusahaan berhasil diperbarui");
        loadDashboardData();
      } else {
        showFeedback(false, data.message);
      }
    } catch (err) {
      showFeedback(false, "Gagal memperbarui profil bisnis");
    } finally {
      setProfileSubmitting(false);
    }
  };

  const handleSubmitDocs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!npwpUrl && !legalitasUrl) return;
    setDocSubmitting(true);
    try {
      const token = sessionStorage.getItem("accessToken");
      if (npwpUrl) {
        await fetch("/api/company/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ documentType: "NPWP", fileUrl: npwpUrl }),
        });
      }
      if (legalitasUrl) {
        await fetch("/api/company/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ documentType: "Legalitas", fileUrl: legalitasUrl }),
        });
      }
      showFeedback(true, "Dokumen legalitas berhasil diajukan untuk verifikasi");
      loadDashboardData();
    } catch (err) {
      showFeedback(false, "Gagal mengajukan verifikasi berkas");
    } finally {
      setDocSubmitting(false);
    }
  };

  const handleCreateInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateSubmitting(true);
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch("/api/company/internships", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(createForm),
      });
      const data = await res.json();
      if (data.success) {
        showFeedback(true, "Lowongan baru berhasil ditambahkan!");
        setShowCreateModal(false);
        setCreateForm({
          title: "",
          categoryId: "",
          description: "",
          requirements: "",
          benefits: "",
          quota: 1,
          location: "",
          province: "",
          city: "",
          district: "",
          addressDetail: "",
          workType: "Hybrid",
          deadline: "",
        });
        setLokerProvId("");
        setLokerRegId("");
        setLokerDistId("");
        loadDashboardData();
      } else {
        showFeedback(false, data.message);
      }
    } catch (err: any) {
      showFeedback(false, err.message || "Gagal menerbitkan lowongan");
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleReviewApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setReviewSubmitting(true);
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch(`/api/company/applications/${selectedApp._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: reviewStatus, notes: reviewNotes }),
      });
      const data = await res.json();
      if (data.success) {
        showFeedback(true, "Status lamaran peserta berhasil diupdate");
        setSelectedApp(null);
        loadDashboardData();
      } else {
        showFeedback(false, data.message);
      }
    } catch (err) {
      showFeedback(false, "Gagal memperbarui status pelamar");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const showFeedback = (success: boolean, message: string) => {
    setFeedback({ success, message });
    setTimeout(() => setFeedback({ success: false, message: "" }), 4000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Approved": return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case "Rejected": return <AlertCircle className="w-5 h-5 text-red-600" />;
      default: return <Clock className="w-5 h-5 text-amber-600" />;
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
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans">
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-[6px] bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950">
              <Building2 className="w-4 h-4" />
            </span>
            <div>
              <span className="font-bold text-base tracking-tight block">Mitra Perusahaan</span>
              <span className="text-[10px] text-zinc-500 font-mono">Company Workspace</span>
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
              {profile?.companyName || user?.email}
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
        <aside className="space-y-1 col-span-1">
          <button
            onClick={() => setActiveTab("overview")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "overview" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <Building2 className="w-4 h-4" />
            Overview Kemitraan
          </button>
          
          <button
            onClick={() => setActiveTab("postings")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "postings" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Lowongan Terbit
          </button>

          <button
            onClick={() => setActiveTab("applicants")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "applicants" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <FileText className="w-4 h-4" />
            Pelamar Masuk
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full text-left px-4 py-2.5 rounded-[6px] text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === "profile" 
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-sm"
                : "hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <Settings className="w-4 h-4" />
            Profil Bisnis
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

          {/* TAB 1: Overview */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Verification banner */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="p-3 rounded-full bg-zinc-50 dark:bg-zinc-800 shrink-0">
                    {getStatusIcon(profile?.verificationStatus)}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm">Status Kemitraan: {profile?.verificationStatus || "Pending"}</h3>
                    <p className="text-xs text-zinc-500">
                      {profile?.verificationStatus === "Approved" 
                        ? "Akun Anda terverifikasi resmi oleh Kemnaker RI. Anda dapat menerbitkan lowongan magang baru."
                        : "Akun Anda saat ini belum aktif. Silakan submit NPWP & Dokumen Legalitas di bawah ini untuk memulai proses aktivasi."
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Legal Doc Form */}
              {profile?.verificationStatus !== "Approved" && (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs">
                  <h3 className="text-sm font-bold mb-4 uppercase tracking-wider text-zinc-455">Ajukan Verifikasi Berkas Perusahaan</h3>
                  <form onSubmit={handleSubmitDocs} className="space-y-4 max-w-md">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold">Nomor / URL Link NPWP Perusahaan</label>
                      <input
                        type="text"
                        required
                        placeholder="https://drive.google.com/file/... (NPWP)"
                        value={npwpUrl}
                        onChange={(e) => setNpwpUrl(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold">URL Link Akta Pendirian / Legalitas</label>
                      <input
                        type="text"
                        required
                        placeholder="https://drive.google.com/file/... (Legalitas)"
                        value={legalitasUrl}
                        onChange={(e) => setLegalitasUrl(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={docSubmitting}
                      className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold rounded-[6px] text-xs cursor-pointer disabled:opacity-50"
                    >
                      {docSubmitting ? "Mengunggah..." : "Ajukan Berkas"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Postings */}
          {activeTab === "postings" && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold tracking-tight">Daftar Lowongan Terbit</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-xs">Maksimal loker dibatasi per periode oleh administrator.</p>
                </div>
                {profile?.verificationStatus === "Approved" && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold rounded-[6px] text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Terbitkan Loker
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      <th className="py-3 px-2">Lowongan</th>
                      <th className="py-3 px-2">Kategori</th>
                      <th className="py-3 px-2 text-center">Kuota & Durasi</th>
                      <th className="py-3 px-2 text-center">Status Moderasi</th>
                      <th className="py-3 px-2 text-right">Deadline</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
                    {internships.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-zinc-400 font-mono">Belum ada lowongan dibuat</td>
                      </tr>
                    ) : (
                      internships.map((i) => (
                        <tr key={i._id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                          <td className="py-4 px-2 font-bold">{i.title}</td>
                          <td className="py-4 px-2">{i.categoryId?.name}</td>
                          <td className="py-4 px-2 text-center">{i.quota} Orang | {i.duration} Bulan</td>
                          <td className="py-4 px-2 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              i.isApproved 
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            }`}>
                              {i.isApproved ? "Approved" : "Pending Approval"}
                            </span>
                          </td>
                          <td className="py-4 px-2 text-right text-zinc-500 font-mono">{new Date(i.deadline).toLocaleDateString("id-ID")}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Applicants */}
          {activeTab === "applicants" && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs">
              <h2 className="text-lg font-bold tracking-tight mb-1">Manajemen Pelamar Masuk</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-6">Review berkas CV/KTP pelamar dan ubah status lamaran mereka.</p>

              <div className="space-y-4">
                {applicants.length === 0 ? (
                  <div className="py-8 text-center text-zinc-400 font-mono text-xs">Belum ada mahasiswa melamar</div>
                ) : (
                  applicants.map((a) => (
                    <div 
                      key={a._id} 
                      className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-card bg-zinc-50 dark:bg-zinc-900/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="font-bold text-sm text-zinc-900 dark:text-white">{a.participantId?.fullName}</div>
                        <div className="text-zinc-500">Posisi: <span className="font-semibold text-zinc-800 dark:text-zinc-250">{a.internshipId?.title}</span></div>
                        <div className="text-[10px] text-zinc-400 font-mono">
                          IPK: {a.participantId?.gpa} | {a.participantId?.university} ({a.participantId?.major})
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-0.5 rounded-[4px] text-[9px] font-bold uppercase ${
                          a.status === "Accepted" 
                            ? "bg-emerald-500/10 text-emerald-600" 
                            : a.status === "Rejected"
                            ? "bg-red-500/10 text-red-600"
                            : "bg-amber-500/10 text-amber-600"
                        }`}>
                          {a.status}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedApp(a);
                            setReviewStatus(a.status);
                            setReviewNotes(a.notes || "");
                          }}
                          className="px-3 py-1.5 border border-zinc-250 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold rounded-[6px]"
                        >
                          Review Berkas
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: Business Profile */}
          {activeTab === "profile" && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-xs">
              <h2 className="text-lg font-bold tracking-tight mb-1">Informasi & Profil Bisnis</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-6">Sesuaikan biodata perusahaan Anda yang akan tampil pada direktori publik mahasiswa.</p>

              <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-xl">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Nama Resmi Perusahaan</label>
                  <input
                    type="text"
                    required
                    value={editProfileForm.companyName}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, companyName: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Website (URL)</label>
                  <input
                    type="text"
                    value={editProfileForm.website}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, website: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Logo URL</label>
                  <input
                    type="text"
                    value={editProfileForm.logo}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, logo: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Deskripsi Bisnis</label>
                  <textarea
                    rows={4}
                    value={editProfileForm.description}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, description: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                  />
                </div>

                {/* Provinsi */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Provinsi Kantor Pusat</label>
                  <SearchableSelect
                    options={profileProvinces}
                    value={profileProvId}
                    onChange={handleProfileProvinceChange}
                    placeholder="Pilih Provinsi"
                  />
                </div>

                {/* Kota / Kabupaten */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Kota / Kabupaten</label>
                  <SearchableSelect
                    options={profileRegencies}
                    value={profileRegId}
                    onChange={handleProfileRegencyChange}
                    placeholder="Pilih Kota/Kabupaten"
                    disabled={!profileProvId}
                  />
                </div>

                {/* Kecamatan */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Kecamatan</label>
                  <SearchableSelect
                    options={profileDistricts}
                    value={profileDistId}
                    onChange={handleProfileDistrictChange}
                    placeholder="Pilih Kecamatan"
                    disabled={!profileRegId}
                  />
                </div>

                {/* Alamat Lengkap */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Alamat Lengkap Kantor Pusat</label>
                  <textarea
                    rows={2}
                    required
                    value={editProfileForm.address}
                    onChange={(e) => setEditProfileForm({ ...editProfileForm, address: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] text-xs focus:outline-none"
                    placeholder="Nama jalan, gedung, unit, RT/RW, dsb."
                  />
                </div>

                <button
                  type="submit"
                  disabled={profileSubmitting}
                  className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold rounded-[6px] text-xs cursor-pointer disabled:opacity-50"
                >
                  {profileSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </form>
            </div>
          )}

        </main>
      </div>

      {/* MODAL 1: Create Internship */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-lg max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Terbitkan Lowongan Magang Baru</h3>
              <button onClick={() => setShowCreateModal(false)} className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInternship} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold">Nama Jabatan / Posisi</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Backend Engineer Intern"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold">Kategori Bidang</label>
                  <select
                    required
                    value={createForm.categoryId}
                    onChange={(e) => setCreateForm({ ...createForm, categoryId: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                  >
                    <option value="">-- Pilih Bidang --</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold">Durasi Magang</label>
                  <input
                    type="text"
                    disabled
                    value={globalSettings ? `${globalSettings.defaultInternshipDuration} Bulan (Diatur Global)` : "Mengambil durasi..."}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 rounded-[6px] cursor-not-allowed opacity-80"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1 col-span-1">
                  <label className="font-semibold">Kuota (Orang)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={createForm.quota}
                    onChange={(e) => setCreateForm({ ...createForm, quota: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                  />
                </div>
                <div className="space-y-1 col-span-1">
                  <label className="font-semibold">Tipe Kerja</label>
                  <select
                    value={createForm.workType}
                    onChange={(e) => setCreateForm({ ...createForm, workType: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                  >
                    <option value="Onsite">Onsite</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="space-y-1 col-span-1">
                  <label className="font-semibold">Batas Lamaran</label>
                  <input
                    type="date"
                    required
                    value={createForm.deadline}
                    onChange={(e) => setCreateForm({ ...createForm, deadline: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                  />
                </div>
              </div>

              {/* Provinsi Penempatan */}
              <div className="space-y-1">
                <label className="font-semibold">Provinsi Penempatan</label>
                <SearchableSelect
                  options={lokerProvinces}
                  value={lokerProvId}
                  onChange={handleLokerProvinceChange}
                  placeholder="Pilih Provinsi"
                />
              </div>

              {/* Kota / Kabupaten Penempatan */}
              <div className="space-y-1">
                <label className="font-semibold">Kota / Kabupaten Penempatan</label>
                <SearchableSelect
                  options={lokerRegencies}
                  value={lokerRegId}
                  onChange={handleLokerRegencyChange}
                  placeholder="Pilih Kota/Kabupaten"
                  disabled={!lokerProvId}
                />
              </div>

              {/* Kecamatan Penempatan */}
              <div className="space-y-1">
                <label className="font-semibold">Kecamatan Penempatan</label>
                <SearchableSelect
                  options={lokerDistricts}
                  value={lokerDistId}
                  onChange={handleLokerDistrictChange}
                  placeholder="Pilih Kecamatan"
                  disabled={!lokerRegId}
                />
              </div>

              {/* Alamat Detail Penempatan */}
              <div className="space-y-1">
                <label className="font-semibold">Alamat Lengkap Penempatan (Kantor Cabang/Pusat)</label>
                <textarea
                  required
                  rows={2}
                  value={createForm.addressDetail}
                  onChange={(e) => setCreateForm({ ...createForm, addressDetail: e.target.value })}
                  placeholder="Nama jalan, gedung, nomor ruangan dsb."
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Deskripsi Tugas</label>
                <textarea
                  required
                  rows={3}
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Kualifikasi Pelamar (Pisahkan dengan baris baru)</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Mahasiswa IT semester 5&#10;Menguasai Git"
                  value={createForm.requirements}
                  onChange={(e) => setCreateForm({ ...createForm, requirements: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold">Benefit Magang (Opsional, pisahkan dengan baris baru)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Uang saku bulanan&#10;Mentorship"
                  value={createForm.benefits}
                  onChange={(e) => setCreateForm({ ...createForm, benefits: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={createSubmitting}
                className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold rounded-[6px] cursor-pointer disabled:opacity-50 mt-2"
              >
                {createSubmitting ? "Menerbitkan..." : "Terbitkan Lowongan Magang"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Review Application */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal p-6 shadow-lg space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Evaluasi Berkas Pelamar</h3>
              <button onClick={() => setSelectedApp(null)} className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 p-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-[6px] border border-zinc-200 dark:border-zinc-800">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-zinc-400 block">Nama Lengkap</span>
                  <span className="font-bold text-sm">{selectedApp.participantId?.fullName}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block">Universitas / Jurusan</span>
                  <span className="font-bold">{selectedApp.participantId?.university} / {selectedApp.participantId?.major}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block">IPK Akademik</span>
                  <span className="font-mono font-bold">{selectedApp.participantId?.gpa || "0.00"}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block">Kontak / Kota</span>
                  <span>{selectedApp.participantId?.phone || "-"} / {selectedApp.participantId?.city || "-"}</span>
                </div>
              </div>
              <div className="pt-2 flex flex-wrap gap-4 border-t border-zinc-200 dark:border-zinc-800">
                {selectedApp.participantId?.cvUrl ? (
                  <a href={selectedApp.participantId?.cvUrl} target="_blank" className="font-bold text-zinc-900 dark:text-white underline">Lihat CV Pelamar ↗</a>
                ) : (
                  <span className="text-zinc-400">CV Belum diunggah</span>
                )}
                {selectedApp.participantId?.ktpUrl ? (
                  <a href={selectedApp.participantId?.ktpUrl} target="_blank" className="font-bold text-zinc-900 dark:text-white underline">Lihat KTP Pelamar ↗</a>
                ) : (
                  <span className="text-zinc-400">KTP Belum diunggah</span>
                )}
              </div>
            </div>

            <form onSubmit={handleReviewApplication} className="space-y-4">
              <div className="space-y-1.5">
                <label className="font-semibold">Ubah Status Lamaran</label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                >
                  <option value="Submitted">Submitted (Tertunda)</option>
                  <option value="Reviewed">Reviewed (Sedang Ditinjau)</option>
                  <option value="Shortlisted">Shortlisted (Lolos Seleksi Berkas)</option>
                  <option value="Interview">Interview (Wawancara)</option>
                  <option value="Accepted">Accepted (Diterima Magang)</option>
                  <option value="Rejected">Rejected (Ditolak)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold">Catatan Instruksi / Feedback (Tampil di Dashboard Mahasiswa)</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Wawancara dijadwalkan pada 20 Juni pukul 10:00 WIB via Zoom."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[6px] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={reviewSubmitting}
                className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold rounded-[6px] cursor-pointer"
              >
                {reviewSubmitting ? "Menyimpan..." : "Simpan Keputusan Evaluasi"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
