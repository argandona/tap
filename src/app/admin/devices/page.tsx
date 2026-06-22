import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { toggleDeviceActive } from "@/lib/actions/devices";

export default async function DevicesPage() {
  await requireAdmin();

  const devices = await prisma.device.findMany({
    orderBy: { createdAt: "desc" },
    include: { business: { select: { name: true } } },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Dispositivos</h1>
        <Link
          href="/admin/devices/new"
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Nuevo dispositivo
        </Link>
      </div>

      {devices.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
          Aún no hay dispositivos. Crea el primero.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Etiqueta</th>
                <th className="px-4 py-3">Negocio</th>
                <th className="px-4 py-3">URL</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {devices.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {d.label ?? (
                      <span className="text-gray-400">— sin etiqueta —</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{d.business.name}</td>
                  <td className="px-4 py-3">
                    <code className="rounded bg-gray-50 px-2 py-1 text-xs text-gray-700">
                      /d/{d.id}
                    </code>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        d.active
                          ? "rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700"
                          : "rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500"
                      }
                    >
                      {d.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <form action={toggleDeviceActive.bind(null, d.id)}>
                        <button
                          type="submit"
                          className="text-xs text-gray-500 hover:text-gray-900"
                        >
                          {d.active ? "Desactivar" : "Activar"}
                        </button>
                      </form>
                      <Link
                        href={`/admin/devices/${d.id}`}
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
