"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import {
  businessSchema,
  businessFormToObject,
} from "@/lib/validations/business";

export type BusinessFormState = {
  error: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
};

export async function createBusiness(
  _prev: BusinessFormState,
  formData: FormData,
): Promise<BusinessFormState> {
  await requireAdmin();

  const parsed = businessSchema.safeParse(businessFormToObject(formData));
  if (!parsed.success) {
    return {
      error: "Revisa los campos marcados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  await prisma.business.create({
    data: {
      name: data.name,
      planId: data.planId,
      destinationType: data.destinationType,
      destinationUrl: data.destinationUrl ?? null,
      googlePlaceId: data.googlePlaceId ?? null,
      logoUrl: data.logoUrl ?? null,
      brandColor: data.brandColor ?? null,
      message: data.message ?? null,
      active: data.active ?? true,
    },
  });

  revalidatePath("/admin/businesses");
  redirect("/admin/businesses");
}

export async function updateBusiness(
  id: string,
  _prev: BusinessFormState,
  formData: FormData,
): Promise<BusinessFormState> {
  await requireAdmin();

  const parsed = businessSchema.safeParse(businessFormToObject(formData));
  if (!parsed.success) {
    return {
      error: "Revisa los campos marcados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  await prisma.business.update({
    where: { id },
    data: {
      name: data.name,
      planId: data.planId,
      destinationType: data.destinationType,
      destinationUrl: data.destinationUrl ?? null,
      googlePlaceId: data.googlePlaceId ?? null,
      logoUrl: data.logoUrl ?? null,
      brandColor: data.brandColor ?? null,
      message: data.message ?? null,
      active: data.active ?? true,
    },
  });

  revalidatePath("/admin/businesses");
  revalidatePath(`/admin/businesses/${id}`);
  redirect("/admin/businesses");
}

export async function toggleBusinessActive(id: string) {
  await requireAdmin();
  const current = await prisma.business.findUnique({
    where: { id },
    select: { active: true },
  });
  if (!current) return;
  await prisma.business.update({
    where: { id },
    data: { active: !current.active },
  });
  revalidatePath("/admin/businesses");
}

export async function deleteBusiness(id: string) {
  await requireAdmin();
  // Cascade elimina dispositivos y eventos (ver schema). Los usuarios cliente
  // quedan con businessId = null (onDelete: SetNull).
  await prisma.business.delete({ where: { id } });
  revalidatePath("/admin/businesses");
  redirect("/admin/businesses");
}
