"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireClient } from "@/lib/auth-helpers";
import {
  brandingSchema,
  brandingFormToObject,
} from "@/lib/validations/branding";

export type BrandingFormState = {
  error: string | null;
  success?: boolean;
  fieldErrors?: Record<string, string[] | undefined>;
};

export async function updateMyBranding(
  _prev: BrandingFormState,
  formData: FormData,
): Promise<BrandingFormState> {
  const user = await requireClient();
  if (!user.businessId) {
    return { error: "Tu cuenta no tiene un negocio asignado." };
  }

  const parsed = brandingSchema.safeParse(brandingFormToObject(formData));
  if (!parsed.success) {
    return {
      error: "Revisa los campos marcados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  // Solo el negocio del propio cliente; solo campos de branding.
  await prisma.business.update({
    where: { id: user.businessId },
    data: {
      logoUrl: data.logoUrl ?? null,
      brandColor: data.brandColor ?? null,
      message: data.message ?? null,
    },
  });

  revalidatePath("/dashboard");
  return { error: null, success: true };
}
