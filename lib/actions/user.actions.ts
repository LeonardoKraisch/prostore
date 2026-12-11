"use server";

import { auth, signIn, signOut } from "@/auth";
import {
  paymentMethodSchema,
  shippingAddressSchema,
  signInFormSchema,
  signUpFormSchema,
  updateProfileSchema,
  updateUserSchema,
} from "@/lib/validators";
import { hashSync } from "bcrypt-ts-edge";
import { prisma } from "@/db/prisma";
import { formatError } from "@/lib/utils";
import { ShippingAddressProps } from "@/types";
import z from "zod";
import { PAGE_SIZE } from "../constants";
import { revalidatePath } from "next/cache";
import { Prisma } from "../generated/prisma";
import { requireAdmin } from "@/lib/auth-guard";
import { tr } from "@/lib/i18n/server";

// Nunca devolver o hash da senha para o cliente.
const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  emailVerified: true,
  image: true,
  role: true,
  address: true,
  paymentMethod: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export async function signInWithCredentials(
  prevState: unknown,
  formData: FormData,
) {
  try {
    const user = signInFormSchema.parse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    await signIn("credentials", user);

    return { success: true, message: await tr("Signed in successfully") };
  } catch (error) {
    if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) {
      throw error;
    }
    return { success: false, message: await tr("Invalid email or password") };
  }
}

export async function signOutUser() {
  await signOut();
}

export async function signUpUser(prevState: unknown, formData: FormData) {
  try {
    const userData = signUpFormSchema.parse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });

    const plainPassword = userData.password;

    userData.password = hashSync(userData.password, 10);

    await prisma.user.create({
      data: {
        name: userData.name,
        email: userData.email,
        password: userData.password,
      },
    });

    await signIn("credentials", {
      email: userData.email,
      password: plainPassword,
    });

    return { success: true, message: await tr("User signed up successfully") };
  } catch (error) {
    if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) {
      throw error;
    }
    return { success: false, message: await tr(formatError(error)) };
  }
}

export async function getUserById(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("User is not authenticated");
  if (session.user.id !== id) {
    await requireAdmin();
  }
  try {
    const user = await prisma.user.findFirst({
      where: { id },
      select: userPublicSelect,
    });
    return user;
  } catch {
    throw new Error("User not found");
  }
}

export async function updateUserAddress(data: ShippingAddressProps) {
  try {
    const session = await auth();

    const userId = session?.user?.id;

    const currentUser = userId ? await getUserById(userId) : null;

    if (!currentUser) {
      throw new Error("User not found");
    }

    const address = shippingAddressSchema.parse(data);

    await prisma.user.update({
      where: { id: currentUser.id },
      data: { address },
    });

    return { success: true, message: await tr("Address updated successfully") };
  } catch (error) {
    return { success: false, message: await tr(formatError(error)) };
  }
}

export async function updateUserPaymentMethod(
  data: z.infer<typeof paymentMethodSchema>,
) {
  try {
    const session = await auth();

    const userId = session?.user?.id;

    const currentUser = userId ? await getUserById(userId) : null;

    if (!currentUser) {
      throw new Error("User not found");
    }

    const paymentMethod = paymentMethodSchema.parse(data);

    await prisma.user.update({
      where: { id: currentUser.id },
      data: { paymentMethod: paymentMethod.type },
    });

    return { success: true, message: await tr("Payment method updated successfully") };
  } catch (error) {
    return { success: false, message: await tr(formatError(error)) };
  }
}

export async function updateProfile(data: z.infer<typeof updateProfileSchema>) {
  try {
    const session = await auth();

    const userId = session?.user?.id;

    const currentUser = userId ? await getUserById(userId) : null;

    if (!currentUser) {
      throw new Error("User not found");
    }

    const updatedData = updateProfileSchema.parse(data);

    await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        name: updatedData.name,
      },
    });

    return { success: true, message: await tr("Profile updated successfully") };
  } catch (error) {
    return { success: false, message: await tr(formatError(error)) };
  }
}

export async function getAllUsers({
  limit = PAGE_SIZE,
  page = 1,
  query,
}: {
  limit?: number;
  page: number;
  query: string;
}) {
  const queryFilter: Prisma.UserWhereInput =
    query && query !== "all"
      ? {
          name: {
            contains: query,
            mode: "insensitive",
          } as Prisma.StringFilter,
        }
      : {};
  await requireAdmin();
  const data = await prisma.user.findMany({
    where: {
      ...queryFilter,
    },
    select: userPublicSelect,
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: (page - 1) * limit,
  });

  const dataCount = await prisma.user.count({ where: { ...queryFilter } });

  return { data, totalPages: Math.ceil(dataCount / limit) };
}

export async function deleteUser(id: string) {
  try {
    const session = await requireAdmin();
    if (session.user.id === id) throw new Error("You cannot delete yourself");
    const userExists = await prisma.user.findUnique({
      where: { id },
    });

    if (!userExists) {
      throw new Error("User not found");
    }

    await prisma.user.delete({
      where: { id },
    });

    revalidatePath("/admin/users");
    return { success: true, message: await tr("User deleted successfully") };
  } catch (error) {
    return { success: false, message: await tr(formatError(error)) };
  }
}

export async function updateUser(data: z.infer<typeof updateUserSchema>) {
  try {
    await requireAdmin();
    const user = updateUserSchema.parse(data);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        name: user.name,
        role: user.role,
      },
    });

    revalidatePath("/admin/users");
    return { success: true, message: await tr("User updated successfully") };
  } catch (error) {
    return { success: false, message: await tr(formatError(error)) };
  }
}
