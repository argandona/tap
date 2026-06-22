import { z } from "zod";

export const brandingSchema = z.object({
  logoUrl: z
    .string()
    .trim()
    .url("URL inválida (https://…)")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  brandColor: z
    .string()
    .trim()
    .regex(/^#([0-9a-fA-F]{6})$/, "Color hex inválido (#rrggbb)")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  message: z
    .string()
    .trim()
    .max(280)
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export type BrandingInput = z.infer<typeof brandingSchema>;

export function brandingFormToObject(formData: FormData) {
  return {
    logoUrl: formData.get("logoUrl") ?? "",
    brandColor: formData.get("brandColor") ?? "",
    message: formData.get("message") ?? "",
  };
}
