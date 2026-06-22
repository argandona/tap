import Link from "next/link";

export default function AdminHome() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">Panel de administración</h1>
      <p className="mt-2 text-gray-600">
        Gestiona negocios, dispositivos y revisa las métricas globales.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/businesses"
          className="rounded-xl border border-gray-200 bg-white p-5 hover:border-gray-300"
        >
          <h2 className="font-medium text-gray-900">Negocios</h2>
          <p className="mt-1 text-sm text-gray-500">
            Crear, editar, configurar destino y plan.
          </p>
        </Link>
        <Link
          href="/admin/devices"
          className="rounded-xl border border-gray-200 bg-white p-5 hover:border-gray-300"
        >
          <h2 className="font-medium text-gray-900">Dispositivos</h2>
          <p className="mt-1 text-sm text-gray-500">
            Asignar stands NFC/QR y obtener su URL.
          </p>
        </Link>
      </div>
    </div>
  );
}
