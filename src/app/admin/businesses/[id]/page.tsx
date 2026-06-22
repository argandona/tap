import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { isPlacesEnabled } from "@/lib/places";
import { BusinessForm } from "@/components/business-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { updateBusiness, deleteBusiness } from "@/lib/actions/businesses";
import type { DestinationType } from "@/lib/destinations";

export default async function EditBusinessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [business, plans] = await Promise.all([
    prisma.business.findUnique({ where: { id } }),
    prisma.plan.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!business) notFound();

  return (
    <div>
      <Link
        href="/admin/businesses"
        className="text-sm text-gray-500 hover:text-gray-800"
      >
        ← Negocios
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold text-gray-900">
        Editar: {business.name}
      </h1>

      <BusinessForm
        action={updateBusiness.bind(null, business.id)}
        plans={plans}
        placesEnabled={isPlacesEnabled()}
        values={{
          name: business.name,
          planId: business.planId,
          destinationType: business.destinationType as DestinationType,
          destinationUrl: business.destinationUrl ?? "",
          googlePlaceId: business.googlePlaceId ?? "",
          logoUrl: business.logoUrl ?? "",
          brandColor: business.brandColor ?? "",
          message: business.message ?? "",
          active: business.active,
        }}
        submitLabel="Guardar cambios"
      />

      <div className="mt-10 max-w-2xl rounded-xl border border-red-200 bg-red-50/40 p-4">
        <h2 className="text-sm font-semibold text-red-800">Zona de peligro</h2>
        <p className="mb-3 mt-1 text-sm text-red-700">
          Eliminar el negocio borra también sus dispositivos y eventos. No se
          puede deshacer.
        </p>
        <ConfirmSubmit
          action={deleteBusiness.bind(null, business.id)}
          label="Eliminar negocio"
          confirmText={`¿Eliminar "${business.name}" y todos sus datos?`}
          danger
        />
      </div>
    </div>
  );
}
