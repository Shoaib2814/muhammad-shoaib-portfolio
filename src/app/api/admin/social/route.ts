import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { socialLinkSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const links = await prisma.socialLink.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ links });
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
  const parsed = socialLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid social link fields." },
      { status: 400 }
    );
  }
  const key = parsed.data.platform.toLowerCase().replace(/[^a-z0-9-_]/g, "");
  try {
    const link = await prisma.socialLink.create({
      data: {
        ...parsed.data,
        platform: key || parsed.data.platform.toLowerCase(),
        handle: parsed.data.handle ?? null,
      },
    });
    await logActivity("CREATE", "SOCIAL", `Added social link "${link.label}".`, link.id);
    revalidatePath("/");
    revalidatePath("/admin/social");
    return NextResponse.json({ link }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "A social link with this platform key already exists." },
      { status: 409 }
    );
  }
}
