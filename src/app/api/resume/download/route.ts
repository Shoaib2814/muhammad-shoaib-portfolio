import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getLocalStorageRoot } from "@/lib/storage";

export async function GET() {
  const active = await prisma.resumeFile.findFirst({
    where: { isActive: true },
    orderBy: { uploadedAt: "desc" },
  });

  if (!active) {
    return NextResponse.json(
      { error: "No active resume is currently uploaded." },
      { status: 404 }
    );
  }

  const safeDownloadName = active.originalName.replace(/[^a-zA-Z0-9._-]/g, "-") || "resume.pdf";

  if (active.provider !== "local" && active.publicUrl.startsWith("http")) {
    return NextResponse.redirect(active.publicUrl, 302);
  }

  const root = path.resolve(getLocalStorageRoot());
  const filePath = path.resolve(root, active.storageKey);
  if (!filePath.startsWith(root + path.sep)) {
    return NextResponse.json({ error: "Invalid resume file path." }, { status: 400 });
  }

  try {
    const buf = await fs.readFile(filePath);
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeDownloadName}"`,
        "Content-Length": String(buf.length),
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Resume file missing from storage." }, { status: 404 });
  }
}
