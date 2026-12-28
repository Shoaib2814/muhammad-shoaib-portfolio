import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { socialLinkSchema } from "@/lib/validators";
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
  const parsed = socialLinkSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid social link update." },
      { status: 400 }
    );
  }
  try {
    const link = await prisma.socialLink.update({ where: { id }, data: parsed.data });
    await logActivity("UPDATE", "SOCIAL", `Updated social link "${link.label}".`, link.id);
    revalidatePath("/");
    revalidatePath("/admin/social");
    return NextResponse.json({ link });
  } catch {
    return NextResponse.json({ error: "Social link not found." }, { status: 404 });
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
    const deleted = await prisma.socialLink.delete({ where: { id } });
    await logActivity("DELETE", "SOCIAL", `Deleted social link "${deleted.label}".`, id);
    revalidatePath("/");
    revalidatePath("/admin/social");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Social link not found." }, { status: 404 });
  }
}
