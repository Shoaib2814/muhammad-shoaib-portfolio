import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;

  const projects = await prisma.project.findMany({
    include: {
      images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ projects });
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

  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid project fields." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const baseSlug = slugify(data.slug || data.title) || `project-${Date.now()}`;
  const existing = await prisma.project.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const coverImg = data.images?.find((i) => i.isCover)?.url || data.thumbnailUrl;

  const project = await prisma.project.create({
    data: {
      slug,
      title: data.title,
      subtitle: data.subtitle,
      category: data.category,
      shortDesc: data.shortDesc,
      problem: data.problem ?? null,
      solution: data.solution ?? null,
      architecture: data.architecture ?? null,
      impact: data.impact ?? null,
      role: data.role,
      period: data.period,
      techStack: data.techStack,
      thumbnailUrl: coverImg,
      liveUrl: data.liveUrl ?? null,
      githubUrl: data.githubUrl ?? null,
      isFeatured: data.isFeatured,
      status: data.status,
      sortOrder: data.sortOrder,
      images: data.images?.length
        ? {
            create: data.images.map((img, idx) => ({
              url: img.url,
              alt: img.alt,
              caption: img.caption ?? null,
              isCover: img.isCover || idx === 0 && !data.images!.some((x) => x.isCover),
              sortOrder: img.sortOrder ?? idx,
            })),
          }
        : undefined,
    },
    include: { images: true },
  });

  await logActivity("CREATE", "PROJECT", `Created project "${project.title}".`, project.id);
  revalidatePath("/");
  revalidatePath("/admin/projects");
  return NextResponse.json({ project }, { status: 201 });
}
