import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1).max(200),
});

export async function POST(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "orderedIds array is required." }, { status: 400 });
  }

  await prisma.$transaction(
    parsed.data.orderedIds.map((id, index) =>
      prisma.project.update({
        where: { id },
        data: { sortOrder: index + 1 },
      })
    )
  );

  await logActivity("REORDER", "PROJECT", "Updated project showcase display ordering.");
  revalidatePath("/");
  revalidatePath("/admin/projects");
  return NextResponse.json({ ok: true });
}
