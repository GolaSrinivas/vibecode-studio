"use server";

import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { currentUser } from "@/modules/auth/actions";
import { revalidatePath } from "next/cache";

export const toggleStarMarked = async (
  playgroundId: string,
  isChecked: boolean
) => {
  const user = await currentUser();
  const userId = user?.id;
  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    if (isChecked) {
      await db.starMark.upsert({
        where: {
          userId_playgroundId: {
            userId,
            playgroundId,
          },
        },
        update: {
          isMarked: true,
        },
        create: {
          userId,
          playgroundId,
          isMarked: true,
        },
      });
    } else {
      await db.starMark.deleteMany({
        where: {
          userId,
          playgroundId,
        },
      });
    }

    revalidatePath("/dashboard");
    return { success: true, isMarked: isChecked };
  } catch (error) {
    console.error("Error updating star status:", error);
    return { success: false, error: "Failed to update favorite status" };
  }
};

export const getAllPlaygroundForUser = async () => {
  const user = await currentUser();
  if (!user?.id) return [];

  try {
    const playgrounds = await db.playground.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        updatedAt: "desc",
      },
      include: {
        user: true,
        Starmark: {
          where: {
            userId: user.id,
          },
          select: {
            isMarked: true,
          },
        },
      },
    });

    return playgrounds;
  } catch (error) {
    console.error("Error loading playgrounds:", error);
    return [];
  }
};

export const createPlayground = async (data: {
  title: string;
  template: "REACT" | "NEXTJS" | "EXPRESS" | "VUE" | "HONO" | "ANGULAR";
  description?: string;
}) => {
  const user = await currentUser();
  if (!user?.id) {
    throw new Error("Unauthorized");
  }

  const { template, title, description } = data;

  try {
    const playground = await db.playground.create({
      data: {
        title,
        description,
        template,
        userId: user.id,
      },
    });

    revalidatePath("/dashboard");
    return playground;
  } catch (error) {
    console.error("Error creating playground:", error);
    return null;
  }
};

export const deleteProjectById = async (id: string) => {
  const user = await currentUser();
  if (!user?.id) {
    throw new Error("Unauthorized");
  }

  try {
    await db.playground.deleteMany({
      where: {
        id,
        userId: user.id,
      },
    });
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Error deleting project:", error);
    throw error;
  }
};

export const editProjectById = async (
  id: string,
  data: { title: string; description: string }
) => {
  const user = await currentUser();
  if (!user?.id) {
    throw new Error("Unauthorized");
  }

  try {
    await db.playground.updateMany({
      where: {
        id,
        userId: user.id,
      },
      data,
    });
    revalidatePath("/dashboard");
  } catch (error) {
    console.error("Error updating project:", error);
    throw error;
  }
};

export const duplicateProjectById = async (id: string) => {
  const user = await currentUser();
  if (!user?.id) {
    throw new Error("Unauthorized");
  }

  try {
    const originalPlayground = await db.playground.findFirst({
      where: { id, userId: user.id },
      include: {
        templateFiles: true,
      },
    });
    if (!originalPlayground) {
      throw new Error("Original playground not found");
    }

    const originalContent = originalPlayground.templateFiles?.[0]?.content;

    const duplicatedPlayground = await db.playground.create({
      data: {
        title: `${originalPlayground.title} (Copy)`,
        description: originalPlayground.description,
        template: originalPlayground.template,
        userId: user.id,
        ...(originalContent !== undefined && originalContent !== null
          ? {
              templateFiles: {
                create: {
                  content: originalContent as Prisma.InputJsonValue,
                },
              },
            }
          : {}),
      },
    });

    revalidatePath("/dashboard");
    return duplicatedPlayground;
  } catch (error) {
    console.error("Error duplicating project:", error);
    throw error;
  }
};
