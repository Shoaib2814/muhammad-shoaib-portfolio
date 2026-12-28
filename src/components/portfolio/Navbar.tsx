"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShieldCheck, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

export function Navbar({ monogram = "MS." }: { monogram?: string }) {
  const [activeId, setActiveId] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const scrollPos = window.scrollY + 140;
      let current = "home";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPos) {
          current = item.id;
        }
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const baseMonogram = monogram.replace(/\.$/, "");

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
      <div
        className={`mx-auto max-w-7xl rounded-2xl sm:rounded-full px-4 sm:px-6 transition-all duration-300 glass-nav ${
          scrolled ? "py-2.5 shadow-2xl" : "py-3"
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <a
            href="#home"
            className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#FFFFFF] flex items-center gap-0.5 shrink-0"
            aria-label="Back to top"
          >
            <span>{baseMonogram}</span>
            <span className="text-[#8B5CF6]">.</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 rounded-full bg-[#FFFFFF]/5 p-1 border border-[#E6D9FF]/12"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors ${
                    isActive
                      ? "text-[#FFFFFF]"
                      : "text-[#E6D9FF]/80 hover:text-[#FFFFFF]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#8B5CF6]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle variant="nav" />

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#E6D9FF]/28 bg-[#FFFFFF]/10 px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#8B5CF6] hover:border-[#8B5CF6]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#E6D9FF]" />
              <span>Admin Login</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-[#E6D9FF]/25 bg-[#FFFFFF]/10 text-[#FFFFFF] transition hover:bg-[#8B5CF6]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden overflow-hidden"
            >
              <nav className="mt-3 pt-3 border-t border-[#E6D9FF]/15 grid grid-cols-2 gap-1.5 pb-1">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      activeId === item.id
                        ? "bg-[#8B5CF6] text-[#FFFFFF]"
                        : "text-[#E6D9FF] hover:bg-[#FFFFFF]/10"
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="col-span-2 mt-1 flex items-center justify-center gap-2 rounded-xl bg-[#5B21B6] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] border border-[#E6D9FF]/25"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Dashboard Login
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
