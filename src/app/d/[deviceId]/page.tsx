import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  destinationCta,
  type DestinationType,
} from "@/lib/destinations";
import { ScanTracker } from "@/components/scan-tracker";

// La landing se renderiza por petición (sin caché): de aquí cuelga el tracking.
export const dynamic = "force-dynamic";

function UnavailableScreen({ text }: { text: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
      <p className="text-center text-gray-500">{text}</p>
    </main>
  );
}

export default async function DeviceLandingPage({
  params,
  searchParams,
}: {
  params: Promise<{ deviceId: string }>;
  searchParams: Promise<{ src?: string }>;
}) {
  const { deviceId } = await params;
  const { src } = await searchParams;

  const device = await prisma.device.findUnique({
    where: { id: deviceId },
    include: { business: true },
  });

  if (!device) notFound();
  if (!device.active || !device.business.active) {
    return <UnavailableScreen text="Este stand no está disponible por ahora." />;
  }

  const b = device.business;
  const accent = b.brandColor ?? "#111827";
  const cta = destinationCta(b.destinationType as DestinationType);
  const hasDestination = !!b.destinationUrl;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6 py-10">
      <ScanTracker deviceId={device.id} src={src ?? null} />
      <div className="w-full max-w-sm rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        {b.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={b.logoUrl}
            alt={b.name}
            className="mx-auto mb-5 h-20 w-20 rounded-2xl object-contain"
          />
        ) : (
          <div
            className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-bold text-white"
            style={{ backgroundColor: accent }}
          >
            {b.name.charAt(0).toUpperCase()}
          </div>
        )}

        <h1 className="text-xl font-semibold text-gray-900">{b.name}</h1>

        {b.message && (
          <p className="mt-2 text-sm text-gray-600">{b.message}</p>
        )}

        <div className="mt-8">
          {hasDestination ? (
            <a
              href={`/api/track/click?d=${encodeURIComponent(device.id)}${
                src ? `&src=${encodeURIComponent(src)}` : ""
              }`}
              rel="noopener noreferrer"
              className="block w-full rounded-xl px-5 py-3 text-base font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              {cta}
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="block w-full cursor-not-allowed rounded-xl bg-gray-200 px-5 py-3 text-base font-semibold text-gray-400"
            >
              Destino no configurado
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
