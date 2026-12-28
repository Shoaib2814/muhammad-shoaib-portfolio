import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdminApi(req);
  if (error) return error;
  const profile = await prisma.profileSetting.findUnique({ where: { id: "owner" } });
  return NextResponse.json({ profile });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireAdminApi(req);
  if (error) return error;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const parsed = profileSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile fields." },
      { status: 400 }
    );
  }
  const profile = await prisma.profileSetting.update({
    where: { id: "owner" },
    data: {
      ...(parsed.data.fullName !== undefined && { fullName: parsed.data.fullName }),
      ...(parsed.data.displayFirst !== undefined && { displayFirst: parsed.data.displayFirst }),
      ...(parsed.data.displayMiddle !== undefined && { displayMiddle: parsed.data.displayMiddle }),
      ...(parsed.data.displayLast !== undefined && { displayLast: parsed.data.displayLast }),
      ...(parsed.data.shortMonogram !== undefined && { shortMonogram: parsed.data.shortMonogram }),
      ...(parsed.data.eyebrow !== undefined && { eyebrow: parsed.data.eyebrow }),
      ...(parsed.data.roleLine !== undefined && { roleLine: parsed.data.roleLine }),
      ...(parsed.data.tagline !== undefined && { tagline: parsed.data.tagline }),
      ...(parsed.data.heroQuote !== undefined && { heroQuote: parsed.data.heroQuote }),
      ...(parsed.data.bio !== undefined && { bio: parsed.data.bio }),
      ...(parsed.data.careerObjective !== undefined && { careerObjective: parsed.data.careerObjective }),
      ...(parsed.data.specialization !== undefined && { specialization: parsed.data.specialization }),
      ...(parsed.data.availability !== undefined && { availability: parsed.data.availability }),
      ...(parsed.data.targetRoles !== undefined && { targetRoles: parsed.data.targetRoles }),
      ...(parsed.data.location !== undefined && { location: parsed.data.location }),
      ...(parsed.data.email !== undefined && { email: parsed.data.email }),
      ...(parsed.data.phone !== undefined && { phone: parsed.data.phone }),
      ...(parsed.data.graduationYear !== undefined && { graduationYear: parsed.data.graduationYear }),
      ...(parsed.data.portraitUrl !== undefined && { portraitUrl: parsed.data.portraitUrl }),
      ...(parsed.data.avatarUrl !== undefined && { avatarUrl: parsed.data.avatarUrl }),
      ...(parsed.data.sectorCards !== undefined && { sectorCards: parsed.data.sectorCards }),
      ...(parsed.data.strengths !== undefined && { strengths: parsed.data.strengths }),
    },
  });

  if (parsed.data.avatarUrl && user) {
    await prisma.adminUser
      .update({ where: { id: user.id }, data: { avatarUrl: parsed.data.avatarUrl } })
      .catch(() => {});
  }

  await logActivity("UPDATE", "PROFILE", "Updated public profile settings.");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/profile");
  return NextResponse.json({ profile });
}
