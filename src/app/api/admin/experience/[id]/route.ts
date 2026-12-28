import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { experienceSchema } from "@/lib/validators";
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
  const parsed = experienceSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update fields." },
      { status: 400 }
    );
  }
  try {
    const experience = await prisma.experience.update({ where: { id }, data: parsed.data });
    await logActivity("UPDATE", "EXPERIENCE", `Updated experience "${experience.company}".`, experience.id);
    revalidatePath("/");
    revalidatePath("/admin/experience");
    return NextResponse.json({ experience });
  } catch {
    return NextResponse.json({ error: "Experience not found." }, { status: 404 });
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
    const deleted = await prisma.experience.delete({ where: { id } });
    await logActivity("DELETE", "EXPERIENCE", `Deleted experience "${deleted.company}".`, id);
    revalidatePath("/");
    revalidatePath("/admin/experience");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Experience not found." }, { status: 404 });
  }
}
