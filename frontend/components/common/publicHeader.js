"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, LogIn, Menu, X } from "lucide-react";
import { commonStyles } from "./commonStyles";
import AboutErutaliaDialog from "./aboutErutaliaDialog";

export default function PublicHeader() {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className={`${commonStyles.pageContainer} flex h-16 items-center justify-between`}>
          <div className="flex items-center gap-6">
            <Link href="/" className="text-lg font-extrabold tracking-tight text-blue-900">
              Kunsill AI
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <a
                href="https://www.gov.mt"
                target="_blank"
                rel="noopener noreferrer"
                className={`${commonStyles.navLink} inline-flex items-center gap-1`}
              >
                gov.mt
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setAboutOpen(true)}
                className={commonStyles.navLink}
              >
                About Us
              </button>
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/login" className={commonStyles.primaryBtn}>
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 space-y-3 md:hidden">
            <a
              href="https://www.gov.mt"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700"
            >
              gov.mt <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setAboutOpen(true);
              }}
              className="block text-sm font-medium text-slate-700"
            >
              About Us
            </button>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className={`${commonStyles.primaryBtn} w-full`}
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          </div>
        )}
      </header>

      <AboutErutaliaDialog isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
    </>
  );
}
