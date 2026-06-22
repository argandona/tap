import { prisma } from "@/lib/prisma";
import {
  DEDUP_WINDOW_MS,
  hashIp,
  isBotUserAgent,
  parseScanSource,
  summarizeUserAgent,
} from "@/lib/tracking";

export type TrackResult =
  | { ok: true; recorded: boolean; reason?: "bot" | "duplicate" | "inactive" }
  | { ok: false; reason: "not_found" };

type TrackInput = {
  deviceId: string;
  srcRaw: string | null;
  ip: string;
  userAgent: string | null;
};

/**
 * Registra un escaneo aplicando filtro de bots y deduplicación (decisiones 3 y 4).
 * Devuelve recorded=false (con motivo) cuando se descarta a propósito.
 */
export async function recordScan(input: TrackInput): Promise<TrackResult> {
  const { deviceId, srcRaw, ip, userAgent } = input;

  // 1) Filtro de bots/previewers.
  if (isBotUserAgent(userAgent)) {
    return { ok: true, recorded: false, reason: "bot" };
  }

  // 2) Dispositivo + negocio deben existir y estar activos.
  const device = await prisma.device.findUnique({
    where: { id: deviceId },
    select: { id: true, active: true, businessId: true, business: { select: { active: true } } },
  });
  if (!device) return { ok: false, reason: "not_found" };
  if (!device.active || !device.business.active) {
    return { ok: true, recorded: false, reason: "inactive" };
  }

  const ipHash = hashIp(ip);

  // 3) Dedup por (deviceId + ipHash) en la ventana.
  const since = new Date(Date.now() - DEDUP_WINDOW_MS);
  const recent = await prisma.scanEvent.findFirst({
    where: { deviceId, ipHash, createdAt: { gte: since } },
    select: { id: true },
  });
  if (recent) return { ok: true, recorded: false, reason: "duplicate" };

  // 4) Registrar.
  await prisma.scanEvent.create({
    data: {
      deviceId,
      businessId: device.businessId,
      src: parseScanSource(srcRaw),
      uaSummary: summarizeUserAgent(userAgent),
      ipHash,
    },
  });

  return { ok: true, recorded: true };
}

/**
 * Registra un clic hacia el destino. Mismo filtro de bots; sin dedup (cada clic
 * intencional cuenta). Devuelve la URL de destino para la redirección (M6).
 */
export async function recordClick(input: TrackInput): Promise<
  | { ok: true; destinationUrl: string | null }
  | { ok: false; reason: "not_found" | "inactive" }
> {
  const { deviceId, srcRaw, ip, userAgent } = input;

  const device = await prisma.device.findUnique({
    where: { id: deviceId },
    select: {
      id: true,
      active: true,
      businessId: true,
      business: { select: { active: true, destinationUrl: true } },
    },
  });
  if (!device) return { ok: false, reason: "not_found" };
  if (!device.active || !device.business.active) {
    return { ok: false, reason: "inactive" };
  }

  // No contar bots, pero igual permitir la redirección.
  if (!isBotUserAgent(userAgent)) {
    await prisma.reviewClickEvent.create({
      data: {
        deviceId,
        businessId: device.businessId,
        src: parseScanSource(srcRaw),
        uaSummary: summarizeUserAgent(userAgent),
        ipHash: hashIp(ip),
      },
    });
  }

  return { ok: true, destinationUrl: device.business.destinationUrl };
}
