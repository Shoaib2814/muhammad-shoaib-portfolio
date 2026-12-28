import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteStoredFile } from "@/lib/storage";
import { logActivity } from "@/lib/activity";

const patchSchema = z.object({
  isActive: z.boolean().optional(),
  title: z.string().trim().min(2).max(160).optional(),
});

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

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const existing = await prisma.resumeFile.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (parsed.data.isActive) {
      await tx.resumeFile.updateMany({ data: { isActive: false } });
    }
    return tx.resumeFile.update({
      where: { id },
      data: {
        ...(parsed.data.isActive !== undefined && { isActive: parsed.data.isActive }),
        ...(parsed.data.title !== undefined && { title: parsed.data.title }),
      },
    });
  });

  await logActivity("UPDATE", "RESUME", `Updated resume "${updated.originalName}".`, updated.id);
  revalidatePath("/");
  revalidatePath("/admin/resume");
  return NextResponse.json({ resume: updated });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const { id } = await context.params;

  const existing = await prisma.resumeFile.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }
  if (existing.isActive) {
    return NextResponse.json(
      { error: "Upload or activate another CV before deleting the currently active resume." },
      { status: 400 }
    );
  }

  await prisma.resumeFile.delete({ where: { id } });
  await deleteStoredFile(existing.storageKey, existing.provider);
  await logActivity("DELETE", "RESUME", `Deleted archived resume "${existing.originalName}".`, id);
  revalidatePath("/admin/resume");
  return NextResponse.json({ ok: true });
}
