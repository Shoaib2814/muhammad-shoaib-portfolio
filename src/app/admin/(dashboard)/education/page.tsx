"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { useToast } from "@/components/ui/toast";

interface EduRow {
  id: string;
  degree: string;
  field: string;
  institution: string;
  location: string;
  period: string;
  grade: string | null;
  description: string | null;
  sortOrder: number;
}

const EMPTY = {
  degree: "",
  field: "",
  institution: "",
  location: "",
  period: "",
  grade: "",
  description: "",
  sortOrder: 0,
};

export default function AdminEducationPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<EduRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/education");
      const j = (await res.json()) as { educations?: EduRow[] };
      setItems(j.educations || []);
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

  function openEdit(item: EduRow) {
    setEditingId(item.id);
    setForm({
      degree: item.degree,
      field: item.field,
      institution: item.institution,
      location: item.location,
      period: item.period,
      grade: item.grade || "",
      description: item.description || "",
      sortOrder: item.sortOrder,
    });
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `/api/admin/education/${editingId}` : "/api/admin/education",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            grade: form.grade || null,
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
      notify({ title: editingId ? "Education updated" : "Education added", kind: "success" });
      setOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: EduRow) {
    if (!window.confirm(`Delete "${item.degree}"?`)) return;
    const res = await fetch(`/api/admin/education/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      notify({ title: "Education removed", kind: "info" });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Education Manager
          </h1>
          <p className="text-sm text-[#171126]/65">
            Maintain degrees, academic credentials, grades, and institutions.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          Add Education
        </button>
      </div>

      {loading ? (
        <div className="p-12 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F3EEFF] px-3 py-1 text-[11px] font-bold text-[#5B21B6]">
                    {item.period}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="rounded-xl p-2 bg-[#F3EEFF] text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FFFFFF] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(item)}
                      className="rounded-xl p-2 bg-[#F3EEFF] text-[#24113F] hover:bg-[#24113F] hover:text-[#FFFFFF] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="font-display text-base font-bold text-[#171126] pt-1">
                  {item.degree}
                </h3>
                <p className="text-sm font-semibold text-[#5B21B6]">{item.institution}</p>
                {item.grade && (
                  <p className="text-xs font-semibold text-[#24113F]">{item.grade}</p>
                )}
                {item.description && (
                  <p className="text-xs text-[#171126]/65 leading-relaxed">{item.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit Education" : "Add Education"}
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Degree *</span>
              <input
                required
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Field *</span>
              <input
                required
                value={form.field}
                onChange={(e) => setForm({ ...form, field: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Institution *</span>
              <input
                required
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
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
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Grade / Note</span>
              <input
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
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
              {saving ? "Saving..." : "Save Education"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
