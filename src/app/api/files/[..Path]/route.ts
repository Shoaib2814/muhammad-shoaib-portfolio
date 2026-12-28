import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getLocalStorageRoot } from "@/lib/storage";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".pdf": "application/pdf",
};

export async function GET(
  req: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!segments || segments.length === 0 || segments.length > 3) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const allowedFolders = new Set(["images", "videos", "cv"]);
  if (!allowedFolders.has(segments[0])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  for (const seg of segments) {
    if (!seg || seg.includes("..") || seg.includes("\\") || seg.includes("\0")) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    }
  }

  const root = path.resolve(getLocalStorageRoot());
  const filePath = path.resolve(root, ...segments);
  if (!filePath.startsWith(root + path.sep)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 403 });
  }

  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const range = req.headers.get("range");
    if (range && contentType.startsWith("video/")) {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      const start = match ? Number(match[1]) : 0;
      const end = match && match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
      if (start >= stat.size || start > end) {
        return new NextResponse(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${stat.size}` },
        });
      }
      const fh = await fs.open(filePath, "r");
      try {
        const chunkLen = end - start + 1;
        const buf = Buffer.alloc(chunkLen);
        await fh.read(buf, 0, chunkLen, start);
        return new NextResponse(new Uint8Array(buf), {
          status: 206,
          headers: {
            "Content-Type": contentType,
            "Content-Length": String(chunkLen),
            "Content-Range": `bytes ${start}-${end}/${stat.size}`,
            "Accept-Ranges": "bytes",
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      } finally {
        await fh.close();
      }
    }

    const fileBuf = await fs.readFile(filePath);
    return new NextResponse(new Uint8Array(fileBuf), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(stat.size),
        "Accept-Ranges": contentType.startsWith("video/") ? "bytes" : "none",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control":
          segments[0] === "cv" ? "no-cache" : "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}

