import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { educationSchema } from "@/lib/validators";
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
  const parsed = educationSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid education update." },
      { status: 400 }
    );
  }
  try {
    const education = await prisma.education.update({ where: { id }, data: parsed.data });
    await logActivity("UPDATE", "EDUCATION", `Updated education "${education.degree}".`, education.id);
    revalidatePath("/");
    revalidatePath("/admin/education");
    return NextResponse.json({ education });
  } catch {
    return NextResponse.json({ error: "Education record not found." }, { status: 404 });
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
    const deleted = await prisma.education.delete({ where: { id } });
    await logActivity("DELETE", "EDUCATION", `Deleted education "${deleted.degree}".`, id);
    revalidatePath("/");
    revalidatePath("/admin/education");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Education record not found." }, { status: 404 });
  }
}
