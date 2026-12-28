"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { SocialIcon } from "@/components/ui/social-icon";
import { useToast } from "@/components/ui/toast";

interface SocialRow {
  id: string;
  platform: string;
  label: string;
  url: string;
  handle: string | null;
  iconKey: string;
  isVisible: boolean;
  sortOrder: number;
}

const EMPTY = {
  platform: "",
  label: "",
  url: "",
  handle: "",
  iconKey: "globe",
  isVisible: true,
  sortOrder: 0,
};

export default function AdminSocialPage() {
  const { notify } = useToast();
  const [links, setLinks] = useState<SocialRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/social");
      const j = (await res.json()) as { links?: SocialRow[] };
      setLinks(j.links || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY, sortOrder: links.length + 1 });
    setOpen(true);
  }

  function openEdit(l: SocialRow) {
    setEditingId(l.id);
    setForm({
      platform: l.platform,
      label: l.label,
      url: l.url,
      handle: l.handle || "",
      iconKey: l.iconKey,
      isVisible: l.isVisible,
      sortOrder: l.sortOrder,
    });
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `/api/admin/social/${editingId}` : "/api/admin/social",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            handle: form.handle || null,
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
        title: editingId ? "Social link updated" : "Social link added",
        kind: "success",
      });
      setOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function toggleVis(l: SocialRow) {
    const res = await fetch(`/api/admin/social/${l.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: !l.isVisible }),
    });
    if (res.ok) {
      notify({ title: l.isVisible ? "Link hidden" : "Link visible", kind: "info" });
      await load();
    }
  }

  async function remove(l: SocialRow) {
    if (!window.confirm(`Delete social link "${l.label}"?`)) return;
    const res = await fetch(`/api/admin/social/${l.id}`, { method: "DELETE" });
    if (res.ok) {
      notify({ title: "Social link deleted", kind: "info" });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Social Links Manager
          </h1>
          <p className="text-sm text-[#171126]/65">
            Control WhatsApp, LinkedIn, GitHub, Email, and any custom profiles displayed on your site.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          Add Link
        </button>
      </div>

      {loading ? (
        <div className="p-12 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {links.map((l) => (
            <div
              key={l.id}
              className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-5 shadow-sm flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F3EEFF] text-[#5B21B6]">
                  <SocialIcon iconKey={l.iconKey} className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#171126] flex items-center gap-2">
                    {l.label}
                    {!l.isVisible && (
                      <span className="rounded-full bg-[#F3EEFF] px-2 py-0.5 text-[10px] font-bold text-[#24113F]">
                        Hidden
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#5B21B6] truncate">{l.url}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void toggleVis(l)}
                  aria-label="Toggle visibility"
                  className="rounded-xl p-2 bg-[#F3EEFF] text-[#5B21B6] hover:bg-[#E6D9FF] cursor-pointer"
                >
                  {l.isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(l)}
                  className="rounded-xl p-2 bg-[#F3EEFF] text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void remove(l)}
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
        title={editingId ? "Edit Social Link" : "Add Social Link"}
        maxWidth="max-w-lg"
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Platform Key *</span>
              <input
                required
                disabled={Boolean(editingId)}
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
                placeholder="e.g., twitter"
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm disabled:opacity-60"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Display Label *</span>
              <input
                required
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="LinkedIn"
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">URL *</span>
            <input
              required
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://... or mailto:..."
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Handle (optional)</span>
              <input
                value={form.handle}
                onChange={(e) => setForm({ ...form, handle: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Icon</span>
              <select
                value={form.iconKey}
                onChange={(e) => setForm({ ...form, iconKey: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3 py-2.5 text-sm"
              >
                <option value="message-circle">WhatsApp</option>
                <option value="linkedin">LinkedIn</option>
                <option value="github">GitHub</option>
                <option value="mail">Email</option>
                <option value="globe">Website</option>
                <option value="youtube">YouTube</option>
                <option value="send">Telegram</option>
                <option value="phone">Phone</option>
                <option value="code">Code</option>
              </select>
            </label>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.isVisible}
              onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
              className="h-4 w-4 accent-[#5B21B6]"
            />
            Visible on public portfolio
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
              {saving ? "Saving..." : "Save Link"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
