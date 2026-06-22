"use client";

import { useEffect, useState } from "react";

function CopyRow({ label, url }: { label: string; url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard no disponible */
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="w-10 shrink-0 text-xs font-medium text-gray-500">
        {label}
      </span>
      <code className="flex-1 truncate rounded bg-gray-50 px-2 py-1 text-xs text-gray-700">
        {url}
      </code>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 rounded border border-gray-300 px-2 py-1 text-xs text-gray-600 hover:bg-gray-50"
      >
        {copied ? "¡Copiado!" : "Copiar"}
      </button>
    </div>
  );
}

/** Muestra la URL /d/{id} y sus variantes nfc/qr, con copia al portapapeles. */
export function DeviceUrl({ deviceId }: { deviceId: string }) {
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const base = `${origin}/d/${deviceId}`;

  return (
    <div className="flex flex-col gap-2">
      <CopyRow label="Base" url={base} />
      <CopyRow label="NFC" url={`${base}?src=nfc`} />
      <CopyRow label="QR" url={`${base}?src=qr`} />
    </div>
  );
}
