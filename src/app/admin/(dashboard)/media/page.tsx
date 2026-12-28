"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Copy,
  Image as ImageIcon,
  Loader2,
  Play,
  Trash2,
  Video,
  TvMinimalPlay,
} from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { FileDropzone } from "@/components/admin/FileDropzone";
import { useToast } from "@/components/ui/toast";
import { formatBytes, getYouTubeEmbedUrl } from "@/lib/utils";

interface MediaRow {
  id: string;
  title: string;
  alt: string;
  caption: string | null;
  kind: "IMAGE" | "VIDEO" | "YOUTUBE";
  category: string;
  url: string;
  thumbnailUrl: string | null;
  provider: string;
  sizeBytes: number | null;
}

export default function AdminMediaPage() {
  const { notify } = useToast();
  const [items, setItems] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [kindFilter, setKindFilter] = useState<"ALL" | "IMAGE" | "VIDEO" | "YOUTUBE">("ALL");
  const [preview, setPreview] = useState<MediaRow | null>(null);
  const [ytOpen, setYtOpen] = useState(false);
  const [ytForm, setYtForm] = useState({
    title: "",
    url: "",
    category: "Videos",
    caption: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media");
      const j = (await res.json()) as { media?: MediaRow[] };
      setItems(j.media || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function addYouTube(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: ytForm.title,
        alt: ytForm.title,
        caption: ytForm.caption || null,
        kind: "YOUTUBE",
        category: ytForm.category,
        url: ytForm.url,
      }),
    });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify({ title: "Invalid YouTube URL", description: j.error, kind: "error" });
      return;
    }
    notify({ title: "YouTube embed added", kind: "success" });
    setYtOpen(false);
    setYtForm({ title: "", url: "", category: "Videos", caption: "" });
    await load();
  }

  async function remove(item: MediaRow) {
    if (!window.confirm(`Delete media item "${item.title}"?`)) return;
    const res = await fetch(`/api/admin/media/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      notify({ title: "Media deleted", kind: "info" });
      await load();
    }
  }

  const visible = items.filter((m) => kindFilter === "ALL" || m.kind === kindFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Media Library
          </h1>
          <p className="text-sm text-[#171126]/65">
            Upload photos & videos via drag-and-drop or register YouTube embeds.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setYtOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#24113F] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#5B21B6] transition cursor-pointer self-start"
        >
          <TvMinimalPlay className="h-4 w-4 text-[#8B5CF6]" />
          Add YouTube Embed
        </button>
      </div>

      {/* Dual Drag-and-Drop Uploaders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FileDropzone
          folder="images"
          accept="image/png,image/jpeg,image/webp,image/gif"
          label="Drop Image / Photo to Upload"
          hint="PNG, JPG, WebP, GIF · Max 10 MB"
          registerMedia
          category="Photos"
          onUploaded={() => void load()}
        />
        <FileDropzone
          folder="videos"
          accept="video/mp4,video/webm,video/quicktime"
          label="Drop Video File to Upload"
          hint="MP4, WebM, MOV · Max 60 MB"
          registerMedia
          category="Videos"
          onUploaded={() => void load()}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(["ALL", "IMAGE", "VIDEO", "YOUTUBE"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKindFilter(k)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
              kindFilter === k
                ? "bg-[#5B21B6] text-[#FFFFFF]"
                : "bg-[#FFFFFF] border border-[#E6D9FF] text-[#171126]/75"
            }`}
          >
            {k === "ALL" ? `All (${items.length})` : k}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-12 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visible.map((m) => (
            <div
              key={m.id}
              className="group overflow-hidden rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] shadow-sm flex flex-col"
            >
              <button
                type="button"
                onClick={() => setPreview(m)}
                className="relative aspect-[16/10] bg-[#24113F] overflow-hidden cursor-pointer"
              >
                {m.thumbnailUrl || m.kind === "IMAGE" ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={m.thumbnailUrl || m.url}
                    alt={m.alt}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Video className="h-8 w-8 text-[#E6D9FF]" />
                  </div>
                )}
                <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#FFFFFF]/90 px-2.5 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                  {m.kind === "IMAGE" ? (
                    <ImageIcon className="h-3 w-3" />
                  ) : (
                    <Play className="h-3 w-3" />
                  )}
                  {m.kind}
                </span>
              </button>
              <div className="p-4 flex-1 flex flex-col gap-1.5">
                <p className="font-bold text-sm text-[#171126] truncate">{m.title}</p>
                <p className="text-[11px] text-[#171126]/55">
                  {m.category} · {m.sizeBytes ? formatBytes(m.sizeBytes) : m.provider}
                </p>
                <div className="mt-auto pt-2 flex items-center justify-between gap-2 border-t border-[#F3EEFF]">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(m.url);
                      notify({ title: "URL copied to clipboard", kind: "info" });
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F3EEFF] px-3 py-1 text-[11px] font-semibold text-[#5B21B6] hover:bg-[#E6D9FF] cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(m)}
                    className="rounded-lg p-1.5 text-[#24113F] hover:bg-[#F3EEFF] cursor-pointer"
                    aria-label={`Delete ${m.title}`}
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
        open={ytOpen}
        onClose={() => setYtOpen(false)}
        title="Add YouTube Video Embed"
        maxWidth="max-w-lg"
      >
        <form onSubmit={addYouTube} className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Title *</span>
            <input
              required
              value={ytForm.title}
              onChange={(e) => setYtForm({ ...ytForm, title: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">YouTube URL *</span>
            <input
              required
              value={ytForm.url}
              onChange={(e) => setYtForm({ ...ytForm, url: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Caption</span>
            <input
              value={ytForm.caption}
              onChange={(e) => setYtForm({ ...ytForm, caption: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E6D9FF]">
            <button
              type="button"
              onClick={() => setYtOpen(false)}
              className="rounded-full border border-[#E6D9FF] px-5 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#5B21B6] px-6 py-2 text-xs font-semibold text-[#FFFFFF] cursor-pointer"
            >
              Save Video
            </button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.title || "Preview"}
        maxWidth="max-w-3xl"
      >
        {preview && preview.kind === "IMAGE" && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={preview.url}
            alt={preview.alt}
            className="max-h-[65vh] mx-auto rounded-2xl border border-[#E6D9FF]"
          />
        )}
        {preview && preview.kind === "VIDEO" && (
          <video
            src={preview.url}
            controls
            className="w-full max-h-[65vh] rounded-2xl bg-[#24113F]"
          />
        )}
        {preview &&
          preview.kind === "YOUTUBE" &&
          getYouTubeEmbedUrl(preview.url) && (
            <div className="aspect-video rounded-2xl overflow-hidden bg-[#24113F]">
              <iframe
                src={getYouTubeEmbedUrl(preview.url)!}
                title={preview.title}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          )}
      </AdminModal>
    </div>
  );
}
