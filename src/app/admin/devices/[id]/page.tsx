import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { DeviceForm } from "@/components/device-form";
import { DeviceUrl } from "@/components/device-url";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { updateDevice, deleteDevice } from "@/lib/actions/devices";

export default async function EditDevicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [device, businesses] = await Promise.all([
    prisma.device.findUnique({ where: { id } }),
    prisma.business.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!device) notFound();

  return (
    <div>
      <Link
        href="/admin/devices"
        className="text-sm text-gray-500 hover:text-gray-800"
      >
        ← Dispositivos
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold text-gray-900">
        Editar dispositivo
      </h1>

      <div className="mb-8 max-w-xl rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-gray-800">
          URL del stand
        </h2>
        <DeviceUrl deviceId={device.id} />
      </div>

      <DeviceForm
        action={updateDevice.bind(null, device.id)}
        businesses={businesses}
        values={{
          label: device.label ?? "",
          businessId: device.businessId,
          active: device.active,
        }}
        submitLabel="Guardar cambios"
      />

      <div className="mt-10 max-w-xl rounded-xl border border-red-200 bg-red-50/40 p-4">
        <h2 className="text-sm font-semibold text-red-800">Zona de peligro</h2>
        <p className="mb-3 mt-1 text-sm text-red-700">
          Eliminar el dispositivo borra también sus eventos. No se puede
          deshacer.
        </p>
        <ConfirmSubmit
          action={deleteDevice.bind(null, device.id)}
          label="Eliminar dispositivo"
          confirmText="¿Eliminar este dispositivo y sus eventos?"
          danger
        />
      </div>
    </div>
  );
}
