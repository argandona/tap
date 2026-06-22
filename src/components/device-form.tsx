"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { DeviceFormState } from "@/lib/actions/devices";

type BusinessOption = { id: string; name: string };

export type DeviceFormValues = {
  label: string;
  businessId: string;
  active: boolean;
};

const EMPTY: DeviceFormValues = { label: "", businessId: "", active: true };
const initialState: DeviceFormState = { error: null };

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-xs text-red-600">{errors[0]}</p>;
}

export function DeviceForm({
  action,
  businesses,
  values = EMPTY,
  submitLabel = "Guardar",
}: {
  action: (
    state: DeviceFormState,
    formData: FormData,
  ) => Promise<DeviceFormState>;
  businesses: BusinessOption[];
  values?: DeviceFormValues;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const fe = state.fieldErrors ?? {};
  const inputCls =
    "rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none";

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-5">
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="label" className="text-sm font-medium text-gray-700">
          Etiqueta <span className="font-normal text-gray-400">(opcional)</span>
        </label>
        <input
          id="label"
          name="label"
          defaultValue={values.label}
          placeholder="Stand barra, mesa 4…"
          className={inputCls}
        />
        <FieldError errors={fe.label} />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="businessId"
          className="text-sm font-medium text-gray-700"
        >
          Negocio
        </label>
        <select
          id="businessId"
          name="businessId"
          defaultValue={values.businessId || businesses[0]?.id || ""}
          className={inputCls}
        >
          {businesses.length === 0 && <option value="">— sin negocios —</option>}
          {businesses.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <FieldError errors={fe.businessId} />
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          name="active"
          defaultChecked={values.active}
          className="h-4 w-4"
        />
        Dispositivo activo
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending || businesses.length === 0}
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {pending ? "Guardando…" : submitLabel}
        </button>
        <Link
          href="/admin/devices"
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
