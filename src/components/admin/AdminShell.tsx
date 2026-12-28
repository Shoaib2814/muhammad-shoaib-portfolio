"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Bell,
  Briefcase,
  Compass,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  Sparkles,
  UserCog,
  X,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface AdminUserInfo {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}

const SIDEBAR_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "Projects", icon: FolderGit2 },
  { href: "/admin/skills", label: "Skills", icon: Sparkles },
  { href: "/admin/experience", label: "Experience", icon: Briefcase },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/certifications", label: "Certifications", icon: Award },
  { href: "/admin/journey", label: "Journey & Milestones", icon: Compass },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/messages", label: "Messages", icon: Mail, showUnread: true },
  { href: "/admin/profile", label: "Profile Settings", icon: UserCog },
  { href: "/admin/social", label: "Social Links", icon: Link2 },
  { href: "/admin/resume", label: "Resume Manager", icon: FileText },
];

export function AdminShell({
  user,
  unreadMessages,
  children,
}: {
  user: AdminUserInfo;
  unreadMessages: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { notify } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      notify({
        title: "Signed out",
        description: "Your admin session has been securely revoked.",
        kind: "info",
      });
      router.push("/admin/login");
      router.refresh();
    } catch {
      notify({
        title: "Logout error",
        description: "Please refresh and try again.",
        kind: "error",
      });
      setLoggingOut(false);
    }
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#24113F] text-[#FFFFFF]">
      {/* Brand header */}
      <div className="px-6 pt-6 pb-5 flex items-center justify-between border-b border-[#E6D9FF]/12">
        <Link href="/admin" className="space-y-1">
          <div className="font-display text-2xl font-extrabold tracking-tight leading-none">
            MS<span className="text-[#8B5CF6]">.</span>
          </div>
          <p className="text-[11px] font-semibold text-[#E6D9FF]/80">Admin Panel</p>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#5B21B6] px-2.5 py-0.5 text-[10px] font-semibold text-[#E6D9FF]">
            <ShieldCheck className="h-3 w-3" />
            Secure Access
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden rounded-xl p-1.5 text-[#E6D9FF] hover:bg-[#FFFFFF]/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links (All 12 pages + Logout below = 13 items!) */}
      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 space-y-1"
      >
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`group flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[#F3EEFF] text-[#24113F] font-semibold shadow-sm"
                  : "text-[#E6D9FF]/82 hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF]"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[#5B21B6]" : "text-[#8B5CF6] group-hover:text-[#E6D9FF]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.showUnread && unreadMessages > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active
                      ? "bg-[#5B21B6] text-[#FFFFFF]"
                      : "bg-[#8B5CF6] text-[#FFFFFF]"
                  }`}
                >
                  {unreadMessages}
                </span>
              )}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E6D9FF]/82 hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF] transition cursor-pointer disabled:opacity-50"
        >
          <LogOut className="h-4 w-4 shrink-0 text-[#8B5CF6]" />
          <span>{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </nav>

      {/* Protected Area Footer Badge */}
      <div className="p-4 border-t border-[#E6D9FF]/12">
        <div className="rounded-2xl bg-gradient-to-br from-[#5B21B6]/55 to-[#24113F] border border-[#8B5CF6]/35 p-4 text-center space-y-1.5">
          <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6]/30 text-[#E6D9FF]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <p className="text-xs font-bold text-[#FFFFFF]">Protected Admin Area</p>
          <p className="text-[11px] text-[#E6D9FF]/70 leading-snug">
            Only authorized owner access allowed.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#171126] flex transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 xl:w-72 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-[90] lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-[#24113F]/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.24 }}
              className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl"
            >
              {SidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#F3EEFF]/35 dark:bg-[#171126]">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 border-b border-[#E6D9FF] dark:border-[#E6D9FF]/15 bg-[#FFFFFF]/92 dark:bg-[#24113F]/92 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5 transition-colors duration-200">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6D9FF] bg-[#F3EEFF] text-[#24113F] dark:border-[#8B5CF6]/35 dark:bg-[#171126] dark:text-[#E6D9FF]"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 shrink-0 rounded-full overflow-hidden border-2 border-[#E6D9FF] dark:border-[#8B5CF6]/45 bg-[#F3EEFF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={user.avatarUrl || "/images/profile/shoaib-avatar.jpg"}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] font-medium text-[#171126]/55 dark:text-[#E6D9FF]/65">
                    Welcome back,
                  </p>
                  <p className="text-sm font-bold text-[#171126] dark:text-[#FFFFFF] truncate">
                    {user.name}
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#F3EEFF] border border-[#E6D9FF] dark:bg-[#8B5CF6]/20 dark:border-[#8B5CF6]/35 px-2.5 py-0.5 text-[10px] font-bold text-[#5B21B6] dark:text-[#E6D9FF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
                  Online
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <ThemeToggle variant="surface" />

              <Link
                href="/admin/messages"
                aria-label="Messages notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6D9FF] bg-[#FFFFFF] text-[#5B21B6] hover:bg-[#F3EEFF] dark:border-[#8B5CF6]/35 dark:bg-[#171126] dark:text-[#E6D9FF] dark:hover:bg-[#5B21B6]/40 transition"
              >
                <Bell className="h-4 w-4" />
                {unreadMessages > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#5B21B6] dark:bg-[#8B5CF6] px-1 text-[10px] font-bold text-[#FFFFFF]">
                    {unreadMessages}
                  </span>
                )}
              </Link>

              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#24113F] dark:bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#5B21B6] transition"
              >
                <span className="hidden sm:inline">View Live Site</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        <main className="admin-main flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
