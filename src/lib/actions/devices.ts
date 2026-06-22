"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { deviceSchema, deviceFormToObject } from "@/lib/validations/device";

export type DeviceFormState = {
  error: string | null;
  fieldErrors?: Record<string, string[] | undefined>;
};

export async function createDevice(
  _prev: DeviceFormState,
  formData: FormData,
): Promise<DeviceFormState> {
  await requireAdmin();

  const parsed = deviceSchema.safeParse(deviceFormToObject(formData));
  if (!parsed.success) {
    return {
      error: "Revisa los campos marcados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  await prisma.device.create({
    data: {
      label: data.label ?? null,
      businessId: data.businessId,
      active: data.active ?? true,
    },
  });

  revalidatePath("/admin/devices");
  redirect("/admin/devices");
}

export async function updateDevice(
  id: string,
  _prev: DeviceFormState,
  formData: FormData,
): Promise<DeviceFormState> {
  await requireAdmin();

  const parsed = deviceSchema.safeParse(deviceFormToObject(formData));
  if (!parsed.success) {
    return {
      error: "Revisa los campos marcados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  await prisma.device.update({
    where: { id },
    data: {
      label: data.label ?? null,
      businessId: data.businessId,
      active: data.active ?? true,
    },
  });

  revalidatePath("/admin/devices");
  revalidatePath(`/admin/devices/${id}`);
  redirect("/admin/devices");
}

export async function toggleDeviceActive(id: string) {
  await requireAdmin();
  const current = await prisma.device.findUnique({
    where: { id },
    select: { active: true },
  });
  if (!current) return;
  await prisma.device.update({
    where: { id },
    data: { active: !current.active },
  });
  revalidatePath("/admin/devices");
}

export async function deleteDevice(id: string) {
  await requireAdmin();
  await prisma.device.delete({ where: { id } });
  revalidatePath("/admin/devices");
  redirect("/admin/devices");
}
