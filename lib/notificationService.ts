import prisma from "@/lib/prisma";

export type NotificationType =
  | "ALERT"
  | "RENT_PENDING"
  | "COMPLAINT"
  | "VISITOR"
  | "TENANT"
  | "SYSTEM"
  | "LEAD"
  | "HIGHLIGHT";

export interface CreateNotificationInput {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
}

/**
 * Creates a notification for a specific user ID
 */
export async function createNotification(input: CreateNotificationInput) {
  try {
    return await prisma.notification.create({
      data: {
        userId: input.userId,
        title: input.title,
        message: input.message,
        type: input.type,
      },
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
    return null;
  }
}

/**
 * Creates a notification for all Super Admins in the platform
 */
export async function notifySuperAdmins(
  title: string,
  message: string,
  type: NotificationType = "ALERT"
) {
  try {
    const superAdmins = await prisma.user.findMany({
      where: {
        role: "SUPER_ADMIN",
        status: "ACTIVE",
      },
      select: { id: true },
    });

    if (superAdmins.length === 0) return;

    return await prisma.notification.createMany({
      data: superAdmins.map((admin) => ({
        userId: admin.id,
        title,
        message,
        type,
      })),
    });
  } catch (error) {
    console.error("Failed to notify super admins:", error);
    return null;
  }
}

/**
 * Creates a notification for the Owner and Manager(s) of a specific PG property
 */
export async function notifyPgOwners(
  pgId: string,
  title: string,
  message: string,
  type: NotificationType
) {
  try {
    const pg = await prisma.pG.findUnique({
      where: { id: pgId },
      select: { ownerId: true, managerId: true },
    });

    if (!pg) return;

    const userIds = [pg.ownerId, pg.managerId].filter(Boolean) as string[];
    const uniqueUserIds = Array.from(new Set(userIds));

    if (uniqueUserIds.length === 0) return;

    return await prisma.notification.createMany({
      data: uniqueUserIds.map((userId) => ({
        userId,
        title,
        message,
        type,
      })),
    });
  } catch (error) {
    console.error("Failed to notify PG owners:", error);
    return null;
  }
}

/**
 * Creates a notification for a specific tenant if they have a linked user account
 */
export async function notifyTenantUser(
  tenantId: string,
  title: string,
  message: string,
  type: NotificationType
) {
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { userId: true },
    });

    if (!tenant || !tenant.userId) return;

    return await createNotification({
      userId: tenant.userId,
      title,
      message,
      type,
    });
  } catch (error) {
    console.error("Failed to notify tenant user:", error);
    return null;
  }
}
