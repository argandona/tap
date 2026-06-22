"use client";

import { useState } from "react";

type PlaceCandidate = {
  placeId: string;
  name: string;
  address: string;
  reviewUrl: string;
};

export function PlacesSearch({
  onSelect,
}: {
  onSelect: (c: PlaceCandidate) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function search() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/places?q=${encodeURIComponent(query)}`,
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error en la búsqueda");
      setResults(data.results ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error en la búsqueda");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-dashed border-gray-300 p-3">
      <p className="mb-2 text-xs font-medium text-gray-600">
        Conexión asistida (Google): busca el negocio y autocompleta el enlace de
        reseñas.
      </p>
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              search();
            }
          }}
          placeholder="Nombre y ciudad del negocio"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
        />
        <button
          type="button"
          onClick={search}
          disabled={loading || query.trim().length < 3}
          className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {loading ? "Buscando…" : "Buscar"}
        </button>
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {results.length > 0 && (
        <ul className="mt-2 divide-y divide-gray-100 rounded-lg border border-gray-200">
          {results.map((r) => (
            <li key={r.placeId}>
              <button
                type="button"
                onClick={() => onSelect(r)}
                className="flex w-full flex-col items-start px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                <span className="font-medium text-gray-900">{r.name}</span>
                <span className="text-xs text-gray-500">{r.address}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
