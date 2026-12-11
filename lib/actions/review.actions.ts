"use server";

import z from "zod";
import { insertReviewSchema } from "../validators";
import { formatError } from "../utils";
import { auth } from "@/auth";
import { prisma } from "@/db/prisma";
import { revalidatePath } from "next/cache";
import { tr } from "@/lib/i18n/server";

export async function createUpdateReview(
  data: z.infer<typeof insertReviewSchema>,
) {
  try {
    const session = await auth();
    if (!session?.user) throw new Error("User not authenticated");

    const review = insertReviewSchema.parse({
      ...data,
      userId: session.user.id,
    });
    const product = await prisma.product.findFirst({
      where: { id: review.productId },
    });
    if (!product) throw new Error("Product not found");
    const existReview = await prisma.review.findFirst({
      where: {
        userId: session.user.id,
        productId: review.productId,
      },
    });
    await prisma.$transaction(async (tx) => {
      if (existReview) {
        await tx.review.update({
          where: { id: existReview.id },
          data: {
            title: review.title,
            description: review.description,
            rating: review.rating,
          },
        });
      } else {
        await tx.review.create({
          data: review,
        });
      }
      const averageRating = await tx.review.aggregate({
        _avg: { rating: true },
        where: { productId: review.productId },
      });

      const numReviews = await tx.review.count({
        where: { productId: review.productId },
      });

      await tx.product.update({
        where: { id: review.productId },
        data: {
          rating: averageRating._avg.rating || 0,
          numReviews,
        },
      });
    });
    revalidatePath(`/product/${product.slug}`);
    return { success: true, message: await tr("Review created successfully") };
  } catch (error) {
    return { success: false, message: await tr(formatError(error)) };
  }
}

export async function getReviews({ productId }: { productId: string }) {
  const data = await prisma.review.findMany({
    where: {
      productId: productId,
    },
    include: {
      user: {
        select: { name: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return { data };
}

export async function getReviewByProductId({
  productId,
}: {
  productId: string;
}) {
  const session = await auth();
  if (!session?.user) throw new Error("User not authenticated");

  const data = await prisma.review.findFirst({
    where: {
      productId: productId,
      userId: session.user.id,
    },
  });
  return data;
}
