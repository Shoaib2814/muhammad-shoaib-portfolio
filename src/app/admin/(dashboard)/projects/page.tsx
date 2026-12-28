"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { FileDropzone } from "@/components/admin/FileDropzone";
import { useToast } from "@/components/ui/toast";

interface ProjectImageRow {
  id?: string;
  url: string;
  alt: string;
  caption?: string | null;
  isCover: boolean;
  sortOrder: number;
}

interface ProjectRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  shortDesc: string;
  problem: string | null;
  solution: string | null;
  architecture: string | null;
  impact: string | null;
  role: string;
  period: string;
  techStack: string[];
  thumbnailUrl: string;
  liveUrl: string | null;
  githubUrl: string | null;
  isFeatured: boolean;
  status: "PUBLISHED" | "DRAFT";
  sortOrder: number;
  images: ProjectImageRow[];
}

const EMPTY_FORM = {
  title: "",
  subtitle: "",
  category: "AI & Edge IoT",
  shortDesc: "",
  problem: "",
  solution: "",
  architecture: "",
  impact: "",
  role: "Lead Developer",
  period: "2026",
  techText: "Python, FastAPI, React.js",
  thumbnailUrl: "/images/projects/resqpath.jpg",
  liveUrl: "",
  githubUrl: "",
  isFeatured: false,
  status: "PUBLISHED" as "PUBLISHED" | "DRAFT",
  sortOrder: 0,
  images: [] as ProjectImageRow[],
};

export default function AdminProjectsPage() {
  const { notify } = useToast();
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/projects");
      const json = (await res.json()) as { projects?: ProjectRow[] };
      setProjects(json.projects || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: projects.length + 1 });
    setModalOpen(true);
  }

  function openEdit(p: ProjectRow) {
    setEditingId(p.id);
    setForm({
      title: p.title,
      subtitle: p.subtitle,
      category: p.category,
      shortDesc: p.shortDesc,
      problem: p.problem || "",
      solution: p.solution || "",
      architecture: p.architecture || "",
      impact: p.impact || "",
      role: p.role,
      period: p.period,
      techText: p.techStack.join(", "),
      thumbnailUrl: p.thumbnailUrl,
      liveUrl: p.liveUrl || "",
      githubUrl: p.githubUrl || "",
      isFeatured: p.isFeatured,
      status: p.status,
      sortOrder: p.sortOrder,
      images: p.images.map((img, i) => ({
        url: img.url,
        alt: img.alt,
        caption: img.caption || "",
        isCover: img.isCover,
        sortOrder: img.sortOrder ?? i,
      })),
    });
    setModalOpen(true);
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const techStack = form.techText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const coverUrl =
        form.images.find((i) => i.isCover)?.url || form.thumbnailUrl;

      const payload = {
        title: form.title,
        subtitle: form.subtitle,
        category: form.category,
        shortDesc: form.shortDesc,
        problem: form.problem || null,
        solution: form.solution || null,
        architecture: form.architecture || null,
        impact: form.impact || null,
        role: form.role,
        period: form.period,
        techStack,
        thumbnailUrl: coverUrl,
        liveUrl: form.liveUrl || null,
        githubUrl: form.githubUrl || null,
        isFeatured: form.isFeatured,
        status: form.status,
        sortOrder: Number(form.sortOrder) || 0,
        images: form.images.map((img, i) => ({
          url: img.url,
          alt: img.alt || form.title,
          caption: img.caption || null,
          isCover: img.isCover,
          sortOrder: i,
        })),
      };

      const url = editingId
        ? `/api/admin/projects/${editingId}`
        : "/api/admin/projects";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify({ title: "Save failed", description: json.error, kind: "error" });
        return;
      }
      notify({
        title: editingId ? "Project updated" : "Project created",
        description: `"${form.title}" is now synced with the public portfolio.`,
        kind: "success",
      });
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function quickPatch(id: string, patch: Partial<ProjectRow>, label: string) {
    const res = await fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      notify({ title: label, kind: "success" });
      await load();
    } else {
      notify({ title: "Update failed", kind: "error" });
    }
  }

  async function moveOrder(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setProjects(copy);
    const res = await fetch("/api/admin/projects/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: copy.map((p) => p.id) }),
    });
    if (res.ok) {
      notify({ title: "Project order saved", kind: "success" });
    } else {
      await load();
    }
  }

  async function removeProject(p: ProjectRow) {
    if (!window.confirm(`Delete project "${p.title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/projects/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      notify({ title: "Project deleted", kind: "info" });
      await load();
    }
  }

  const visible = projects.filter((p) => {
    const statusOk = statusFilter === "ALL" || p.status === statusFilter;
    const q = search.trim().toLowerCase();
    const qOk =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.techStack.some((t) => t.toLowerCase().includes(q));
    return statusOk && qOk;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Projects Manager
          </h1>
          <p className="text-sm text-[#171126]/65">
            Create case studies, reorder cards, toggle Featured & Published status, and manage multi-image galleries.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow hover:-translate-y-0.5 transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-2">
          {(["ALL", "PUBLISHED", "DRAFT"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === st
                  ? "bg-[#24113F] text-[#FFFFFF]"
                  : "bg-[#FFFFFF] border border-[#E6D9FF] text-[#171126]/75 hover:border-[#8B5CF6]"
              }`}
            >
              {st === "ALL" ? "All" : st === "PUBLISHED" ? "Published" : "Draft"}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B5CF6]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects..."
            className="w-full rounded-full border border-[#E6D9FF] bg-[#FFFFFF] py-2 pl-10 pr-4 text-sm text-[#171126] focus:border-[#8B5CF6] focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#E6D9FF] bg-[#F3EEFF]/55 text-[11px] font-bold uppercase tracking-wider text-[#5B21B6]">
                  <th className="py-3.5 pl-5 pr-3">Order</th>
                  <th className="py-3.5 px-3">Project</th>
                  <th className="py-3.5 px-3">Tech Stack</th>
                  <th className="py-3.5 px-3">Featured</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EEFF] text-sm">
                {visible.map((p) => {
                  const fullIdx = projects.findIndex((x) => x.id === p.id);
                  return (
                    <tr key={p.id} className="hover:bg-[#F3EEFF]/35 transition">
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={fullIdx <= 0}
                            onClick={() => void moveOrder(fullIdx, -1)}
                            aria-label="Move up"
                            className="rounded-lg p-1 text-[#5B21B6] hover:bg-[#E6D9FF] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={fullIdx === projects.length - 1}
                            onClick={() => void moveOrder(fullIdx, 1)}
                            aria-label="Move down"
                            className="rounded-lg p-1 text-[#5B21B6] hover:bg-[#E6D9FF] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.thumbnailUrl}
                            alt={p.title}
                            className="h-11 w-16 rounded-xl object-cover border border-[#E6D9FF] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-[#171126] truncate max-w-[240px]">
                              {p.title}
                            </p>
                            <p className="text-xs text-[#171126]/55">
                              {p.category} · {p.images.length} gallery image(s)
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#171126]/75 max-w-[200px]">
                        <p className="truncate">{p.techStack.join(", ")}</p>
                      </td>
                      <td className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() =>
                            void quickPatch(
                              p.id,
                              { isFeatured: !p.isFeatured },
                              p.isFeatured ? "Removed from Featured" : "Marked as Featured"
                            )
                          }
                          aria-label="Toggle featured"
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                            p.isFeatured
                              ? "bg-[#8B5CF6] text-[#FFFFFF]"
                              : "bg-[#F3EEFF] text-[#171126]/55 hover:bg-[#E6D9FF]"
                          }`}
                        >
                          <Star className={`h-3 w-3 ${p.isFeatured ? "fill-current" : ""}`} />
                          {p.isFeatured ? "Yes" : "No"}
                        </button>
                      </td>
                      <td className="py-3.5 px-3">
                        <button
                          type="button"
                          onClick={() =>
                            void quickPatch(
                              p.id,
                              {
                                status: p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                              },
                              p.status === "PUBLISHED" ? "Moved to Draft" : "Published live!"
                            )
                          }
                          className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                            p.status === "PUBLISHED"
                              ? "bg-[#E6D9FF] text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FFFFFF]"
                              : "bg-[#FFFFFF] text-[#24113F] border border-[#8B5CF6]/45 hover:bg-[#F3EEFF]"
                          }`}
                        >
                          {p.status === "PUBLISHED" ? "Published" : "Draft"}
                        </button>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            aria-label={`Edit ${p.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FFFFFF] transition cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void removeProject(p)}
                            aria-label={`Delete ${p.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#24113F] hover:bg-[#24113F] hover:text-[#FFFFFF] transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Project" : "Create New Project"}
        subtitle="Changes persist to PostgreSQL and sync immediately with the public showcase."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={saveProject} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Title *</span>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Subtitle *</span>
              <input
                required
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Category *</span>
              <input
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Role *</span>
              <input
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Year / Period *</span>
              <input
                required
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">
                Tech Stack (comma separated) *
              </span>
              <input
                required
                value={form.techText}
                onChange={(e) => setForm({ ...form, techText: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Short Description *</span>
            <textarea
              required
              rows={2}
              value={form.shortDesc}
              onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Challenge / Problem</span>
              <textarea
                rows={2}
                value={form.problem}
                onChange={(e) => setForm({ ...form, problem: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Solution</span>
              <textarea
                rows={2}
                value={form.solution}
                onChange={(e) => setForm({ ...form, solution: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Architecture</span>
              <textarea
                rows={2}
                value={form.architecture}
                onChange={(e) => setForm({ ...form, architecture: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Impact / Outcome</span>
              <textarea
                rows={2}
                value={form.impact}
                onChange={(e) => setForm({ ...form, impact: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">GitHub URL (optional)</span>
              <input
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Live Demo URL (optional)</span>
              <input
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </label>
          </div>

          {/* Drag & Drop Cover + Multi-Image Gallery */}
          <div className="space-y-3 rounded-2xl border border-[#E6D9FF] bg-[#F3EEFF]/35 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5B21B6] flex items-center gap-1.5">
                <ImagePlus className="h-4 w-4" />
                Project Gallery & Cover Image
              </p>
              <span className="text-[11px] text-[#171126]/55">
                Click &ldquo;Set Cover&rdquo; to select thumbnail
              </span>
            </div>

            <FileDropzone
              folder="images"
              accept="image/png,image/jpeg,image/webp,image/gif"
              label="Drop project screenshot here to upload"
              hint="PNG, JPG, WebP, or GIF up to 10 MB"
              registerMedia
              category="Projects"
              onUploaded={(uploaded) => {
                setForm((prev) => {
                  const hasCover = prev.images.some((i) => i.isCover);
                  return {
                    ...prev,
                    thumbnailUrl: hasCover ? prev.thumbnailUrl : uploaded.publicUrl,
                    images: [
                      ...prev.images,
                      {
                        url: uploaded.publicUrl,
                        alt: uploaded.originalName,
                        caption: "",
                        isCover: !hasCover,
                        sortOrder: prev.images.length,
                      },
                    ],
                  };
                });
              }}
            />

            {form.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {form.images.map((img, i) => (
                  <div
                    key={`${img.url}-${i}`}
                    className={`rounded-2xl overflow-hidden border-2 bg-[#FFFFFF] ${
                      img.isCover ? "border-[#5B21B6]" : "border-[#E6D9FF]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.alt}
                      className="h-24 w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-1 p-2">
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            thumbnailUrl: img.url,
                            images: prev.images.map((x, idx) => ({
                              ...x,
                              isCover: idx === i,
                            })),
                          }))
                        }
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                          img.isCover
                            ? "bg-[#5B21B6] text-[#FFFFFF]"
                            : "bg-[#F3EEFF] text-[#5B21B6]"
                        }`}
                      >
                        {img.isCover ? "Cover" : "Set Cover"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="rounded-lg p-1 text-[#24113F] hover:bg-[#F3EEFF] cursor-pointer"
                        aria-label="Remove image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#24113F]">
                Cover Thumbnail URL (auto-set on upload)
              </span>
              <input
                required
                value={form.thumbnailUrl}
                onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#FFFFFF] px-3 py-2 text-xs focus:border-[#8B5CF6] focus:outline-none"
              />
            </label>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171126] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="h-4 w-4 accent-[#5B21B6]"
              />
              Featured Flagship Project
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171126]">
              <span>Status:</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as "PUBLISHED" | "DRAFT",
                  })
                }
                className="rounded-xl border border-[#E6D9FF] bg-[#F3EEFF] px-3 py-1.5 text-xs font-semibold text-[#24113F]"
              >
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#E6D9FF]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-[#E6D9FF] px-5 py-2.5 text-xs font-semibold text-[#171126] hover:bg-[#F3EEFF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-6 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingId ? "Save Changes" : "Create Project"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
