"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { useToast } from "@/components/ui/toast";

interface ExperienceRow {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  type: string;
  summary: string;
  highlights: string[];
  isCurrent: boolean;
  status: "PUBLISHED" | "DRAFT";
  sortOrder: number;
}

const EMPTY = {
  role: "",
  company: "",
  location: "",
  period: "",
  type: "Internship",
  summary: "",
  highlightsText: "",
  isCurrent: false,
  status: "PUBLISHED" as "PUBLISHED" | "DRAFT",
  sortOrder: 0,
};

export default function AdminExperiencePage() {
  const { notify } = useToast();
  const [items, setItems] = useState<ExperienceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/experience");
      const j = (await res.json()) as { experiences?: ExperienceRow[] };
      setItems(j.experiences || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY, sortOrder: items.length + 1 });
    setOpen(true);
  }

  function openEdit(item: ExperienceRow) {
    setEditingId(item.id);
    setForm({
      role: item.role,
      company: item.company,
      location: item.location,
      period: item.period,
      type: item.type,
      summary: item.summary,
      highlightsText: item.highlights.join("\n"),
      isCurrent: item.isCurrent,
      status: item.status,
      sortOrder: item.sortOrder,
    });
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const highlights = form.highlightsText
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
      const res = await fetch(
        editingId ? `/api/admin/experience/${editingId}` : "/api/admin/experience",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: form.role,
            company: form.company,
            location: form.location,
            period: form.period,
            type: form.type,
            summary: form.summary,
            highlights,
            isCurrent: form.isCurrent,
            status: form.status,
            sortOrder: Number(form.sortOrder) || 0,
          }),
        }
      );
      if (!res.ok) {
        const j = (await res.json()) as { error?: string };
        notify({ title: "Save failed", description: j.error, kind: "error" });
        return;
      }
      notify({ title: editingId ? "Experience updated" : "Experience added", kind: "success" });
      setOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: ExperienceRow) {
    if (!window.confirm(`Delete experience at "${item.company}"?`)) return;
    const res = await fetch(`/api/admin/experience/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      notify({ title: "Experience deleted", kind: "info" });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Experience & Leadership
          </h1>
          <p className="text-sm text-[#171126]/65">
            Update roles, achievements, and timeline ordering.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          Add Experience
        </button>
      </div>

      {loading ? (
        <div className="p-12 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#E6D9FF] px-2.5 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                    {item.type}
                  </span>
                  <span className="rounded-full bg-[#F3EEFF] px-2.5 py-0.5 text-[10px] font-bold text-[#24113F]">
                    {item.status}
                  </span>
                  <span className="text-xs font-semibold text-[#8B5CF6]">
                    {item.period}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#171126]">
                  {item.company} — <span className="text-[#5B21B6]">{item.role}</span>
                </h3>
                <p className="text-xs text-[#171126]/60">{item.location}</p>
                <p className="text-sm text-[#171126]/75">{item.summary}</p>
                <p className="text-xs text-[#5B21B6] font-medium">
                  {item.highlights.length} highlight bullet(s)
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void remove(item)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#24113F] hover:bg-[#24113F] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit Experience" : "Add Experience"}
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Company / Org *</span>
              <input
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Role / Title *</span>
              <input
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Location *</span>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Period *</span>
              <input
                required
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                placeholder="June 2026 – July 2026"
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Type Badge *</span>
              <input
                required
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                placeholder="Leadership / Internship / Entrepreneurship"
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Sort Order</span>
              <input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Summary *</span>
            <textarea
              required
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">
              Highlights (one bullet per line) *
            </span>
            <textarea
              required
              rows={4}
              value={form.highlightsText}
              onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.isCurrent}
                onChange={(e) => setForm({ ...form, isCurrent: e.target.checked })}
                className="h-4 w-4 accent-[#5B21B6]"
              />
              Currently Active Role
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as "PUBLISHED" | "DRAFT" })
              }
              className="rounded-xl border border-[#E6D9FF] bg-[#F3EEFF] px-3 py-1.5 text-xs font-semibold"
            >
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E6D9FF]">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-[#E6D9FF] px-5 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#5B21B6] px-6 py-2 text-xs font-semibold text-[#FFFFFF] cursor-pointer"
            >
              {saving ? "Saving..." : "Save Experience"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
