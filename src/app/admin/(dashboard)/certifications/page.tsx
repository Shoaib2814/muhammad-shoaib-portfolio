"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { useToast } from "@/components/ui/toast";

interface CertRow {
  id: string;
  title: string;
  issuer: string;
  year: string;
  badgeLabel: string | null;
  description: string | null;
  credentialUrl: string | null;
  credentialId: string | null;
  modules: string[];
  sortOrder: number;
}

const EMPTY = {
  title: "",
  issuer: "",
  year: "2026",
  badgeLabel: "",
  description: "",
  credentialUrl: "",
  credentialId: "",
  modulesText: "",
  sortOrder: 0,
};

export default function AdminCertificationsPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<CertRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/certifications");
      const j = (await res.json()) as { certifications?: CertRow[] };
      setItems(j.certifications || []);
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

  function openEdit(c: CertRow) {
    setEditingId(c.id);
    setForm({
      title: c.title,
      issuer: c.issuer,
      year: c.year,
      badgeLabel: c.badgeLabel || "",
      description: c.description || "",
      credentialUrl: c.credentialUrl || "",
      credentialId: c.credentialId || "",
      modulesText: c.modules.join("\n"),
      sortOrder: c.sortOrder,
    });
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const modules = form.modulesText
        .split("\n")
        .map((m) => m.trim())
        .filter(Boolean);
      const res = await fetch(
        editingId ? `/api/admin/certifications/${editingId}` : "/api/admin/certifications",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: form.title,
            issuer: form.issuer,
            year: form.year,
            badgeLabel: form.badgeLabel || null,
            description: form.description || null,
            credentialUrl: form.credentialUrl || null,
            credentialId: form.credentialId || null,
            modules,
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
        title: editingId ? "Certification updated" : "Certification added",
        kind: "success",
      });
      setOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function remove(c: CertRow) {
    if (!window.confirm(`Delete certification "${c.title}"?`)) return;
    const res = await fetch(`/api/admin/certifications/${c.id}`, { method: "DELETE" });
    if (res.ok) {
      notify({ title: "Certification deleted", kind: "info" });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Certifications Manager
          </h1>
          <p className="text-sm text-[#171126]/65">
            Edit credentials, verification URLs, and specialization course modules.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          Add Certification
        </button>
      </div>

      {loading ? (
        <div className="p-12 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((c) => (
            <div
              key={c.id}
              className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm flex flex-col sm:flex-row justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {c.badgeLabel && (
                    <span className="rounded-full bg-[#E6D9FF] px-2.5 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                      {c.badgeLabel}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-[#8B5CF6]">{c.year}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#171126]">{c.title}</h3>
                <p className="text-sm font-medium text-[#171126]/70">{c.issuer}</p>
                {c.modules.length > 0 && (
                  <p className="text-xs font-semibold text-[#5B21B6]">
                    {c.modules.length} module(s) listed
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="rounded-xl p-2 bg-[#F3EEFF] text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void remove(c)}
                  className="rounded-xl p-2 bg-[#F3EEFF] text-[#24113F] hover:bg-[#24113F] hover:text-[#FFFFFF] cursor-pointer"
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
        title={editingId ? "Edit Certification" : "Add Certification"}
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Title *</span>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Issuer *</span>
              <input
                required
                value={form.issuer}
                onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Year / Batch *</span>
              <input
                required
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Badge Label</span>
              <input
                value={form.badgeLabel}
                onChange={(e) => setForm({ ...form, badgeLabel: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Credential URL (optional)</span>
              <input
                value={form.credentialUrl}
                onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Credential ID (optional)</span>
              <input
                value={form.credentialId}
                onChange={(e) => setForm({ ...form, credentialId: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Description</span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">
              Course Modules (one per line)
            </span>
            <textarea
              rows={5}
              value={form.modulesText}
              onChange={(e) => setForm({ ...form, modulesText: e.target.value })}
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
              {saving ? "Saving..." : "Save Certification"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
