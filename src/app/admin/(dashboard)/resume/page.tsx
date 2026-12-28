"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { formatBytes, formatShortDate } from "@/lib/utils";

interface ResumeRow {
  id: string;
  title: string;
  originalName: string;
  publicUrl: string;
  provider: string;
  sizeBytes: number;
  isActive: boolean;
  uploadedAt: string;
}

export default function AdminResumePage() {
  const { notify } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [resumes, setResumes] = useState<ResumeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [title, setTitle] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/resume");
      const j = (await res.json()) as { resumes?: ResumeRow[] };
      setResumes(j.resumes || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function uploadPdf(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (title.trim()) fd.append("title", title.trim());
      const res = await fetch("/api/admin/resume", { method: "POST", body: fd });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify({ title: "CV upload failed", description: j.error, kind: "error" });
        return;
      }
      notify({
        title: "Active CV updated!",
        description: `${file.name} is now live on the Download CV button.`,
        kind: "success",
      });
      setTitle("");
      await load();
    } finally {
      setUploading(false);
    }
  }

  async function activate(r: ResumeRow) {
    const res = await fetch(`/api/admin/resume/${r.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: true }),
    });
    if (res.ok) {
      notify({ title: `"${r.originalName}" set as active CV`, kind: "success" });
      await load();
    }
  }

  async function remove(r: ResumeRow) {
    if (!window.confirm(`Delete archived CV "${r.originalName}"?`)) return;
    const res = await fetch(`/api/admin/resume/${r.id}`, { method: "DELETE" });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify({ title: "Cannot delete active CV", description: j.error, kind: "error" });
      return;
    }
    notify({ title: "Archived CV deleted", kind: "info" });
    await load();
  }

  const active = resumes.find((r) => r.isActive);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
          Resume / CV Manager
        </h1>
        <p className="text-sm text-[#171126]/65">
          Upload or replace your PDF CV. Changes apply immediately to the public &ldquo;Download CV&rdquo; button.
        </p>
      </div>

      {/* Upload Dropzone */}
      <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm space-y-4">
        <label className="block max-w-md space-y-1">
          <span className="text-xs font-semibold text-[#24113F]">
            Optional Version Label
          </span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Muhammad Shoaib — Software Engineer CV (Q1 2027)"
            className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
          />
        </label>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) void uploadPdf(f);
          }}
          onClick={() => !uploading && inputRef.current?.click()}
          role="button"
          tabIndex={0}
          className={`rounded-2xl border-2 border-dashed p-10 text-center transition cursor-pointer ${
            dragging
              ? "border-[#5B21B6] bg-[#E6D9FF]/50"
              : "border-[#E6D9FF] bg-[#F3EEFF]/45 hover:border-[#8B5CF6]"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void uploadPdf(f);
              e.target.value = "";
            }}
          />
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFFFFF] border border-[#E6D9FF] text-[#5B21B6] shadow-sm">
            {uploading ? (
              <Loader2 className="h-7 w-7 animate-spin" />
            ) : (
              <UploadCloud className="h-7 w-7" />
            )}
          </span>
          <p className="mt-3 font-display text-base font-bold text-[#24113F]">
            {uploading ? "Validating & activating PDF..." : "Drop your updated CV PDF here"}
          </p>
          <p className="text-xs text-[#171126]/55 mt-1">
            Valid PDF only · Max 12 MB · Magic-byte verified on server
          </p>
        </div>
      </div>

      {/* Active Resume Card */}
      {active && (
        <div className="rounded-3xl bg-[#24113F] p-6 sm:p-8 text-[#FFFFFF] flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#8B5CF6] text-[#FFFFFF]">
              <FileText className="h-7 w-7" />
            </span>
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFFFF]/12 px-3 py-0.5 text-[10px] font-bold uppercase text-[#E6D9FF]">
                <CheckCircle2 className="h-3 w-3 text-[#8B5CF6]" />
                Currently Active Public CV
              </span>
              <h2 className="font-display text-lg font-bold">{active.title}</h2>
              <p className="text-xs text-[#E6D9FF]/80">
                {active.originalName} · {formatBytes(active.sizeBytes)} · Uploaded{" "}
                {formatShortDate(active.uploadedAt)}
              </p>
            </div>
          </div>
          <a
            href="/api/resume/download"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFFFFF] px-6 py-3 text-xs font-bold text-[#24113F] hover:bg-[#E6D9FF] transition shrink-0"
          >
            <Download className="h-4 w-4" />
            Test Download
          </a>
        </div>
      )}

      {/* Version History */}
      <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 shadow-sm space-y-4">
        <h3 className="font-display text-base font-bold text-[#171126]">
          CV Version History
        </h3>
        {loading ? (
          <div className="p-6 flex justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-[#8B5CF6]" />
          </div>
        ) : (
          <div className="divide-y divide-[#F3EEFF]">
            {resumes.map((r) => (
              <div
                key={r.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#171126] flex items-center gap-2">
                    {r.title}
                    {r.isActive && (
                      <span className="rounded-full bg-[#E6D9FF] px-2.5 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                        Active
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#171126]/55">
                    {r.originalName} · {formatBytes(r.sizeBytes)} · {r.provider} ·{" "}
                    {formatShortDate(r.uploadedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!r.isActive && (
                    <>
                      <button
                        type="button"
                        onClick={() => void activate(r)}
                        className="rounded-full bg-[#F3EEFF] px-4 py-1.5 text-xs font-semibold text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FFFFFF] cursor-pointer"
                      >
                        Set Active
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(r)}
                        className="rounded-xl p-2 bg-[#F3EEFF] text-[#24113F] hover:bg-[#24113F] hover:text-[#FFFFFF] cursor-pointer"
                        aria-label="Delete archived CV"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
