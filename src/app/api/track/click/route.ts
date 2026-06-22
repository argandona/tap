import { NextResponse } from "next/server";
import { recordClick } from "@/lib/actions/track";
import { getClientIp } from "@/lib/tracking";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const deviceId = url.searchParams.get("d");
  const src = url.searchParams.get("src");

  if (!deviceId) {
    return new NextResponse(null, { status: 400 });
  }

  const result = await recordClick({
    deviceId,
    srcRaw: src,
    ip: getClientIp(request.headers),
    userAgent: request.headers.get("user-agent"),
  });

  const landing = new URL(`/d/${encodeURIComponent(deviceId)}`, url.origin);

  if (!result.ok) {
    if (result.reason === "not_found") {
      return new NextResponse(null, { status: 404 });
    }
    // Inactivo: de vuelta a la landing (mostrará "no disponible").
    return NextResponse.redirect(landing, { status: 302 });
  }

  const dest = result.destinationUrl;
  // Solo redirigir a destinos http(s) (evita open-redirect a esquemas peligrosos).
  if (dest && /^https?:\/\//i.test(dest)) {
    return NextResponse.redirect(dest, { status: 302 });
  }

  // Sin destino configurado: volver a la landing.
  return NextResponse.redirect(landing, { status: 302 });
}
