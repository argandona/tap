// Destino genérico (decisión 7): la app no hardcodea Google.
export const DESTINATION_TYPES = [
  "GOOGLE",
  "TRIPADVISOR",
  "INSTAGRAM",
  "OTHER",
] as const;

export type DestinationType = (typeof DESTINATION_TYPES)[number];

/** Nombre legible del tipo de destino (para selects/listas en el admin). */
export const DESTINATION_LABELS: Record<DestinationType, string> = {
  GOOGLE: "Google Reseñas",
  TRIPADVISOR: "Tripadvisor",
  INSTAGRAM: "Instagram",
  OTHER: "Otro",
};

/** Etiqueta del botón de acción en la landing, adaptada al tipo. */
export const DESTINATION_CTA: Record<DestinationType, string> = {
  GOOGLE: "Dejar reseña en Google",
  TRIPADVISOR: "Reseñarnos en Tripadvisor",
  INSTAGRAM: "Síguenos en Instagram",
  OTHER: "Visitar enlace",
};

export function destinationLabel(type: DestinationType): string {
  return DESTINATION_LABELS[type] ?? DESTINATION_LABELS.OTHER;
}

export function destinationCta(type: DestinationType): string {
  return DESTINATION_CTA[type] ?? DESTINATION_CTA.OTHER;
}

/** Link de "escribir reseña" de Google a partir de un placeId (modo asistido). */
export function buildGoogleReviewUrl(placeId: string): string {
  return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`;
}
