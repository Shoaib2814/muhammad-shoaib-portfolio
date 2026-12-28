import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { certificationSchema } from "@/lib/validators";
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
  const parsed = certificationSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid certification update." },
      { status: 400 }
    );
  }
  try {
    const certification = await prisma.certification.update({ where: { id }, data: parsed.data });
    await logActivity("UPDATE", "CERTIFICATION", `Updated certification "${certification.title}".`, certification.id);
    revalidatePath("/");
    revalidatePath("/admin/certifications");
    return NextResponse.json({ certification });
  } catch {
    return NextResponse.json({ error: "Certification not found." }, { status: 404 });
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
    const deleted = await prisma.certification.delete({ where: { id } });
    await logActivity("DELETE", "CERTIFICATION", `Deleted certification "${deleted.title}".`, id);
    revalidatePath("/");
    revalidatePath("/admin/certifications");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Certification not found." }, { status: 404 });
  }
}
