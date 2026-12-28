import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { certificationSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const certifications = await prisma.certification.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ certifications });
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
  const parsed = certificationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid certification fields." },
      { status: 400 }
    );
  }
  const certification = await prisma.certification.create({
    data: {
      ...parsed.data,
      badgeLabel: parsed.data.badgeLabel ?? null,
      description: parsed.data.description ?? null,
      credentialUrl: parsed.data.credentialUrl ?? null,
      credentialId: parsed.data.credentialId ?? null,
    },
  });
  await logActivity("CREATE", "CERTIFICATION", `Added certification "${certification.title}".`, certification.id);
  revalidatePath("/");
  revalidatePath("/admin/certifications");
  return NextResponse.json({ certification }, { status: 201 });
}
