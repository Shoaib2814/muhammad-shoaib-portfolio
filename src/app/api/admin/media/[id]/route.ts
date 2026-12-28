import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mediaSchema } from "@/lib/validators";
import { deleteStoredFile } from "@/lib/storage";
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
  const parsed = mediaSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid media update." },
      { status: 400 }
    );
  }
  try {
    const mediaItem = await prisma.mediaItem.update({
      where: { id },
      data: parsed.data,
    });
    await logActivity("UPDATE", "MEDIA", `Updated media "${mediaItem.title}".`, mediaItem.id);
    revalidatePath("/");
    revalidatePath("/admin/media");
    return NextResponse.json({ mediaItem });
  } catch {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const { id } = await context.params;
  const existing = await prisma.mediaItem.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }
  await prisma.mediaItem.delete({ where: { id } });
  if (existing.storageKey) {
    await deleteStoredFile(existing.storageKey, existing.provider);
  }
  await logActivity("DELETE", "MEDIA", `Deleted media "${existing.title}".`, id);
  revalidatePath("/");
  revalidatePath("/admin/media");
  return NextResponse.json({ ok: true });
}
