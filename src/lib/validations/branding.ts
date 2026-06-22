import { z } from "zod";

const emptyToUndef = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : v;

export const brandingSchema = z.object({
  logoUrl: z.preprocess(
    emptyToUndef,
    z.string().trim().url("URL inválida (https://…)").optional(),
  ),
  brandColor: z.preprocess(
    emptyToUndef,
    z
      .string()
      .trim()
      .regex(/^#([0-9a-fA-F]{6})$/, "Color hex inválido (#rrggbb)")
      .optional(),
  ),
  message: z.preprocess(
    emptyToUndef,
    z.string().trim().max(280).optional(),
  ),
});

export type BrandingInput = z.infer<typeof brandingSchema>;

export function brandingFormToObject(formData: FormData) {
  return {
    logoUrl: formData.get("logoUrl") ?? "",
    brandColor: formData.get("brandColor") ?? "",
    message: formData.get("message") ?? "",
  };
}
