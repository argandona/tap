import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { getGlobalSummary, getPerBusinessStats, formatRatio } from "@/lib/metrics";
import { StatCard } from "@/components/stat-card";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  await requireAdmin();
  const [summary, stats] = await Promise.all([
    getGlobalSummary(),
    getPerBusinessStats(),
  ]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Resumen general</h1>
        <div className="flex gap-2 text-sm">
          <Link
            href="/admin/businesses"
            className="rounded-lg border border-gray-300 px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50"
          >
            Negocios
          </Link>
          <Link
            href="/admin/devices"
            className="rounded-lg border border-gray-300 px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50"
          >
            Dispositivos
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Negocios" value={summary.businesses} />
        <StatCard label="Dispositivos" value={summary.devices} />
        <StatCard label="Escaneos" value={summary.scans} />
        <StatCard label="Clics" value={summary.clicks} />
        <StatCard
          label="Conversión"
          value={formatRatio(summary.ratio)}
          hint="clics / escaneos"
        />
      </div>

      <h2 className="mb-3 mt-10 text-lg font-semibold text-gray-900">
        Por negocio
      </h2>

      {stats.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
          Aún no hay negocios.{" "}
          <Link
            href="/admin/businesses/new"
            className="font-medium text-gray-900 underline"
          >
            Crear el primero
          </Link>
          .
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Negocio</th>
                <th className="px-4 py-3 text-right">Disp.</th>
                <th className="px-4 py-3 text-right">Escaneos</th>
                <th className="px-4 py-3 text-right">Clics</th>
                <th className="px-4 py-3 text-right">Conversión</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    <Link
                      href={`/admin/businesses/${s.id}`}
                      className="hover:underline"
                    >
                      {s.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {s.devices}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {s.scans}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {s.clicks}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {formatRatio(s.ratio)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        s.active
                          ? "rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700"
                          : "rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500"
                      }
                    >
                      {s.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
