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

export type BusinessSummary = {
  scans: number;
  clicks: number;
  ratio: number;
};

export async function getBusinessSummary(
  businessId: string,
): Promise<BusinessSummary> {
  const [scans, clicks] = await Promise.all([
    prisma.scanEvent.count({ where: { businessId } }),
    prisma.reviewClickEvent.count({ where: { businessId } }),
  ]);
  return { scans, clicks, ratio: conversionRatio(scans, clicks) };
}

export type HistoryPeriod = "day" | "week" | "month";

export type HistoryRow = {
  bucket: Date;
  scans: number;
  clicks: number;
  ratio: number;
};

const PERIOD_WINDOW: Record<HistoryPeriod, { unit: string; since: () => Date }> =
  {
    day: { unit: "day", since: () => daysAgo(14) },
    week: { unit: "week", since: () => daysAgo(7 * 12) },
    month: { unit: "month", since: () => daysAgo(31 * 12) },
  };

function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

export function isHistoryPeriod(v: string | undefined): v is HistoryPeriod {
  return v === "day" || v === "week" || v === "month";
}

type Bucketed = { bucket: Date; n: number | bigint };

/** Serie temporal de escaneos/clics agrupada por día/semana/mes. */
export async function getBusinessHistory(
  businessId: string,
  period: HistoryPeriod,
): Promise<HistoryRow[]> {
  const { unit, since } = PERIOD_WINDOW[period];
  const sinceDate = since();

  // `unit` está en lista blanca (no viene del usuario directo): seguro inyectarlo.
  const query = (table: string) =>
    prisma.$queryRawUnsafe<Bucketed[]>(
      `SELECT date_trunc('${unit}', "createdAt") AS bucket, count(*)::int AS n
       FROM ${table}
       WHERE "businessId" = $1 AND "createdAt" >= $2
       GROUP BY bucket
       ORDER BY bucket DESC`,
      businessId,
      sinceDate,
    );

  const [scanRows, clickRows] = await Promise.all([
    query("scan_events"),
    query("review_click_events"),
  ]);

  const key = (d: Date) => new Date(d).toISOString();
  const scanMap = new Map(scanRows.map((r) => [key(r.bucket), Number(r.n)]));
  const clickMap = new Map(clickRows.map((r) => [key(r.bucket), Number(r.n)]));

  const buckets = Array.from(
    new Set([...scanMap.keys(), ...clickMap.keys()]),
  ).sort((a, b) => (a < b ? 1 : -1));

  return buckets.map((iso) => {
    const scans = scanMap.get(iso) ?? 0;
    const clicks = clickMap.get(iso) ?? 0;
    return {
      bucket: new Date(iso),
      scans,
      clicks,
      ratio: conversionRatio(scans, clicks),
    };
  });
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
