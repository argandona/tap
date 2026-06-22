// Conexión asistida (decisión 8): solo Google, opcional.
// Si no hay GOOGLE_MAPS_API_KEY, queda deshabilitada y el admin usa modo manual.
import { buildGoogleReviewUrl } from "@/lib/destinations";

export function isPlacesEnabled(): boolean {
  return !!process.env.GOOGLE_MAPS_API_KEY;
}

export type PlaceCandidate = {
  placeId: string;
  name: string;
  address: string;
  reviewUrl: string;
};

type TextSearchResponse = {
  status: string;
  error_message?: string;
  results?: Array<{
    place_id: string;
    name: string;
    formatted_address?: string;
  }>;
};

/**
 * Busca negocios en Google Places (Text Search) y devuelve candidatos con su
 * link de reseñas ya resuelto. Lanza si la API responde con error.
 */
export async function searchPlaces(query: string): Promise<PlaceCandidate[]> {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) throw new Error("GOOGLE_MAPS_API_KEY no configurada");

  const q = query.trim();
  if (q.length < 3) return [];

  const url = new URL(
    "https://maps.googleapis.com/maps/api/place/textsearch/json",
  );
  url.searchParams.set("query", q);
  url.searchParams.set("key", key);

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Places HTTP ${res.status}`);

  const data = (await res.json()) as TextSearchResponse;
  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(data.error_message ?? `Places status ${data.status}`);
  }

  return (data.results ?? []).slice(0, 8).map((r) => ({
    placeId: r.place_id,
    name: r.name,
    address: r.formatted_address ?? "",
    reviewUrl: buildGoogleReviewUrl(r.place_id),
  }));
}
