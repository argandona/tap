import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireClient } from "@/lib/auth-helpers";
import {
  getBusinessSummary,
  getBusinessHistory,
  isHistoryPeriod,
  formatRatio,
  type HistoryPeriod,
} from "@/lib/metrics";
import { destinationLabel, type DestinationType } from "@/lib/destinations";
import { StatCard } from "@/components/stat-card";
import { DeviceUrl } from "@/components/device-url";
import { BrandingForm } from "@/components/branding-form";

export const dynamic = "force-dynamic";

const PERIOD_LABELS: Record<HistoryPeriod, string> = {
  day: "Día",
  week: "Semana",
  month: "Mes",
};

function formatBucket(d: Date, period: HistoryPeriod): string {
  if (period === "month") {
    return new Intl.DateTimeFormat("es-PE", {
      month: "long",
      year: "numeric",
    }).format(d);
  }
  if (period === "week") {
    return `Semana del ${new Intl.DateTimeFormat("es-PE", {
      day: "2-digit",
      month: "short",
    }).format(d)}`;
  }
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export default async function DashboardHome({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const user = await requireClient();

  if (!user.businessId) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
        Tu cuenta aún no tiene un negocio asignado. Contacta al administrador.
      </div>
    );
  }

  const { period: periodParam } = await searchParams;
  const period: HistoryPeriod = isHistoryPeriod(periodParam)
    ? periodParam
    : "day";

  const business = await prisma.business.findUnique({
    where: { id: user.businessId },
    include: {
      devices: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!business) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
        No se encontró tu negocio. Contacta al administrador.
      </div>
    );
  }

  const [summary, history] = await Promise.all([
    getBusinessSummary(business.id),
    getBusinessHistory(business.id, period),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h1 className="text-2xl font-semibold text-gray-900">{business.name}</h1>
        <p className="mt-1 text-sm text-gray-500">
          Destino: {destinationLabel(business.destinationType as DestinationType)}
          {!business.active && " · negocio inactivo"}
        </p>

        <div className="mt-5 grid grid-cols-3 gap-4">
          <StatCard label="Escaneos" value={summary.scans} />
          <StatCard label="Clics" value={summary.clicks} />
          <StatCard
            label="Conversión"
            value={formatRatio(summary.ratio)}
            hint="clics / escaneos"
          />
        </div>
      </section>

      {/* --- Enlace de destino activo ------------------------------------- */}
      <section>
        <h2 className="mb-2 text-lg font-semibold text-gray-900">
          Enlace de destino
        </h2>
        {business.destinationUrl ? (
          <a
            href={business.destinationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-sm text-blue-700 hover:underline"
          >
            {business.destinationUrl}
          </a>
        ) : (
          <p className="text-sm text-gray-500">
            Sin destino configurado. Contacta al administrador.
          </p>
        )}
      </section>

      {/* --- Historial --------------------------------------------------- */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Historial</h2>
          <div className="flex gap-1 rounded-lg border border-gray-200 p-1 text-sm">
            {(["day", "week", "month"] as HistoryPeriod[]).map((p) => (
              <Link
                key={p}
                href={`/dashboard?period=${p}`}
                className={
                  p === period
                    ? "rounded-md bg-gray-900 px-3 py-1 font-medium text-white"
                    : "rounded-md px-3 py-1 text-gray-600 hover:bg-gray-50"
                }
              >
                {PERIOD_LABELS[p]}
              </Link>
            ))}
          </div>
        </div>

        {history.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
            Aún no hay datos en este periodo.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Periodo</th>
                  <th className="px-4 py-3 text-right">Escaneos</th>
                  <th className="px-4 py-3 text-right">Clics</th>
                  <th className="px-4 py-3 text-right">Conversión</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {history.map((row) => (
                  <tr key={row.bucket.toISOString()}>
                    <td className="px-4 py-3 text-gray-700">
                      {formatBucket(row.bucket, period)}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {row.scans}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {row.clicks}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">
                      {formatRatio(row.ratio)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* --- Mis dispositivos -------------------------------------------- */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-gray-900">
          Mis dispositivos
        </h2>
        {business.devices.length === 0 ? (
          <p className="text-sm text-gray-500">
            Aún no tienes dispositivos asignados.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {business.devices.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-gray-200 bg-white p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-medium text-gray-900">
                    {d.label ?? "Dispositivo"}
                  </span>
                  <span
                    className={
                      d.active
                        ? "rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700"
                        : "rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500"
                    }
                  >
                    {d.active ? "Activo" : "Inactivo"}
                  </span>
                </div>
                <DeviceUrl deviceId={d.id} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* --- Branding de la landing -------------------------------------- */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-gray-900">
          Branding de mi landing
        </h2>
        <BrandingForm
          values={{
            logoUrl: business.logoUrl ?? "",
            brandColor: business.brandColor ?? "",
            message: business.message ?? "",
          }}
        />
      </section>
    </div>
  );
}
