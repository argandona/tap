"use client";

import { useActionState } from "react";
import {
  updateMyBranding,
  type BrandingFormState,
} from "@/lib/actions/branding";

export type BrandingValues = {
  logoUrl: string;
  brandColor: string;
  message: string;
};

const initialState: BrandingFormState = { error: null };

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-xs text-red-600">{errors[0]}</p>;
}

export function BrandingForm({ values }: { values: BrandingValues }) {
  const [state, formAction, pending] = useActionState(
    updateMyBranding,
    initialState,
  );
  const fe = state.fieldErrors ?? {};
  const inputCls =
    "rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none";

  return (
    <form action={formAction} className="flex max-w-lg flex-col gap-4">
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          Branding actualizado.
        </p>
      )}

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
        <label htmlFor="brandColor" className="text-sm font-medium text-gray-700">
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
          Mensaje de la landing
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

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
      >
        {pending ? "Guardando…" : "Guardar branding"}
      </button>
    </form>
  );
}
