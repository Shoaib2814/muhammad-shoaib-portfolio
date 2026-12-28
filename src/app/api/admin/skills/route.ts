import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { skillSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;

  const skills = await prisma.skill.findMany({
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ skills });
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

  const parsed = skillSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid skill fields." },
      { status: 400 }
    );
  }

  const skill = await prisma.skill.create({
    data: {
      ...parsed.data,
      description: parsed.data.description ?? null,
    },
  });

  await logActivity("CREATE", "SKILL", `Added skill "${skill.name}".`, skill.id);
  revalidatePath("/");
  revalidatePath("/admin/skills");
  return NextResponse.json({ skill }, { status: 201 });
}
