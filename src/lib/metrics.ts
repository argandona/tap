import { prisma } from "@/lib/prisma";

/** Ratio de conversión clics/escaneos. 0 escaneos → 0 (decisión 5). */
export function conversionRatio(scans: number, clicks: number): number {
  if (scans <= 0) return 0;
  return clicks / scans;
}

/** Formatea un ratio (0..1) como porcentaje con un decimal. */
export function formatRatio(ratio: number): string {
  return `${(ratio * 100).toFixed(1)}%`;
}

export type GlobalSummary = {
  businesses: number;
  devices: number;
  scans: number;
  clicks: number;
  ratio: number;
};

export async function getGlobalSummary(): Promise<GlobalSummary> {
  const [businesses, devices, scans, clicks] = await Promise.all([
    prisma.business.count(),
    prisma.device.count(),
    prisma.scanEvent.count(),
    prisma.reviewClickEvent.count(),
  ]);
  return {
    businesses,
    devices,
    scans,
    clicks,
    ratio: conversionRatio(scans, clicks),
  };
}

export type BusinessStat = {
  id: string;
  name: string;
  active: boolean;
  devices: number;
  scans: number;
  clicks: number;
  ratio: number;
};

export async function getPerBusinessStats(): Promise<BusinessStat[]> {
  const [businesses, scanGroups, clickGroups] = await Promise.all([
    prisma.business.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        active: true,
        _count: { select: { devices: true } },
      },
    }),
    prisma.scanEvent.groupBy({ by: ["businessId"], _count: { _all: true } }),
    prisma.reviewClickEvent.groupBy({
      by: ["businessId"],
      _count: { _all: true },
    }),
  ]);

  const scanMap = new Map(scanGroups.map((g) => [g.businessId, g._count._all]));
  const clickMap = new Map(
    clickGroups.map((g) => [g.businessId, g._count._all]),
  );

  return businesses.map((b) => {
    const scans = scanMap.get(b.id) ?? 0;
    const clicks = clickMap.get(b.id) ?? 0;
    return {
      id: b.id,
      name: b.name,
      active: b.active,
      devices: b._count.devices,
      scans,
      clicks,
      ratio: conversionRatio(scans, clicks),
    };
  });
}
