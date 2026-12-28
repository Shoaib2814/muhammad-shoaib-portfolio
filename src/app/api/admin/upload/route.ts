import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { uploadFile, type UploadFolder } from "@/lib/storage";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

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
  const folderRaw = String(formData.get("folder") || "images");
  const registerMedia = String(formData.get("registerMedia") || "false") === "true";
  const category = String(formData.get("category") || "Uploads").slice(0, 80);
  const title = String(formData.get("title") || "").trim().slice(0, 160);
  const alt = String(formData.get("alt") || "").trim().slice(0, 200);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!["images", "videos", "cv"].includes(folderRaw)) {
    return NextResponse.json({ error: "Invalid upload folder." }, { status: 400 });
  }

  try {
    const stored = await uploadFile(file, folderRaw as UploadFolder);

    let mediaItem = null;
    if (registerMedia && (folderRaw === "images" || folderRaw === "videos")) {
      const displayTitle =
        title ||
        stored.originalName.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() ||
        "Uploaded Media";
      mediaItem = await prisma.mediaItem.create({
        data: {
          title: displayTitle,
          alt: alt || displayTitle,
          kind: folderRaw === "videos" ? "VIDEO" : "IMAGE",
          category,
          url: stored.publicUrl,
          thumbnailUrl: folderRaw === "images" ? stored.publicUrl : null,
          storageKey: stored.storageKey,
          provider: stored.provider,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
        },
      });
      await logActivity(
        "UPLOAD",
        "MEDIA",
        `Uploaded ${folderRaw === "videos" ? "video" : "image"} "${displayTitle}".`,
        mediaItem.id
      );
      revalidatePath("/");
    }

    return NextResponse.json({ file: stored, mediaItem }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
