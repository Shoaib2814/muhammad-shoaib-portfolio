import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const { id } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: { images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] } },
  });
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }
  return NextResponse.json({ project });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const { id } = await context.params;

  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = projectSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update fields." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  let nextSlug = existing.slug;
  if (data.slug && slugify(data.slug) !== existing.slug) {
    const candidate = slugify(data.slug);
    const conflict = await prisma.project.findFirst({
      where: { slug: candidate, id: { not: id } },
    });
    nextSlug = conflict ? `${candidate}-${Date.now().toString().slice(-4)}` : candidate;
  }

  const coverFromImages = data.images?.find((i) => i.isCover)?.url;

  const updated = await prisma.$transaction(async (tx) => {
    if (data.images) {
      await tx.projectImage.deleteMany({ where: { projectId: id } });
      if (data.images.length > 0) {
        await tx.projectImage.createMany({
          data: data.images.map((img, idx) => ({
            projectId: id,
            url: img.url,
            alt: img.alt,
            caption: img.caption ?? null,
            isCover: img.isCover,
            sortOrder: img.sortOrder ?? idx,
          })),
        });
      }
    }

    return tx.project.update({
      where: { id },
      data: {
        slug: nextSlug,
        ...(data.title !== undefined && { title: data.title }),
        ...(data.subtitle !== undefined && { subtitle: data.subtitle }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.shortDesc !== undefined && { shortDesc: data.shortDesc }),
        ...(data.problem !== undefined && { problem: data.problem }),
        ...(data.solution !== undefined && { solution: data.solution }),
        ...(data.architecture !== undefined && { architecture: data.architecture }),
        ...(data.impact !== undefined && { impact: data.impact }),
        ...(data.role !== undefined && { role: data.role }),
        ...(data.period !== undefined && { period: data.period }),
        ...(data.techStack !== undefined && { techStack: data.techStack }),
        ...((coverFromImages || data.thumbnailUrl !== undefined) && {
          thumbnailUrl: coverFromImages || data.thumbnailUrl,
        }),
        ...(data.liveUrl !== undefined && { liveUrl: data.liveUrl }),
        ...(data.githubUrl !== undefined && { githubUrl: data.githubUrl }),
        ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      },
      include: { images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] } },
    });
  });

  await logActivity("UPDATE", "PROJECT", `Updated project "${updated.title}".`, updated.id);
  revalidatePath("/");
  revalidatePath("/admin/projects");
  return NextResponse.json({ project: updated });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const { id } = await context.params;

  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  await prisma.project.delete({ where: { id } });
  await logActivity("DELETE", "PROJECT", `Deleted project "${existing.title}".`, id);
  revalidatePath("/");
  revalidatePath("/admin/projects");
  return NextResponse.json({ ok: true });
}
