import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export type UploadFolder = "images" | "videos" | "cv";

export interface StoredFileResult {
  storageKey: string;
  publicUrl: string;
  provider: "local" | "supabase" | "cloudinary";
  mimeType: string;
  sizeBytes: number;
  originalName: string;
}

const IMAGE_MIME_MAP: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const VIDEO_MIME_MAP: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

const PDF_MIME_MAP: Record<string, string> = {
  "application/pdf": ".pdf",
};

const MAX_SIZES: Record<UploadFolder, number> = {
  images: 10 * 1024 * 1024, // 10 MB
  videos: 60 * 1024 * 1024, // 60 MB
  cv: 12 * 1024 * 1024, // 12 MB
};

export function getLocalStorageRoot(): string {
  return path.resolve(process.cwd(), "storage", "uploads");
}

function getAllowedMap(folder: UploadFolder): Record<string, string> {
  if (folder === "images") return IMAGE_MIME_MAP;
  if (folder === "videos") return VIDEO_MIME_MAP;
  return PDF_MIME_MAP;
}

function sanitizeBaseName(name: string): string {
  const base = path.basename(name, path.extname(name));
  return (
    base
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "file"
  );
}

function resolveProvider(): "local" | "supabase" | "cloudinary" {
  const pref = (process.env.STORAGE_PROVIDER || "local").toLowerCase();
  if (
    pref === "supabase" &&
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    process.env.SUPABASE_STORAGE_BUCKET
  ) {
    return "supabase";
  }
  if (
    pref === "cloudinary" &&
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    return "cloudinary";
  }
  return "local";
}

function validateMagicBytes(folder: UploadFolder, buf: Buffer, mime: string): boolean {
  if (buf.length < 4) return false;
  if (folder === "cv") {
    return buf.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (folder === "images") {
    if (mime === "image/png") {
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (mime === "image/jpeg" || mime === "image/jpg") {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (mime === "image/gif") {
      return buf.subarray(0, 4).toString("ascii") === "GIF8";
    }
    if (mime === "image/webp") {
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString("ascii") === "RIFF" &&
        buf.subarray(8, 12).toString("ascii") === "WEBP"
      );
    }
  }
  if (folder === "videos") {
    if (mime === "video/webm") {
      return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
    }
    if (mime === "video/mp4" || mime === "video/quicktime") {
      return buf.length >= 12 && buf.subarray(4, 8).toString("ascii") === "ftyp";
    }
  }
  return true;
}

export async function uploadFile(
  file: File,
  folder: UploadFolder
): Promise<StoredFileResult> {
  const allowed = getAllowedMap(folder);
  const ext = allowed[file.type];
  if (!ext) {
    throw new Error(
      `Unsupported file type (${file.type || "unknown"}) for ${folder}. Allowed: ${Object.values(
        allowed
      ).join(", ")}`
    );
  }
  if (file.size <= 0 || file.size > MAX_SIZES[folder]) {
    throw new Error(
      `File size must be between 1 byte and ${Math.round(
        MAX_SIZES[folder] / (1024 * 1024)
      )} MB.`
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!validateMagicBytes(folder, buffer, file.type)) {
    throw new Error("File contents do not match the declared file type.");
  }

  const safeBase = sanitizeBaseName(file.name);
  const uniqueName = `${safeBase}-${crypto.randomUUID().slice(0, 12)}${ext}`;
  const storageKey = `${folder}/${uniqueName}`;
  const provider = resolveProvider();

  if (provider === "supabase") {
    const baseUrl = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const bucket = process.env.SUPABASE_STORAGE_BUCKET!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const res = await fetch(`${baseUrl}/storage/v1/object/${bucket}/${storageKey}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": file.type,
        "x-upsert": "true",
      },
      body: new Uint8Array(buffer),
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Supabase Storage upload failed: ${txt.slice(0, 200)}`);
    }
    return {
      storageKey,
      publicUrl: `${baseUrl}/storage/v1/object/public/${bucket}/${storageKey}`,
      provider: "supabase",
      mimeType: file.type,
      sizeBytes: file.size,
      originalName: file.name,
    };
  }

  if (provider === "cloudinary") {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME!;
    const apiKey = process.env.CLOUDINARY_API_KEY!;
    const apiSecret = process.env.CLOUDINARY_API_SECRET!;
    const baseFolder = process.env.CLOUDINARY_FOLDER || "portfolio";
    const cloudFolder = `${baseFolder}/${folder}`;
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const publicId = `${safeBase}-${crypto.randomUUID().slice(0, 10)}`;
    const sigPayload = `folder=${cloudFolder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(sigPayload).digest("hex");

    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(buffer)], { type: file.type }), uniqueName);
    form.append("api_key", apiKey);
    form.append("timestamp", timestamp);
    form.append("folder", cloudFolder);
    form.append("public_id", publicId);
    form.append("signature", signature);

    const resourceType =
      folder === "videos" ? "video" : folder === "cv" ? "raw" : "image";
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      { method: "POST", body: form }
    );
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Cloudinary upload failed: ${txt.slice(0, 200)}`);
    }
    const json = (await res.json()) as { public_id: string; secure_url: string };
    return {
      storageKey: `${resourceType}:${json.public_id}`,
      publicUrl: json.secure_url,
      provider: "cloudinary",
      mimeType: file.type,
      sizeBytes: file.size,
      originalName: file.name,
    };
  }

  // Local persistent disk storage served cleanly via /api/files/[...path]
  const root = getLocalStorageRoot();
  const targetDir = path.join(root, folder);
  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.resolve(targetDir, uniqueName);
  if (!targetPath.startsWith(path.resolve(root) + path.sep)) {
    throw new Error("Invalid storage path.");
  }
  await fs.writeFile(targetPath, buffer);

  return {
    storageKey,
    publicUrl: `/api/files/${storageKey}`,
    provider: "local",
    mimeType: file.type,
    sizeBytes: file.size,
    originalName: file.name,
  };
}

export async function deleteStoredFile(
  storageKey?: string | null,
  provider?: string | null
): Promise<void> {
  if (!storageKey) return;
  try {
    if (provider === "local" || !provider) {
      const root = path.resolve(getLocalStorageRoot());
      const resolved = path.resolve(root, storageKey);
      if (!resolved.startsWith(root + path.sep)) return;
      await fs.unlink(resolved).catch(() => {});
      return;
    }
    if (
      provider === "supabase" &&
      process.env.SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.SUPABASE_STORAGE_BUCKET
    ) {
      const baseUrl = process.env.SUPABASE_URL.replace(/\/$/, "");
      const bucket = process.env.SUPABASE_STORAGE_BUCKET;
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      await fetch(`${baseUrl}/storage/v1/object/${bucket}/${storageKey}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
        },
      });
      return;
    }
    if (
      provider === "cloudinary" &&
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      const [resourceType, ...rest] = storageKey.split(":");
      const publicId = rest.join(":");
      if (!publicId) return;
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const sig = crypto
        .createHash("sha1")
        .update(`public_id=${publicId}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`)
        .digest("hex");
      const form = new FormData();
      form.append("public_id", publicId);
      form.append("api_key", process.env.CLOUDINARY_API_KEY);
      form.append("timestamp", timestamp);
      form.append("signature", sig);
      await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/${resourceType || "image"}/destroy`,
        { method: "POST", body: form }
      );
    }
  } catch {
    // Non-fatal storage cleanup error
  }
}
