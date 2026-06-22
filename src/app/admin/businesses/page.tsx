import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { destinationLabel, type DestinationType } from "@/lib/destinations";
import { toggleBusinessActive } from "@/lib/actions/businesses";

export default async function BusinessesPage() {
  await requireAdmin();

  const businesses = await prisma.business.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      plan: { select: { name: true } },
      _count: { select: { devices: true } },
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Negocios</h1>
        <Link
          href="/admin/businesses/new"
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Nuevo negocio
        </Link>
      </div>

      {businesses.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
          Aún no hay negocios. Crea el primero.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Negocio</th>
                <th className="px-4 py-3">Destino</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Disp.</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {businesses.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {b.name}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    <div>{destinationLabel(b.destinationType as DestinationType)}</div>
                    <div className="max-w-[220px] truncate text-xs text-gray-400">
                      {b.destinationUrl ?? "— sin URL —"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{b.plan.name}</td>
                  <td className="px-4 py-3 text-gray-600">{b._count.devices}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        b.active
                          ? "rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700"
                          : "rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500"
                      }
                    >
                      {b.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <form action={toggleBusinessActive.bind(null, b.id)}>
                        <button
                          type="submit"
                          className="text-xs text-gray-500 hover:text-gray-900"
                        >
                          {b.active ? "Desactivar" : "Activar"}
                        </button>
                      </form>
                      <Link
                        href={`/admin/businesses/${b.id}`}
                        className="text-xs font-medium text-gray-900 hover:underline"
                      >
                        Editar
                      </Link>
                    </div>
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
