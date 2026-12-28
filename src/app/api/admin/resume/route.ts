import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadFile } from "@/lib/storage";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const resumes = await prisma.resumeFile.findMany({
    orderBy: [{ isActive: "desc" }, { uploadedAt: "desc" }],
  });
  return NextResponse.json({ resumes });
}

export async function POST(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const title = String(formData.get("title") || "").trim().slice(0, 160);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please attach a PDF resume file." }, { status: 400 });
  }

  try {
    const stored = await uploadFile(file, "cv");
    const resume = await prisma.$transaction(async (tx) => {
      await tx.resumeFile.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });
      return tx.resumeFile.create({
        data: {
          title: title || file.name.replace(/\.pdf$/i, ""),
          originalName: stored.originalName,
          storageKey: stored.storageKey,
          publicUrl: stored.provider === "local" ? "/api/resume/download" : stored.publicUrl,
          provider: stored.provider,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
          isActive: true,
        },
      });
    });

    await logActivity("UPLOAD", "RESUME", `Uploaded and activated CV "${resume.originalName}".`, resume.id);
    revalidatePath("/");
    revalidatePath("/admin/resume");
    return NextResponse.json({ resume }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Resume upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
