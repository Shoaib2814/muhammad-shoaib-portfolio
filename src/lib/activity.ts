import { prisma } from "./prisma";

export async function logActivity(
  action: string,
  entityType: string,
  description: string,
  entityId?: string
) {
  try {
    await prisma.activityLog.create({
      data: {
        action,
        entityType,
        entityId: entityId ?? null,
        description,
      },
    });
  } catch {
    // Do not break primary mutation if logging fails
  }
}
