"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { 
  User, Briefcase, FileText, CheckCircle, AlertCircle, Save, Plus, Trash, 
  ArrowLeft, LayoutDashboard, LogOut, ArrowRight, Loader2, Sparkles, GraduationCap
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"personal" | "education" | "skills" | "documents">("personal");
  const [feedback, setFeedback] = useState({ success: false, message: "" });

  // Profile data states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  
  const [university, setUniversity] = useState("");
  const [major, setMajor] = useState("");
  const [semester, setSemester] = useState(1);
  const [gpa, setGpa] = useState(0);

  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");

  const [experiences, setExperiences] = useState<any[]>([]);
  const [expTitle, setExpTitle] = useState("");
  const [expCompany, setExpCompany] = useState("");
  const [expStartDate, setExpStartDate] = useState("");
  const [expEndDate, setExpEndDate] = useState("");
  const [expDescription, setExpDescription] = useState("");

  const [cvUrl, setCvUrl] = useState("");
  const [ktpUrl, setKtpUrl] = useState("");
  const [ktmUrl, setKtmUrl] = useState("");
  const [sertifikatUrl, setSertifikatUrl] = useState("");

  const [completionPercentage, setCompletionPercentage] = useState(0);

  useEffect(() => {
    async function loadProfile() {
      try {
        let token: string | null = sessionStorage.getItem("accessToken");
        if (!token) {
          const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
          const refreshData = await refreshRes.json();
          if (refreshData.success && refreshData.data.accessToken) {
            const newAccToken = refreshData.data.accessToken as string;
            token = newAccToken;
            sessionStorage.setItem("accessToken", newAccToken);
          } else {
            router.push("/login");
            return;
          }
        }

        const meRes = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const meData = await meRes.json();
        if (meData.success && meData.data.user.role === "Participant") {
          const profile = meData.data.profile;
          if (profile) {
            setFullName(profile.fullName || "");
            setPhone(profile.phone || "");
            setAddress(profile.address || "");
            setCity(profile.city || "");
            setProvince(profile.province || "");
            setUniversity(profile.university || "");
            setMajor(profile.major || "");
            setSemester(profile.semester || 1);
            setGpa(profile.gpa || 0);
            setSkills(profile.skills || []);
            setExperiences(profile.experiences || []);
            setCvUrl(profile.cvUrl || "");
            setKtpUrl(profile.ktpUrl || "");
            setKtmUrl(profile.ktmUrl || "");
            setSertifikatUrl(profile.sertifikatUrl || "");
            setCompletionPercentage(profile.completionPercentage || 0);
          }
        } else {
          router.push("/dashboard");
        }
      } catch (err) {
        console.error("Profile load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [router]);

  const addSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (indexToRemove: number) => {
    setSkills(skills.filter((_, i) => i !== indexToRemove));
  };

  const addExperience = (e: React.FormEvent) => {
    e.preventDefault();
    if (expTitle.trim() && expCompany.trim() && expStartDate) {
      const newExp = {
        title: expTitle.trim(),
        company: expCompany.trim(),
        startDate: new Date(expStartDate),
        endDate: expEndDate ? new Date(expEndDate) : null,
        description: expDescription.trim(),
      };
      setExperiences([...experiences, newExp]);
      // Reset input fields
      setExpTitle("");
      setExpCompany("");
      setExpStartDate("");
      setExpEndDate("");
      setExpDescription("");
    }
  };

  const removeExperience = (indexToRemove: number) => {
    setExperiences(experiences.filter((_, i) => i !== indexToRemove));
  };

  const handleSave = async () => {
    setSubmitting(true);
    setFeedback({ success: false, message: "" });
    try {
      const token = sessionStorage.getItem("accessToken");
      const res = await fetch("/api/participant/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          phone,
          address,
          city,
          province,
          university,
          major,
          semester,
          gpa,
          skills,
          experiences,
          cvUrl,
          ktpUrl,
          ktmUrl,
          sertifikatUrl,
        }),
      });

      const result = await res.json();
      if (result.success) {
        setFeedback({ success: true, message: "Profil berhasil diperbarui!" });
        setCompletionPercentage(result.data.completionPercentage);
      } else {
        throw new Error(result.message || "Gagal memperbarui profil");
      }
    } catch (err: any) {
      setFeedback({ success: false, message: err.message || "Terjadi kesalahan" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary text-sm">Memuat profil editor...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-surface flex flex-col md:flex-row">
        
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-white border-r border-border-custom px-4 py-8 shrink-0">
          <div className="space-y-6">
            <div className="px-3">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Navigasi Utama</p>
            </div>
            <nav className="space-y-1">
              <Link
                href="/dashboard"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface transition-all"
              >
                <LayoutDashboard className="w-5 h-5" />
                Dashboard Overview
              </Link>
              <Link
                href="/dashboard/profile"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold bg-primary/10 text-primary transition-all"
              >
                <User className="w-5 h-5" />
                Profil Saya
              </Link>
              <Link
                href="/internships"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface transition-all"
              >
                <Briefcase className="w-5 h-5" />
                Cari Lowongan
              </Link>
            </nav>
          </div>
        </aside>

        {/* Profile Content */}
        <main className="flex-1 p-6 sm:p-10 max-w-4xl">
          
          {/* Header */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-custom pb-6">
            <div>
              <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-hover mb-2 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali ke Dashboard
              </Link>
              <h1 className="font-sans font-bold text-2xl sm:text-3xl text-text-primary tracking-tight">
                Profil Peserta Magang
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-primary px-3 py-1.5 rounded-lg bg-primary/10">
                {completionPercentage}% Lengkap
              </span>
              <button
                onClick={handleSave}
                disabled={submitting}
                className="bg-primary hover:bg-primary-hover text-white rounded-button px-5 py-2.5 text-sm font-semibold shadow-xs flex items-center gap-1.5 transition-all duration-200 cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Simpan Perubahan
              </button>
            </div>
          </div>

          {/* Feedback messages */}
          {feedback.message && (
            <div className={`p-4 rounded-xl text-sm mb-6 border ${
              feedback.success 
                ? "bg-success/10 border-success/20 text-success" 
                : "bg-danger/10 border-danger/20 text-danger"
            }`}>
              {feedback.message}
            </div>
          )}

          {/* Tabs header */}
          <div className="flex border-b border-border-custom mb-8 overflow-x-auto gap-6">
            {[
              { id: "personal", label: "Data Diri", icon: User },
              { id: "education", label: "Pendidikan", icon: GraduationCap },
              { id: "skills", label: "Keahlian & Pengalaman", icon: Sparkles },
              { id: "documents", label: "Berkas Dokumen", icon: FileText },
            ].map((tab) => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 py-3 border-b-2 font-semibold text-sm transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <TabIcon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab content area */}
          <div className="bg-white rounded-card border border-border-custom shadow-xs p-6 sm:p-8">
            
            {/* Tab: Personal */}
            {activeTab === "personal" && (
              <div className="space-y-6">
                <h3 className="text-base font-bold text-text-primary mb-4 border-b border-border-custom pb-2">Informasi Data Diri</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-primary">Nama Lengkap</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-primary">Nomor Telepon/WA</label>
                    <input
                      type="text"
                      placeholder="e.g. 081234567890"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <label className="text-sm font-semibold text-text-primary">Alamat Lengkap</label>
                    <input
                      type="text"
                      placeholder="Nama jalan, nomor rumah, RT/RW, kec, kel"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-primary">Kabupaten / Kota</label>
                    <input
                      type="text"
                      placeholder="e.g. Jakarta Selatan"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-primary">Provinsi</label>
                    <input
                      type="text"
                      placeholder="e.g. DKI Jakarta"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Education */}
            {activeTab === "education" && (
              <div className="space-y-6">
                <h3 className="text-base font-bold text-text-primary mb-4 border-b border-border-custom pb-2">Riwayat Pendidikan</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-primary">Nama Universitas/Institusi</label>
                    <input
                      type="text"
                      placeholder="e.g. Universitas Indonesia"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-primary">Jurusan / Program Studi</label>
                    <input
                      type="text"
                      placeholder="e.g. Teknik Informatika"
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-primary">Semester Saat Ini</label>
                    <input
                      type="number"
                      min={1}
                      max={14}
                      value={semester}
                      onChange={(e) => setSemester(Number(e.target.value) || 1)}
                      className="w-full px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-primary">IPK / GPA (skala 4.0)</label>
                    <input
                      type="number"
                      step={0.01}
                      min={0}
                      max={4.0}
                      value={gpa}
                      onChange={(e) => setGpa(Number(e.target.value) || 0)}
                      className="w-full px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Skills & Experiences */}
            {activeTab === "skills" && (
              <div className="space-y-8">
                
                {/* Skills Tag Editor */}
                <div>
                  <h3 className="text-base font-bold text-text-primary mb-3 border-b border-border-custom pb-2">Keahlian (Skills)</h3>
                  <form onSubmit={addSkill} className="flex gap-3 mb-4">
                    <input
                      type="text"
                      placeholder="Tambahkan skill... (e.g. React, Figma, SEO)"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      className="flex-1 px-4 py-2.5 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                    <button
                      type="submit"
                      className="bg-surface hover:bg-border-custom border border-border-custom text-text-primary rounded-lg px-4 py-2 text-sm font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Tambah
                    </button>
                  </form>
                  
                  <div className="flex flex-wrap gap-2">
                    {skills.length === 0 ? (
                      <p className="text-xs text-text-secondary italic">Belum ada keahlian ditambahkan</p>
                    ) : (
                      skills.map((skill, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeSkill(index)}
                            className="hover:text-danger hover:scale-110 transition-transform font-bold outline-none cursor-pointer"
                          >
                            &times;
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Experience List & Inline Form */}
                <div className="border-t border-border-custom pt-6">
                  <h3 className="text-base font-bold text-text-primary mb-4 border-b border-border-custom pb-2">Riwayat Pengalaman</h3>

                  {/* Existing experiences */}
                  <div className="space-y-4 mb-6">
                    {experiences.length === 0 ? (
                      <p className="text-xs text-text-secondary italic">Belum ada pengalaman terdaftar</p>
                    ) : (
                      experiences.map((exp, index) => (
                        <div
                          key={index}
                          className="p-4 rounded-xl border border-border-custom bg-surface flex items-start justify-between gap-4"
                        >
                          <div>
                            <h4 className="font-semibold text-text-primary text-sm">{exp.title}</h4>
                            <p className="text-text-secondary text-xs">{exp.company}</p>
                            <p className="text-text-secondary text-[11px] mt-0.5">
                              {new Date(exp.startDate).toLocaleDateString("id-ID", { year: "numeric", month: "long" })} -{" "}
                              {exp.endDate 
                                ? new Date(exp.endDate).toLocaleDateString("id-ID", { year: "numeric", month: "long" })
                                : "Sekarang"}
                            </p>
                            {exp.description && (
                              <p className="text-text-secondary text-[11px] mt-2 leading-relaxed bg-white p-2.5 rounded-lg border border-border-custom/50">
                                {exp.description}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeExperience(index)}
                            className="p-1 rounded-lg text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Experience Form */}
                  <div className="bg-surface/50 p-5 rounded-xl border border-border-custom/80 space-y-4">
                    <p className="text-xs font-bold text-text-primary uppercase tracking-wider">Tambah Pengalaman Baru</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-text-primary">Posisi / Jabatan</label>
                        <input
                          type="text"
                          placeholder="e.g. Intern UI Designer"
                          value={expTitle}
                          onChange={(e) => setExpTitle(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-border-custom rounded-lg text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-text-primary">Nama Instansi / Perusahaan</label>
                        <input
                          type="text"
                          placeholder="PT Maju Karya"
                          value={expCompany}
                          onChange={(e) => setExpCompany(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-border-custom rounded-lg text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-text-primary">Tanggal Mulai</label>
                        <input
                          type="date"
                          value={expStartDate}
                          onChange={(e) => setExpStartDate(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-border-custom rounded-lg text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-text-primary">Tanggal Selesai (kosongkan jika masih aktif)</label>
                        <input
                          type="date"
                          value={expEndDate}
                          onChange={(e) => setExpEndDate(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-border-custom rounded-lg text-xs"
                        />
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-xs font-semibold text-text-primary">Deskripsi Pekerjaan / Keterangan</label>
                        <textarea
                          placeholder="Tuliskan detail pekerjaan..."
                          value={expDescription}
                          onChange={(e) => setExpDescription(e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 bg-white border border-border-custom rounded-lg text-xs resize-none"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={addExperience}
                      className="bg-primary hover:bg-primary-hover text-white rounded-lg px-4 py-2 text-xs font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambahkan Pengalaman
                    </button>
                  </div>

                </div>

              </div>
            )}

            {/* Tab: Documents */}
            {activeTab === "documents" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-text-primary mb-1 border-b border-border-custom pb-2">Upload Berkas Dokumen</h3>
                  <p className="text-xs text-text-secondary mb-4">
                    Format file yang diperbolehkan: PDF, JPG, PNG (maksimal 10 MB).
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* CV Input */}
                  <div className="space-y-2 p-5 rounded-xl border border-border-custom bg-surface/30">
                    <label className="text-sm font-semibold text-text-primary flex items-center gap-1">
                      Berkas Curriculum Vitae (CV) <span className="text-danger">*</span>
                    </label>
                    <p className="text-xs text-text-secondary mb-2">CV wajib dilampirkan sebelum melamar</p>
                    <input
                      type="text"
                      placeholder="Masukkan URL tautan berkas CV Anda"
                      value={cvUrl}
                      onChange={(e) => setCvUrl(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                    />
                    {cvUrl && cvUrl !== "-" && (
                      <div className="text-xs text-success flex items-center gap-1 mt-1 font-medium">
                        <CheckCircle className="w-3.5 h-3.5" /> CV terlampir
                      </div>
                    )}
                  </div>

                  {/* KTP Input */}
                  <div className="space-y-2 p-5 rounded-xl border border-border-custom bg-surface/30">
                    <label className="text-sm font-semibold text-text-primary flex items-center gap-1">
                      Kartu Tanda Penduduk (KTP) <span className="text-danger">*</span>
                    </label>
                    <p className="text-xs text-text-secondary mb-2">KTP wajib dilampirkan sebelum melamar</p>
                    <input
                      type="text"
                      placeholder="Masukkan URL tautan berkas KTP Anda"
                      value={ktpUrl}
                      onChange={(e) => setKtpUrl(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                    />
                    {ktpUrl && ktpUrl !== "-" && (
                      <div className="text-xs text-success flex items-center gap-1 mt-1 font-medium">
                        <CheckCircle className="w-3.5 h-3.5" /> KTP terlampir
                      </div>
                    )}
                  </div>

                  {/* KTM Input (Optional) */}
                  <div className="space-y-2 p-5 rounded-xl border border-border-custom bg-surface/30">
                    <label className="text-sm font-semibold text-text-primary">
                      Kartu Tanda Mahasiswa (KTM) <span className="text-text-secondary text-xs">(Opsional)</span>
                    </label>
                    <p className="text-xs text-text-secondary mb-2">Dokumen identitas mahasiswa dari kampus</p>
                    <input
                      type="text"
                      placeholder="Masukkan URL tautan berkas KTM Anda"
                      value={ktmUrl}
                      onChange={(e) => setKtmUrl(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                    />
                  </div>

                  {/* Sertifikat Input (Optional) */}
                  <div className="space-y-2 p-5 rounded-xl border border-border-custom bg-surface/30">
                    <label className="text-sm font-semibold text-text-primary">
                      Sertifikat Kompetensi / Lainnya <span className="text-text-secondary text-xs">(Opsional)</span>
                    </label>
                    <p className="text-xs text-text-secondary mb-2">Sertifikat pendukung keahlian</p>
                    <input
                      type="text"
                      placeholder="Masukkan URL tautan sertifikat kompetensi Anda"
                      value={sertifikatUrl}
                      onChange={(e) => setSertifikatUrl(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-border-custom rounded-input focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                    />
                  </div>

                </div>
              </div>
            )}

          </div>

          {/* Bottom Save Action */}
          <div className="mt-8 flex justify-end">
            <button
              onClick={handleSave}
              disabled={submitting}
              className="bg-primary hover:bg-primary-hover text-white rounded-button px-8 py-3 text-sm font-semibold shadow-xs flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  Simpan Seluruh Data Profil
                  <Save className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </main>

      </div>

      <Footer />
    </>
  );
}
