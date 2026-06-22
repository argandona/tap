import { z } from "zod";

const emptyToUndef = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : v;

export const deviceSchema = z.object({
  label: z.preprocess(emptyToUndef, z.string().trim().max(120).optional()),
  businessId: z.string().min(1, "Selecciona un negocio"),
  active: z.coerce.boolean().optional().default(true),
});

export type DeviceInput = z.infer<typeof deviceSchema>;

export function deviceFormToObject(formData: FormData) {
  return {
    label: formData.get("label") ?? "",
    businessId: formData.get("businessId"),
    active: formData.get("active") === "on" || formData.get("active") === "true",
  };
}
