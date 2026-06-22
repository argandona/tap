import { z } from "zod";
import { DESTINATION_TYPES } from "@/lib/destinations";

// Normaliza "" (o solo espacios) a undefined ANTES de validar, para que los
// campos opcionales vacíos terminen como null en la base (no como "").
const emptyToUndef = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : v;

const optionalUrl = z.preprocess(
  emptyToUndef,
  z.string().trim().url("Debe ser una URL válida (https://…)").optional(),
);

const optionalText = (max: number) =>
  z.preprocess(emptyToUndef, z.string().trim().max(max).optional());

const optionalHex = z.preprocess(
  emptyToUndef,
  z
    .string()
    .trim()
    .regex(/^#([0-9a-fA-F]{6})$/, "Color hex inválido (#rrggbb)")
    .optional(),
);

export const businessSchema = z.object({
  name: z.string().trim().min(2, "Nombre demasiado corto").max(120),
  planId: z.string().min(1, "Selecciona un plan"),
  destinationType: z.enum(DESTINATION_TYPES),
  destinationUrl: optionalUrl,
  googlePlaceId: optionalText(255),
  logoUrl: optionalUrl,
  brandColor: optionalHex,
  message: optionalText(280),
  active: z.coerce.boolean().optional().default(true),
});

export type BusinessInput = z.infer<typeof businessSchema>;

/** Convierte un FormData del formulario en objeto plano para validar. */
export function businessFormToObject(formData: FormData) {
  return {
    name: formData.get("name"),
    planId: formData.get("planId"),
    destinationType: formData.get("destinationType"),
    destinationUrl: formData.get("destinationUrl") ?? "",
    googlePlaceId: formData.get("googlePlaceId") ?? "",
    logoUrl: formData.get("logoUrl") ?? "",
    brandColor: formData.get("brandColor") ?? "",
    message: formData.get("message") ?? "",
    active: formData.get("active") === "on" || formData.get("active") === "true",
  };
}
