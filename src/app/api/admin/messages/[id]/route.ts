import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

const patchSchema = z.object({ isRead: z.boolean() });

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
    return NextResponse.json({ error: "isRead boolean is required." }, { status: 400 });
  }
  try {
    const message = await prisma.contactMessage.update({
      where: { id },
      data: { isRead: parsed.data.isRead },
    });
    revalidatePath("/admin");
    revalidatePath("/admin/messages");
    return NextResponse.json({ message });
  } catch {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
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
    const deleted = await prisma.contactMessage.delete({ where: { id } });
    await logActivity("DELETE", "MESSAGE", `Deleted message from ${deleted.name}.`, id);
    revalidatePath("/admin");
    revalidatePath("/admin/messages");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }
}
