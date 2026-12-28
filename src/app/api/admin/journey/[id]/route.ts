import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { journeySchema } from "@/lib/validators";
import { getYouTubeThumbnailUrl } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const parsed = journeySchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid journey update." },
      { status: 400 }
    );
  }
  const data = parsed.data;
  const autoThumb =
    data.thumbnailUrl !== undefined
      ? data.thumbnailUrl
      : data.mediaType === "YOUTUBE" && data.mediaUrl
      ? getYouTubeThumbnailUrl(data.mediaUrl)
      : undefined;

  try {
    const post = await prisma.journeyPost.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.dateLabel !== undefined && { dateLabel: data.dateLabel }),
        ...(data.sortDate !== undefined && { sortDate: new Date(data.sortDate) }),
        ...(data.summary !== undefined && { summary: data.summary }),
        ...(data.content !== undefined && { content: data.content }),
        ...(data.location !== undefined && { location: data.location }),
        ...(data.mediaType !== undefined && { mediaType: data.mediaType }),
        ...(data.mediaUrl !== undefined && { mediaUrl: data.mediaUrl }),
        ...(autoThumb !== undefined && { thumbnailUrl: autoThumb }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      },
    });
    await logActivity("UPDATE", "JOURNEY", `Updated journey post "${post.title}".`, post.id);
    revalidatePath("/");
    revalidatePath("/admin/journey");
    return NextResponse.json({ post });
  } catch {
    return NextResponse.json({ error: "Journey post not found." }, { status: 404 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const { id } = await context.params;
  try {
    const deleted = await prisma.journeyPost.delete({ where: { id } });
    await logActivity("DELETE", "JOURNEY", `Deleted journey post "${deleted.title}".`, id);
    revalidatePath("/");
    revalidatePath("/admin/journey");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Journey post not found." }, { status: 404 });
  }
}
