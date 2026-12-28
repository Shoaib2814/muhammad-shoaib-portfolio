"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  FolderGit2,
  Image as ImageIcon,
  Mail,
  Plus,
  Sparkles,
  Star,
} from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { useTheme } from "@/components/ui/theme-provider";
import type { AdminDashboardData } from "@/lib/portfolio-data";

export function AdminOverviewClient({ data }: { data: AdminDashboardData }) {
  const router = useRouter();
  const { notify } = useToast();
  const { theme, mounted } = useTheme();
  const isDark = mounted && theme === "dark";
  const tickColor = isDark ? "#E6D9FF" : "#171126";
  const gridColor = isDark ? "rgba(230,217,255,0.14)" : "#E6D9FF";
  const tooltipStyle = isDark
    ? {
        borderRadius: 16,
        border: "1px solid rgba(139,92,246,0.45)",
        backgroundColor: "#171126",
        color: "#FFFFFF",
        fontSize: 12,
      }
    : {
        borderRadius: 16,
        border: "1px solid #E6D9FF",
        backgroundColor: "#FFFFFF",
        color: "#171126",
        fontSize: 12,
      };
  const [busyId, setBusyId] = useState<string | null>(null);

  const kpis = [
    {
      label: "Total Projects",
      value: String(data.counts.totalProjects).padStart(2, "0"),
      sub: `${data.counts.publishedProjects} published · ${data.counts.draftProjects} draft`,
      icon: FolderGit2,
      href: "/admin/projects",
      gradient: true,
    },
    {
      label: "Total Skills",
      value: String(data.counts.totalSkills).padStart(2, "0"),
      sub: "Across 5 domains",
      icon: Sparkles,
      href: "/admin/skills",
      gradient: false,
    },
    {
      label: "Journey Posts",
      value: String(data.counts.totalJourney).padStart(2, "0"),
      sub: "Timeline & milestones",
      icon: Compass,
      href: "/admin/journey",
      gradient: false,
    },
    {
      label: "Media Items",
      value: String(data.counts.totalMedia).padStart(2, "0"),
      sub: "Photos, videos & embeds",
      icon: ImageIcon,
      href: "/admin/media",
      gradient: false,
    },
    {
      label: "Unread Messages",
      value: String(data.counts.unreadMessages).padStart(2, "0"),
      sub: `${data.counts.totalMessages} total inbox`,
      icon: Mail,
      href: "/admin/messages",
      gradient: data.counts.unreadMessages > 0,
    },
  ];

  async function markRead(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      if (res.ok) {
        notify({ title: "Marked as read", kind: "success" });
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Dashboard Overview
          </h1>
          <p className="text-sm text-[#171126]/65 mt-0.5">
            Live metrics, activity audit log, and quick actions backed directly by PostgreSQL.
          </p>
        </div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow hover:-translate-y-0.5 transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </Link>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className={`group rounded-3xl p-5 transition duration-200 hover:-translate-y-0.5 border ${
                kpi.gradient
                  ? "bg-gradient-to-br from-[#5B21B6] via-[#5B21B6] to-[#8B5CF6] text-[#FFFFFF] border-[#8B5CF6]/50 btn-purple-shadow"
                  : "bg-[#FFFFFF] text-[#171126] border-[#E6D9FF] shadow-sm hover:border-[#8B5CF6] hover:soft-purple-shadow"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                    kpi.gradient
                      ? "bg-[#FFFFFF]/18 text-[#FFFFFF]"
                      : "bg-[#F3EEFF] text-[#5B21B6]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight
                  className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${
                    kpi.gradient ? "text-[#E6D9FF]" : "text-[#8B5CF6]"
                  }`}
                />
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold leading-none">
                {kpi.value}
              </p>
              <p
                className={`mt-1.5 text-xs font-semibold ${
                  kpi.gradient ? "text-[#FFFFFF]" : "text-[#24113F]"
                }`}
              >
                {kpi.label}
              </p>
              <p
                className={`mt-0.5 text-[11px] ${
                  kpi.gradient ? "text-[#E6D9FF]/90" : "text-[#171126]/55"
                }`}
              >
                {kpi.sub}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Analytics Charts + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* 7-Day Real Database Activity Chart */}
        <div className="xl:col-span-5 rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#171126]">
                7-Day Workspace Activity
              </h2>
              <p className="text-xs text-[#171126]/55">
                Real logged admin edits & incoming messages
              </p>
            </div>
            <span className="rounded-full bg-[#F3EEFF] px-3 py-1 text-[11px] font-semibold text-[#5B21B6]">
              Live DB
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.dailySeries}>
                <defs>
                  <linearGradient id="purpleFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={26}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="activities"
                  name="Admin Events"
                  stroke={isDark ? "#E6D9FF" : "#5B21B6"}
                  strokeWidth={2.5}
                  fill="url(#purpleFill)"
                />
                <Area
                  type="monotone"
                  dataKey="messages"
                  name="Messages"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fill="#E6D9FF"
                  fillOpacity={0.35}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skills Distribution Bar Chart (Real DB counts) */}
        <div className="xl:col-span-4 rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-[#171126]">
              Skills by Domain
            </h2>
            <p className="text-xs text-[#171126]/55">
              Live count across all 5 matrix categories
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.skillsDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  interval={0}
                  tick={{ fill: tickColor, fontSize: 10 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={26}
                />
                <Tooltip
                  cursor={{
                    fill: isDark ? "rgba(139,92,246,0.2)" : "#F3EEFF",
                    stroke: "transparent",
                  }}
                  contentStyle={tooltipStyle}
                />
                <Bar dataKey="count" name="Skills" fill="#8B5CF6" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="xl:col-span-3 rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#171126]">
              Quick Actions
            </h2>
            <p className="text-xs text-[#171126]/55 mt-0.5">
              Jump directly to key workflows
            </p>
          </div>
          <div className="space-y-2.5 flex-1 flex flex-col justify-center">
            {[
              { href: "/admin/projects", label: "Add New Project", icon: FolderGit2, primary: true },
              { href: "/admin/journey", label: "New Journey Post", icon: Compass },
              { href: "/admin/media", label: "Upload Photo / Video", icon: ImageIcon },
              { href: "/admin/skills", label: "Manage Skills", icon: Sparkles },
              { href: "/admin/resume", label: "Update CV PDF", icon: FileText },
              { href: "/admin/messages", label: "Open Inbox", icon: Mail },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.href}
                  href={act.href}
                  className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-xs font-semibold transition ${
                    act.primary
                      ? "bg-[#5B21B6] text-[#FFFFFF] hover:bg-[#24113F]"
                      : "bg-[#F3EEFF] text-[#24113F] border border-[#E6D9FF] hover:bg-[#E6D9FF]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {act.label}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Messages & Latest Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#171126]">
              Recent Messages
            </h2>
            <Link
              href="/admin/messages"
              className="text-xs font-semibold text-[#5B21B6] hover:underline"
            >
              View All →
            </Link>
          </div>

          {data.recentMessages.length === 0 ? (
            <div className="rounded-2xl bg-[#F3EEFF]/60 border border-[#E6D9FF] p-8 text-center">
              <Mail className="mx-auto h-7 w-7 text-[#8B5CF6] mb-2" />
              <p className="text-sm font-semibold text-[#24113F]">
                Inbox is empty
              </p>
              <p className="text-xs text-[#171126]/60 mt-1">
                Submissions from the public portfolio contact form will appear here immediately.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.recentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-4 transition ${
                    msg.isRead
                      ? "border-[#E6D9FF] bg-[#FFFFFF]"
                      : "border-[#8B5CF6]/45 bg-[#F3EEFF]/70"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5B21B6] text-xs font-bold text-[#FFFFFF]">
                      {msg.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-[#171126] truncate">
                          {msg.name}
                        </p>
                        {!msg.isRead && (
                          <span className="rounded-full bg-[#8B5CF6] px-2 py-0.5 text-[9px] font-bold uppercase text-[#FFFFFF]">
                            New
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-[#5B21B6] truncate">
                        {msg.subject}
                      </p>
                      <p className="text-xs text-[#171126]/65 line-clamp-1 mt-0.5">
                        {msg.message}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className="text-[11px] text-[#171126]/50">
                      {formatRelativeDate(msg.createdAt)}
                    </span>
                    {!msg.isRead && (
                      <button
                        type="button"
                        disabled={busyId === msg.id}
                        onClick={() => void markRead(msg.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#FFFFFF] border border-[#E6D9FF] px-2.5 py-1 text-[10px] font-semibold text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FFFFFF] cursor-pointer"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Latest Activity Feed */}
        <div className="lg:col-span-5 rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-[#171126] flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#8B5CF6]" />
              Latest Activity
            </h2>
          </div>

          <div className="space-y-3">
            {data.recentActivity.map((act) => (
              <div
                key={act.id}
                className="flex items-start gap-3 border-l-2 border-[#8B5CF6] pl-3.5 py-1"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#171126] leading-snug">
                    {act.description}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#171126]/50">
                    {act.action} · {formatRelativeDate(act.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Project Updates Table */}
      <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-base font-bold text-[#171126]">
            Recent Project Updates
          </h2>
          <Link
            href="/admin/projects"
            className="text-xs font-semibold text-[#5B21B6] hover:underline"
          >
            Manage All →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-[#E6D9FF] text-[11px] font-bold uppercase tracking-wider text-[#5B21B6]">
                <th className="py-3 pr-4">Project</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Tech Stack</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Updated</th>
                <th className="py-3 text-right">Featured</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEFF] text-sm">
              {data.recentProjects.map((p) => (
                <tr key={p.id} className="hover:bg-[#F3EEFF]/45 transition">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.thumbnailUrl}
                        alt={p.title}
                        className="h-9 w-14 rounded-lg object-cover border border-[#E6D9FF]"
                      />
                      <span className="font-semibold text-[#171126] truncate max-w-[230px]">
                        {p.title}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#171126]/70">
                    {p.category}
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#171126]/70">
                    {p.techStack.slice(0, 3).join(", ")}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        p.status === "PUBLISHED"
                          ? "bg-[#E6D9FF] text-[#5B21B6]"
                          : "bg-[#F3EEFF] text-[#24113F] border border-[#8B5CF6]/35"
                      }`}
                    >
                      {p.status === "PUBLISHED" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#171126]/55">
                    {formatRelativeDate(p.updatedAt)}
                  </td>
                  <td className="py-3.5 text-right">
                    {p.isFeatured ? (
                      <Star className="inline h-4 w-4 text-[#8B5CF6] fill-[#8B5CF6]" />
                    ) : (
                      <span className="text-xs text-[#171126]/35">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
