import { z } from "zod";

export const deviceSchema = z.object({
  label: z
    .string()
    .trim()
    .max(120)
    .optional()
    .or(z.literal("").transform(() => undefined)),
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
