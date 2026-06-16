"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, ArrowRight, User, LogOut, LayoutDashboard, Briefcase, Bell, Check } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import Logo from "./Logo";

export default function Navbar() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        let token: string | null = sessionStorage.getItem("accessToken");
        if (!token) {
          const refreshRes = await fetch("/api/auth/refresh", { method: "POST" });
          const refreshData = await refreshRes.json();
          if (refreshData.success && refreshData.data.accessToken) {
            token = refreshData.data.accessToken;
            sessionStorage.setItem("accessToken", refreshData.data.accessToken);
          }
        }

        if (token) {
          const userRes = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });
          const userData = await userRes.json();
          if (userData.success) {
            setUser(userData.data.user);

            // Fetch notifications
            const notifRes = await fetch("/api/notifications", {
              headers: { Authorization: `Bearer ${token}` },
            });
            const notifData = await notifRes.json();
            if (notifData.success) {
              setNotifications(notifData.data);
              setUnreadCount(notifData.data.filter((n: any) => !n.isRead).length);
            }
          } else {
            // Token expired or invalid
            sessionStorage.removeItem("accessToken");
          }
        }
      } catch (err) {
        console.error("Auth check error in Navbar:", err);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      sessionStorage.removeItem("accessToken");
      setUser(null);
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const token = sessionStorage.getItem("accessToken");
      await fetch("/api/notifications", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      // Update local state
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark notifications read:", err);
    }
  };

  const { theme, toggleTheme } = useTheme();

  const getDashboardLink = () => {
    if (!user) return "/dashboard";
    if (user.role === "Super Admin") return "/admin";
    if (user.role === "Company") return "/company";
    return "/dashboard";
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo */}
          <div className="shrink-0 flex items-center">
            <Logo />
          </div>
 
          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/internships" className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
              Cari Magang
            </Link>
            <Link href="/companies" className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
              Mitra Perusahaan
            </Link>
            <Link href="/alur-magang" className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
              Alur Magang
            </Link>
            <Link href="/regulasi" className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
              Regulasi & Hukum
            </Link>
            <Link href="/announcements" className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
              Pengumuman
            </Link>
          </nav>
 
          {/* Desktop Authentication buttons */}
          <div className="hidden md:flex items-center gap-4">
            
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-all cursor-pointer text-xs"
              title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>

            {loading ? (
              <div className="h-9 w-24 bg-zinc-100 dark:bg-zinc-800 animate-pulse rounded-lg" />
            ) : user ? (
              <div className="flex items-center gap-4 relative">
                
                {/* Notification Bell */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                    className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-105 dark:hover:bg-zinc-800 rounded-full transition-all cursor-pointer relative"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-650 text-white text-[8px] font-bold flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>
 
                  {/* Dropdown list */}
                  {showNotifDropdown && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-modal shadow-lg z-50 overflow-hidden">
                      <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-850">
                        <span className="text-xs font-bold">Notifikasi</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllRead}
                            className="text-[10px] text-zinc-900 dark:text-white hover:underline font-semibold cursor-pointer"
                          >
                            Tandai semua dibaca
                          </button>
                        )}
                      </div>
                      <div className="max-h-60 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-zinc-400 text-xs font-mono">
                            Tidak ada notifikasi baru
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif._id}
                              className={`p-3 border-b border-zinc-100 dark:border-zinc-800 last:border-0 text-left transition-colors ${
                                !notif.isRead ? "bg-zinc-50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800/60" : "hover:bg-zinc-50/50"
                              }`}
                            >
                              <p className="text-xs font-bold">{notif.title}</p>
                              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">{notif.content}</p>
                              <p className="text-[8px] text-zinc-400 mt-2">
                                {new Date(notif.createdAt).toLocaleDateString("id-ID", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  day: "numeric",
                                  month: "short",
                                })}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
 
                <Link
                  href={getDashboardLink()}
                  className="text-xs font-bold text-zinc-900 dark:text-white hover:opacity-85 transition-opacity flex items-center gap-1.5"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-xs font-bold text-red-650 hover:text-red-500 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-xs font-bold text-zinc-900 dark:text-white hover:opacity-80 transition-all"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-[6px] px-4 py-2 text-xs font-semibold shadow-xs flex items-center gap-1 transition-all duration-200"
                >
                  Daftar Akun
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-text-secondary hover:text-text-primary p-2 focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-border-custom px-4 pt-2 pb-6 space-y-3">
          <Link
            href="/internships"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
          >
            Cari Magang
          </Link>
          <Link
            href="/companies"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
          >
            Mitra Perusahaan
          </Link>
          <Link
            href="/alur-magang"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
          >
            Alur Magang
          </Link>
          <Link
            href="/regulasi"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
          >
            Regulasi & Hukum
          </Link>
          <Link
            href="/announcements"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
          >
            Pengumuman
          </Link>

          <div className="pt-4 border-t border-border-custom flex flex-col gap-3">
            {loading ? (
              <div className="h-10 w-full bg-surface animate-pulse rounded-lg" />
            ) : user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 bg-surface hover:bg-border-custom text-text-primary rounded-button py-2 text-xs font-semibold transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="flex items-center justify-center gap-2 border border-danger/20 hover:bg-danger/5 text-danger rounded-button py-2 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-center py-2 text-xs font-semibold text-text-primary hover:bg-surface rounded-button transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="bg-zinc-900 hover:bg-zinc-800 text-white text-center rounded-button py-2 text-xs font-semibold shadow-xs flex items-center justify-center gap-1 transition-all duration-200"
                >
                  Daftar Akun
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
