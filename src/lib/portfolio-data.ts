import { prisma } from "./prisma";

export interface SectorCard {
  title: string;
  description: string;
}

export interface StrengthItem {
  title: string;
  description: string;
}

export async function getPublicPortfolioData() {
  const [
    profile,
    socialLinks,
    projects,
    skills,
    experiences,
    educations,
    certifications,
    journeyPosts,
    activeResume,
    mediaCount,
  ] = await Promise.all([
    prisma.profileSetting.findUnique({ where: { id: "owner" } }),
    prisma.socialLink.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.project.findMany({
      where: { status: "PUBLISHED" },
      include: {
        images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
      },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.skill.findMany({
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.experience.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.education.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.certification.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.journeyPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { sortDate: "desc" }],
    }),
    prisma.resumeFile.findFirst({
      where: { isActive: true },
      orderBy: { uploadedAt: "desc" },
    }),
    prisma.mediaItem.count(),
  ]);

  const safeProfile = profile
    ? {
        ...profile,
        sectorCards: Array.isArray(profile.sectorCards)
          ? (profile.sectorCards as unknown as SectorCard[])
          : [],
        strengths: Array.isArray(profile.strengths)
          ? (profile.strengths as unknown as StrengthItem[])
          : [],
      }
    : null;

  return {
    profile: safeProfile,
    socialLinks,
    projects,
    skills,
    experiences,
    educations,
    certifications,
    journeyPosts,
    hasActiveResume: Boolean(activeResume),
    activeResumeName: activeResume?.originalName ?? null,
    stats: {
      featuredProjects: projects.filter((p) => p.isFeatured).length,
      totalProjects: projects.length,
      totalSkills: skills.length,
      totalJourney: journeyPosts.length,
      totalMedia: mediaCount,
    },
  };
}

export async function getAdminDashboardData() {
  const [
    totalProjects,
    publishedProjects,
    draftProjects,
    featuredProjects,
    totalSkills,
    totalExperiences,
    totalEducations,
    totalCertifications,
    totalJourney,
    totalMedia,
    unreadMessages,
    totalMessages,
    skillsByCategoryRaw,
    recentMessages,
    recentActivity,
    recentProjects,
    profile,
    activeResume,
    messageDates,
    activityDates,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { status: "PUBLISHED" } }),
    prisma.project.count({ where: { status: "DRAFT" } }),
    prisma.project.count({ where: { isFeatured: true } }),
    prisma.skill.count(),
    prisma.experience.count(),
    prisma.education.count(),
    prisma.certification.count(),
    prisma.journeyPost.count(),
    prisma.mediaItem.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.contactMessage.count(),
    prisma.skill.groupBy({
      by: ["category"],
      _count: { id: true },
    }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.project.findMany({
      orderBy: [{ updatedAt: "desc" }],
      take: 6,
      select: {
        id: true,
        title: true,
        category: true,
        techStack: true,
        status: true,
        isFeatured: true,
        thumbnailUrl: true,
        updatedAt: true,
        sortOrder: true,
      },
    }),
    prisma.profileSetting.findUnique({
      where: { id: "owner" },
      select: { fullName: true, avatarUrl: true, shortMonogram: true },
    }),
    prisma.resumeFile.findFirst({
      where: { isActive: true },
      orderBy: { uploadedAt: "desc" },
    }),
    prisma.contactMessage.findMany({
      where: {
        createdAt: { gte: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
      },
      select: { createdAt: true },
    }),
    prisma.activityLog.findMany({
      where: {
        createdAt: { gte: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
      },
      select: { createdAt: true },
    }),
  ]);

  const categoryLabels: Record<string, string> = {
    LANGUAGES_BACKEND: "Backend",
    FRONTEND_MOBILE: "Frontend",
    AI_ML_CV: "AI & CV",
    CYBERSECURITY: "Security",
    HARDWARE_IOT_TOOLS: "IoT & Tools",
  };

  const skillsDistribution = Object.entries(categoryLabels).map(
    ([category, label]) => {
      const hit = skillsByCategoryRaw.find((row) => row.category === category);
      return { name: label, count: hit?._count.id ?? 0 };
    }
  );

  // Build real 7-day timeline from actual DB timestamps (never fabricated)
  const dailySeries: { day: string; activities: number; messages: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    dailySeries.push({
      day: label,
      activities: activityDates.filter(
        (row) => row.createdAt >= d && row.createdAt < next
      ).length,
      messages: messageDates.filter(
        (row) => row.createdAt >= d && row.createdAt < next
      ).length,
    });
  }

  return {
    counts: {
      totalProjects,
      publishedProjects,
      draftProjects,
      featuredProjects,
      totalSkills,
      totalExperiences,
      totalEducations,
      totalCertifications,
      totalJourney,
      totalMedia,
      unreadMessages,
      totalMessages,
    },
    skillsDistribution,
    dailySeries,
    recentMessages,
    recentActivity,
    recentProjects,
    profile,
    activeResume,
  };
}

export type PublicPortfolioData = Awaited<ReturnType<typeof getPublicPortfolioData>>;
export type AdminDashboardData = Awaited<ReturnType<typeof getAdminDashboardData>>;
