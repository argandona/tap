import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { isPlacesEnabled } from "@/lib/places";
import { BusinessForm } from "@/components/business-form";
import { createBusiness } from "@/lib/actions/businesses";

export default async function NewBusinessPage() {
  await requireAdmin();
  const plans = await prisma.plan.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <Link
        href="/admin/businesses"
        className="text-sm text-gray-500 hover:text-gray-800"
      >
        ← Negocios
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold text-gray-900">
        Nuevo negocio
      </h1>
      <BusinessForm
        action={createBusiness}
        plans={plans}
        placesEnabled={isPlacesEnabled()}
        submitLabel="Crear negocio"
      />
    </div>
  );
}
