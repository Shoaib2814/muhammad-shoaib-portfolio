import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { experienceSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const items = await prisma.experience.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ experiences: items });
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
  const parsed = experienceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid experience fields." },
      { status: 400 }
    );
  }
  const experience = await prisma.experience.create({ data: parsed.data });
  await logActivity("CREATE", "EXPERIENCE", `Added experience "${experience.company}".`, experience.id);
  revalidatePath("/");
  revalidatePath("/admin/experience");
  return NextResponse.json({ experience }, { status: 201 });
}
