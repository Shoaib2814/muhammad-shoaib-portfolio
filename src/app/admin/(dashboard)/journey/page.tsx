"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2, Video } from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { FileDropzone } from "@/components/admin/FileDropzone";
import { useToast } from "@/components/ui/toast";
import { JOURNEY_CATEGORY_LABELS } from "@/lib/utils";

interface JourneyRow {
  id: string;
  title: string;
  category: "MILESTONE" | "PROJECT" | "EVENT" | "PHOTO" | "VIDEO";
  dateLabel: string;
  summary: string;
  content: string;
  location: string | null;
  mediaType: "NONE" | "IMAGE" | "VIDEO" | "YOUTUBE";
  mediaUrl: string | null;
  thumbnailUrl: string | null;
  status: "PUBLISHED" | "DRAFT";
  sortOrder: number;
}

const EMPTY = {
  title: "",
  category: "MILESTONE" as JourneyRow["category"],
  dateLabel: "2026",
  summary: "",
  content: "",
  location: "",
  mediaType: "NONE" as JourneyRow["mediaType"],
  mediaUrl: "",
  thumbnailUrl: "",
  status: "PUBLISHED" as "PUBLISHED" | "DRAFT",
  sortOrder: 0,
};

export default function AdminJourneyPage() {
  const { notify } = useToast();
  const [posts, setPosts] = useState<JourneyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/journey");
      const j = (await res.json()) as { posts?: JourneyRow[] };
      setPosts(j.posts || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY, sortOrder: posts.length + 1 });
    setOpen(true);
  }

  function openEdit(p: JourneyRow) {
    setEditingId(p.id);
    setForm({
      title: p.title,
      category: p.category,
      dateLabel: p.dateLabel,
      summary: p.summary,
      content: p.content,
      location: p.location || "",
      mediaType: p.mediaType,
      mediaUrl: p.mediaUrl || "",
      thumbnailUrl: p.thumbnailUrl || "",
      status: p.status,
      sortOrder: p.sortOrder,
    });
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `/api/admin/journey/${editingId}` : "/api/admin/journey",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            location: form.location || null,
            mediaUrl: form.mediaUrl || null,
            thumbnailUrl: form.thumbnailUrl || null,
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
        title: editingId ? "Journey post updated" : "Journey post created",
        kind: "success",
      });
      setOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function remove(p: JourneyRow) {
    if (!window.confirm(`Delete journey post "${p.title}"?`)) return;
    const res = await fetch(`/api/admin/journey/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      notify({ title: "Journey post deleted", kind: "info" });
      await load();
    }
  }

  const visible = posts.filter((p) => filter === "ALL" || p.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Journey & Milestones
          </h1>
          <p className="text-sm text-[#171126]/65">
            Publish chronological stories, events, photos, uploaded videos, or YouTube embeds.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          New Journey Post
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", "MILESTONE", "PROJECT", "EVENT", "PHOTO", "VIDEO"].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilter(c)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              filter === c
                ? "bg-[#24113F] text-[#FFFFFF]"
                : "bg-[#FFFFFF] border border-[#E6D9FF] text-[#171126]/75"
            }`}
          >
            {c === "ALL" ? "All" : JOURNEY_CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-12 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((p) => (
            <div
              key={p.id}
              className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] overflow-hidden shadow-sm flex flex-col"
            >
              {p.thumbnailUrl || (p.mediaType === "IMAGE" && p.mediaUrl) ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={p.thumbnailUrl || p.mediaUrl!}
                  alt={p.title}
                  className="h-36 w-full object-cover bg-[#F3EEFF]"
                />
              ) : p.mediaType === "VIDEO" || p.mediaType === "YOUTUBE" ? (
                <div className="h-36 w-full flex items-center justify-center bg-[#24113F]">
                  <Video className="h-8 w-8 text-[#E6D9FF]" />
                </div>
              ) : null}
              <div className="p-5 flex-1 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#E6D9FF] px-2.5 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                    {JOURNEY_CATEGORY_LABELS[p.category]}
                  </span>
                  <span className="text-[11px] font-semibold text-[#8B5CF6]">
                    {p.dateLabel} · {p.status}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#171126]">
                  {p.title}
                </h3>
                <p className="text-xs text-[#171126]/70 line-clamp-2 flex-1">
                  {p.summary}
                </p>
                <div className="flex justify-end gap-1.5 pt-2 border-t border-[#F3EEFF]">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="rounded-xl p-2 bg-[#F3EEFF] text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FFFFFF] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(p)}
                    className="rounded-xl p-2 bg-[#F3EEFF] text-[#24113F] hover:bg-[#24113F] hover:text-[#FFFFFF] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit Journey Post" : "New Journey Post"}
        maxWidth="max-w-2xl"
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
              <span className="text-xs font-semibold text-[#24113F]">Category</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as JourneyRow["category"] })
                }
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3 py-2.5 text-sm"
              >
                {Object.entries(JOURNEY_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Date Label *</span>
              <input
                required
                value={form.dateLabel}
                onChange={(e) => setForm({ ...form, dateLabel: e.target.value })}
                placeholder="Jul – Sep 2026"
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Location</span>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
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
            <span className="text-xs font-semibold text-[#24113F]">Full Story Content *</span>
            <textarea
              required
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>

          <div className="rounded-2xl border border-[#E6D9FF] bg-[#F3EEFF]/40 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#24113F]">Media Type</span>
                <select
                  value={form.mediaType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      mediaType: e.target.value as JourneyRow["mediaType"],
                    })
                  }
                  className="w-full rounded-xl border border-[#E6D9FF] bg-[#FFFFFF] px-3 py-2 text-sm"
                >
                  <option value="NONE">Text Only</option>
                  <option value="IMAGE">Image / Photo</option>
                  <option value="VIDEO">Uploaded Video (MP4/WebM)</option>
                  <option value="YOUTUBE">YouTube Embed URL</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#24113F]">Status</span>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as "PUBLISHED" | "DRAFT",
                    })
                  }
                  className="w-full rounded-xl border border-[#E6D9FF] bg-[#FFFFFF] px-3 py-2 text-sm"
                >
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </label>
            </div>

            {form.mediaType === "IMAGE" && (
              <FileDropzone
                folder="images"
                accept="image/png,image/jpeg,image/webp,image/gif"
                label="Drop photo here to attach"
                registerMedia
                category="Journey"
                onUploaded={(f) =>
                  setForm((prev) => ({
                    ...prev,
                    mediaUrl: f.publicUrl,
                    thumbnailUrl: f.publicUrl,
                  }))
                }
              />
            )}

            {form.mediaType === "VIDEO" && (
              <FileDropzone
                folder="videos"
                accept="video/mp4,video/webm,video/quicktime"
                label="Drop MP4 / WebM video here (up to 60 MB)"
                registerMedia
                category="Journey Videos"
                onUploaded={(f) =>
                  setForm((prev) => ({ ...prev, mediaUrl: f.publicUrl }))
                }
              />
            )}

            {form.mediaType !== "NONE" && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#24113F]">
                  {form.mediaType === "YOUTUBE" ? "YouTube URL" : "Media URL"}
                </span>
                <input
                  value={form.mediaUrl}
                  onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
                  placeholder={
                    form.mediaType === "YOUTUBE"
                      ? "https://www.youtube.com/watch?v=..."
                      : "/api/files/..."
                  }
                  className="w-full rounded-xl border border-[#E6D9FF] bg-[#FFFFFF] px-3 py-2 text-xs"
                />
              </label>
            )}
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
              {saving ? "Saving..." : "Save Post"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
