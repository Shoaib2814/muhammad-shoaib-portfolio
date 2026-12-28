"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { useToast } from "@/components/ui/toast";
import { SKILL_CATEGORY_LABELS } from "@/lib/utils";

interface SkillRow {
  id: string;
  name: string;
  category: string;
  level: string;
  description: string | null;
  isFeatured: boolean;
  sortOrder: number;
}

const CATEGORIES = Object.keys(SKILL_CATEGORY_LABELS);
const LEVELS = ["Core", "Proficient", "Applied", "Working"] as const;

export default function AdminSkillsPage() {
  const { notify } = useToast();
  const [skills, setSkills] = useState<SkillRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "LANGUAGES_BACKEND",
    level: "Proficient",
    description: "",
    isFeatured: false,
    sortOrder: 0,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/skills");
      const json = (await res.json()) as { skills?: SkillRow[] };
      setSkills(json.skills || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openNew() {
    setEditingId(null);
    setForm({
      name: "",
      category: catFilter !== "ALL" ? catFilter : "LANGUAGES_BACKEND",
      level: "Proficient",
      description: "",
      isFeatured: false,
      sortOrder: skills.length + 1,
    });
    setModalOpen(true);
  }

  function openEdit(s: SkillRow) {
    setEditingId(s.id);
    setForm({
      name: s.name,
      category: s.category,
      level: s.level,
      description: s.description || "",
      isFeatured: s.isFeatured,
      sortOrder: s.sortOrder,
    });
    setModalOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `/api/admin/skills/${editingId}` : "/api/admin/skills",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            description: form.description || null,
            sortOrder: Number(form.sortOrder) || 0,
          }),
        }
      );
      if (!res.ok) {
        const j = (await res.json()) as { error?: string };
        notify({ title: "Save failed", description: j.error, kind: "error" });
        return;
      }
      notify({
        title: editingId ? "Skill updated" : "Skill added",
        kind: "success",
      });
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function remove(s: SkillRow) {
    if (!window.confirm(`Delete skill "${s.name}"?`)) return;
    const res = await fetch(`/api/admin/skills/${s.id}`, { method: "DELETE" });
    if (res.ok) {
      notify({ title: "Skill deleted", kind: "info" });
      await load();
    }
  }

  const visible = skills.filter((s) => {
    const cOk = catFilter === "ALL" || s.category === catFilter;
    const qOk = !query.trim() || s.name.toLowerCase().includes(query.toLowerCase());
    return cOk && qOk;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Skills Matrix
          </h1>
          <p className="text-sm text-[#171126]/65">
            Manage technologies, proficiency tiers, and highlighted skills across 5 categories.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Skill
        </button>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCatFilter("ALL")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              catFilter === "ALL"
                ? "bg-[#24113F] text-[#FFFFFF]"
                : "bg-[#FFFFFF] border border-[#E6D9FF] text-[#171126]/75"
            }`}
          >
            All ({skills.length})
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                catFilter === c
                  ? "bg-[#24113F] text-[#FFFFFF]"
                  : "bg-[#FFFFFF] border border-[#E6D9FF] text-[#171126]/75"
              }`}
            >
              {SKILL_CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B5CF6]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills..."
            className="w-full rounded-full border border-[#E6D9FF] bg-[#FFFFFF] py-2 pl-10 pr-4 text-sm focus:border-[#8B5CF6] focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-5 shadow-sm">
        {loading ? (
          <div className="p-10 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visible.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6D9FF] bg-[#F3EEFF]/35 px-4 py-3 hover:border-[#8B5CF6] transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-[#171126] truncate">
                      {s.name}
                    </span>
                    {s.isFeatured && (
                      <Star className="h-3.5 w-3.5 text-[#8B5CF6] fill-[#8B5CF6] shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#5B21B6] font-medium">
                    {SKILL_CATEGORY_LABELS[s.category]} · {s.level}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="rounded-lg p-1.5 bg-[#FFFFFF] text-[#5B21B6] border border-[#E6D9FF] hover:bg-[#5B21B6] hover:text-[#FFFFFF] cursor-pointer"
                    aria-label={`Edit ${s.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(s)}
                    className="rounded-lg p-1.5 bg-[#FFFFFF] text-[#24113F] border border-[#E6D9FF] hover:bg-[#24113F] hover:text-[#FFFFFF] cursor-pointer"
                    aria-label={`Delete ${s.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Skill" : "Add Skill"}
        maxWidth="max-w-lg"
      >
        <form onSubmit={save} className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Skill Name *</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., FastAPI"
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm focus:border-[#8B5CF6] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Category</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3 py-2.5 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {SKILL_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Tier</span>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3 py-2.5 text-sm"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Tooltip Note (optional)</span>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171126] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="h-4 w-4 accent-[#5B21B6]"
              />
              Highlight on portfolio
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              Order:
              <input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                className="w-16 rounded-lg border border-[#E6D9FF] px-2 py-1 text-xs"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E6D9FF]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-[#E6D9FF] px-5 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#5B21B6] px-6 py-2 text-xs font-semibold text-[#FFFFFF] cursor-pointer"
            >
              {saving ? "Saving..." : "Save Skill"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
