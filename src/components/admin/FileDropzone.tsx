"use client";

import React, { useRef, useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export interface UploadedFilePayload {
  storageKey: string;
  publicUrl: string;
  provider: string;
  mimeType: string;
  sizeBytes: number;
  originalName: string;
}

export function FileDropzone({
  folder,
  accept,
  label = "Drag & drop or click to upload",
  hint,
  registerMedia = false,
  category = "Uploads",
  onUploaded,
}: {
  folder: "images" | "videos";
  accept: string;
  label?: string;
  hint?: string;
  registerMedia?: boolean;
  category?: string;
  onUploaded: (file: UploadedFilePayload) => void;
}) {
  const { notify } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function processFile(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      fd.append("registerMedia", registerMedia ? "true" : "false");
      fd.append("category", category);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        file?: UploadedFilePayload;
        error?: string;
      };
      if (!res.ok || !json.file) {
        notify({
          title: "Upload failed",
          description: json.error || "File rejected by server validation.",
          kind: "error",
        });
        return;
      }
      notify({
        title: "Upload complete",
        description: `${json.file.originalName} uploaded.`,
        kind: "success",
      });
      onUploaded(json.file);
    } catch {
      notify({
        title: "Upload error",
        description: "Network error while uploading file.",
        kind: "error",
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const dropped = e.dataTransfer.files?.[0];
        if (dropped) void processFile(dropped);
      }}
      onClick={() => !uploading && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !uploading) {
          inputRef.current?.click();
        }
      }}
      className={`rounded-2xl border-2 border-dashed p-5 text-center transition cursor-pointer ${
        dragging
          ? "border-[#5B21B6] bg-[#E6D9FF]/55 dark:border-[#8B5CF6] dark:bg-[#5B21B6]/35"
          : "border-[#E6D9FF] bg-[#F3EEFF]/45 hover:border-[#8B5CF6] hover:bg-[#F3EEFF] dark:border-[#8B5CF6]/35 dark:bg-[#171126]/70 dark:hover:bg-[#24113F]"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) void processFile(picked);
          e.target.value = "";
        }}
      />
      <div className="flex flex-col items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFFFF] border border-[#E6D9FF] text-[#5B21B6] dark:bg-[#24113F] dark:border-[#8B5CF6]/35 dark:text-[#E6D9FF] shadow-sm">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <UploadCloud className="h-5 w-5" />
          )}
        </span>
        <p className="text-xs font-semibold text-[#24113F] dark:text-[#FFFFFF]">
          {uploading ? "Uploading & verifying file..." : label}
        </p>
        {hint && <p className="text-[11px] text-[#171126]/55 dark:text-[#E6D9FF]/65">{hint}</p>}
      </div>
    </div>
  );
}
