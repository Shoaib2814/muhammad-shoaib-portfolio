import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mediaSchema } from "@/lib/validators";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const items = await prisma.mediaItem.findMany({
    include: {
      project: { select: { id: true, title: true } },
      journeyPost: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ media: items });
}

export async function POST(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const parsed = mediaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid media fields." },
      { status: 400 }
    );
  }
  const data = parsed.data;
  if (data.kind === "YOUTUBE" && !extractYouTubeId(data.url)) {
    return NextResponse.json(
      { error: "Please provide a valid YouTube video URL." },
      { status: 400 }
    );
  }

  const item = await prisma.mediaItem.create({
    data: {
      title: data.title,
      alt: data.alt,
      caption: data.caption ?? null,
      kind: data.kind,
      category: data.category,
      url: data.url,
      thumbnailUrl:
        data.thumbnailUrl ||
        (data.kind === "YOUTUBE" ? getYouTubeThumbnailUrl(data.url) : data.kind === "IMAGE" ? data.url : null),
      provider: data.kind === "YOUTUBE" ? "youtube" : "external",
      projectId: data.projectId || null,
      journeyPostId: data.journeyPostId || null,
    },
  });
  await logActivity("CREATE", "MEDIA", `Added ${data.kind.toLowerCase()} "${item.title}".`, item.id);
  revalidatePath("/");
  revalidatePath("/admin/media");
  return NextResponse.json({ mediaItem: item }, { status: 201 });
}
