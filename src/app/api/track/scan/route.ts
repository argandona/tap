import { NextResponse } from "next/server";
import { recordScan } from "@/lib/actions/track";
import { getClientIp } from "@/lib/tracking";

export async function POST(request: Request) {
  let body: { deviceId?: string; src?: string };
  try {
    body = await request.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  const deviceId = body.deviceId;
  if (!deviceId || typeof deviceId !== "string") {
    return new NextResponse(null, { status: 400 });
  }

  const result = await recordScan({
    deviceId,
    srcRaw: body.src ?? null,
    ip: getClientIp(request.headers),
    userAgent: request.headers.get("user-agent"),
  });

  if (!result.ok) {
    return new NextResponse(null, { status: 404 });
  }
  // Responder siempre 204: descartar por bot/dup/inactivo no es un error visible.
  return new NextResponse(null, { status: 204 });
}
