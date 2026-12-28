import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { educationSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const educations = await prisma.education.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ educations });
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
  const parsed = educationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid education fields." },
      { status: 400 }
    );
  }
  const education = await prisma.education.create({
    data: {
      ...parsed.data,
      grade: parsed.data.grade ?? null,
      description: parsed.data.description ?? null,
    },
  });
  await logActivity("CREATE", "EDUCATION", `Added education "${education.degree}".`, education.id);
  revalidatePath("/");
  revalidatePath("/admin/education");
  return NextResponse.json({ education }, { status: 201 });
}
