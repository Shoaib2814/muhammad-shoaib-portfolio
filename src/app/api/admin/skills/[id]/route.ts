import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { skillSchema } from "@/lib/validators";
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

  const parsed = skillSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid skill update." },
      { status: 400 }
    );
  }

  try {
    const skill = await prisma.skill.update({
      where: { id },
      data: parsed.data,
    });
    await logActivity("UPDATE", "SKILL", `Updated skill "${skill.name}".`, skill.id);
    revalidatePath("/");
    revalidatePath("/admin/skills");
    return NextResponse.json({ skill });
  } catch {
    return NextResponse.json({ error: "Skill not found." }, { status: 404 });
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
    const deleted = await prisma.skill.delete({ where: { id } });
    await logActivity("DELETE", "SKILL", `Deleted skill "${deleted.name}".`, id);
    revalidatePath("/");
    revalidatePath("/admin/skills");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Skill not found." }, { status: 404 });
  }
}
