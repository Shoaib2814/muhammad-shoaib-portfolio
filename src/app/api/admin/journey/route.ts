import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { journeySchema } from "@/lib/validators";
import { getYouTubeThumbnailUrl } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const posts = await prisma.journeyPost.findMany({
    orderBy: [{ sortOrder: "asc" }, { sortDate: "desc" }],
  });
  return NextResponse.json({ posts });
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
  const parsed = journeySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid journey post fields." },
      { status: 400 }
    );
  }
  const data = parsed.data;
  const autoThumb =
    data.thumbnailUrl ||
    (data.mediaType === "YOUTUBE" && data.mediaUrl
      ? getYouTubeThumbnailUrl(data.mediaUrl)
      : data.mediaType === "IMAGE"
      ? data.mediaUrl
      : null);

  const post = await prisma.journeyPost.create({
    data: {
      title: data.title,
      category: data.category,
      dateLabel: data.dateLabel,
      sortDate: data.sortDate ? new Date(data.sortDate) : new Date(),
      summary: data.summary,
      content: data.content,
      location: data.location ?? null,
      mediaType: data.mediaType,
      mediaUrl: data.mediaUrl ?? null,
      thumbnailUrl: autoThumb ?? null,
      status: data.status,
      sortOrder: data.sortOrder,
    },
  });

  await logActivity("CREATE", "JOURNEY", `Added journey post "${post.title}".`, post.id);
  revalidatePath("/");
  revalidatePath("/admin/journey");
  return NextResponse.json({ post }, { status: 201 });
}
