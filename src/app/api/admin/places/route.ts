import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isPlacesEnabled, searchPlaces } from "@/lib/places";

export async function GET(request: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  if (!isPlacesEnabled()) {
    return NextResponse.json(
      { error: "Conexión asistida deshabilitada" },
      { status: 404 },
    );
  }

  const query = new URL(request.url).searchParams.get("q") ?? "";
  try {
    const results = await searchPlaces(query);
    return NextResponse.json({ results });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Error en Places";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
