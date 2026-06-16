import React from "react";
import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-border-custom pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          
          {/* Logo and Tagline */}
          <div className="space-y-4">
            <Logo />
            <p className="text-text-secondary text-sm leading-relaxed">
              Platform nasional modern penghubung pencari magang dengan perusahaan mitra terkemuka di seluruh Indonesia.
            </p>
          </div>

          {/* Quick Links: Program Magang */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary tracking-wider uppercase mb-4">
              Program Magang
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/internships" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Cari Lowongan Magang
                </Link>
              </li>
              <li>
                <Link href="/alur-magang" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Cara Mendaftar Magang
                </Link>
              </li>
              <li>
                <Link href="/companies" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Mitra Perusahaan
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links: Hubungan */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary tracking-wider uppercase mb-4">
              Hubungan & Bantuan
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/regulasi" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Regulasi & Dasar Hukum
                </Link>
              </li>
              <li>
                <Link href="/help" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Pusat Bantuan
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Syarat & Ketentuan
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links: Administrator */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary tracking-wider uppercase mb-4">
              Pengelola
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/login?role=admin" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Login Super Admin
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Tentang Kami
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Divider and Copyright */}
        <div className="pt-8 border-t border-border-custom flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-secondary">
            &copy; {new Date().getFullYear()} MagangHub Indonesia. Hak Cipta Dilindungi Undang-Undang.
          </p>
          <div className="flex gap-6">
            <span className="text-xs text-text-secondary hover:text-text-primary transition-colors cursor-pointer">
              Kebijakan Privasi
            </span>
            <span className="text-xs text-text-secondary hover:text-text-primary transition-colors cursor-pointer">
              Cookies Settings
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
}
