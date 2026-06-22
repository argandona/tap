"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  DESTINATION_TYPES,
  DESTINATION_LABELS,
  type DestinationType,
} from "@/lib/destinations";
import type { BusinessFormState } from "@/lib/actions/businesses";
import { PlacesSearch } from "@/components/places-search";

type PlanOption = { id: string; name: string };

export type BusinessFormValues = {
  name: string;
  planId: string;
  destinationType: DestinationType;
  destinationUrl: string;
  googlePlaceId: string;
  logoUrl: string;
  brandColor: string;
  message: string;
  active: boolean;
};

const EMPTY: BusinessFormValues = {
  name: "",
  planId: "",
  destinationType: "GOOGLE",
  destinationUrl: "",
  googlePlaceId: "",
  logoUrl: "",
  brandColor: "",
  message: "",
  active: true,
};

const initialState: BusinessFormState = { error: null };

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-xs text-red-600">{errors[0]}</p>;
}

export function BusinessForm({
  action,
  plans,
  placesEnabled,
  values = EMPTY,
  submitLabel = "Guardar",
}: {
  action: (
    state: BusinessFormState,
    formData: FormData,
  ) => Promise<BusinessFormState>;
  plans: PlanOption[];
  placesEnabled: boolean;
  values?: BusinessFormValues;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const fe = state.fieldErrors ?? {};

  // Campos del destino: editables por el modo asistido.
  const [destinationType, setDestinationType] = useState<DestinationType>(
    values.destinationType,
  );
  const [destinationUrl, setDestinationUrl] = useState(values.destinationUrl);
  const [googlePlaceId, setGooglePlaceId] = useState(values.googlePlaceId);

  const inputCls =
    "rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none";

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-5">
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium text-gray-700">
          Nombre del negocio
        </label>
        <input
          id="name"
          name="name"
          defaultValue={values.name}
          required
          className={inputCls}
        />
        <FieldError errors={fe.name} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="planId" className="text-sm font-medium text-gray-700">
          Plan
        </label>
        <select
          id="planId"
          name="planId"
          defaultValue={values.planId || plans[0]?.id || ""}
          className={inputCls}
        >
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <FieldError errors={fe.planId} />
      </div>

      {/* --- Destino ------------------------------------------------------ */}
      <fieldset className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
        <legend className="px-1 text-sm font-semibold text-gray-800">
          Destino
        </legend>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="destinationType"
            className="text-sm font-medium text-gray-700"
          >
            Tipo
          </label>
          <select
            id="destinationType"
            name="destinationType"
            value={destinationType}
            onChange={(e) =>
              setDestinationType(e.target.value as DestinationType)
            }
            className={inputCls}
          >
            {DESTINATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {DESTINATION_LABELS[t]}
              </option>
            ))}
          </select>
        </div>

        {placesEnabled && destinationType === "GOOGLE" && (
          <PlacesSearch
            onSelect={(c) => {
              setDestinationUrl(c.reviewUrl);
              setGooglePlaceId(c.placeId);
            }}
          />
        )}

        <div className="flex flex-col gap-1">
          <label
            htmlFor="destinationUrl"
            className="text-sm font-medium text-gray-700"
          >
            URL de destino{" "}
            <span className="font-normal text-gray-400">
              (pégala manualmente o autocompleta arriba)
            </span>
          </label>
          <input
            id="destinationUrl"
            name="destinationUrl"
            type="url"
            value={destinationUrl}
            onChange={(e) => setDestinationUrl(e.target.value)}
            placeholder="https://…"
            className={inputCls}
          />
          <FieldError errors={fe.destinationUrl} />
        </div>

        <input type="hidden" name="googlePlaceId" value={googlePlaceId} />
      </fieldset>

      {/* --- Branding ----------------------------------------------------- */}
      <fieldset className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
        <legend className="px-1 text-sm font-semibold text-gray-800">
          Branding de la landing
        </legend>

        <div className="flex flex-col gap-1">
          <label htmlFor="logoUrl" className="text-sm font-medium text-gray-700">
            URL del logo
          </label>
          <input
            id="logoUrl"
            name="logoUrl"
            type="url"
            defaultValue={values.logoUrl}
            placeholder="https://…"
            className={inputCls}
          />
          <FieldError errors={fe.logoUrl} />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="brandColor"
            className="text-sm font-medium text-gray-700"
          >
            Color de marca
          </label>
          <input
            id="brandColor"
            name="brandColor"
            type="text"
            defaultValue={values.brandColor}
            placeholder="#1a73e8"
            className={inputCls}
          />
          <FieldError errors={fe.brandColor} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="message" className="text-sm font-medium text-gray-700">
            Mensaje
          </label>
          <textarea
            id="message"
            name="message"
            defaultValue={values.message}
            rows={2}
            maxLength={280}
            placeholder="¡Gracias por tu visita! Déjanos tu opinión."
            className={inputCls}
          />
          <FieldError errors={fe.message} />
        </div>
      </fieldset>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          name="active"
          defaultChecked={values.active}
          className="h-4 w-4"
        />
        Negocio activo
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {pending ? "Guardando…" : submitLabel}
        </button>
        <Link
          href="/admin/businesses"
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
