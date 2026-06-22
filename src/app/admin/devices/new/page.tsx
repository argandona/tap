import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { DeviceForm } from "@/components/device-form";
import { createDevice } from "@/lib/actions/devices";

export default async function NewDevicePage() {
  await requireAdmin();
  const businesses = await prisma.business.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <Link
        href="/admin/devices"
        className="text-sm text-gray-500 hover:text-gray-800"
      >
        ← Dispositivos
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold text-gray-900">
        Nuevo dispositivo
      </h1>

      {businesses.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-6 text-gray-500">
          Primero{" "}
          <Link
            href="/admin/businesses/new"
            className="font-medium text-gray-900 underline"
          >
            crea un negocio
          </Link>{" "}
          para poder asignar dispositivos.
        </p>
      ) : (
        <DeviceForm
          action={createDevice}
          businesses={businesses}
          submitLabel="Crear dispositivo"
        />
      )}
    </div>
  );
}
