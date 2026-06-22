"use client";

import { useEffect, useRef } from "react";

/**
 * Dispara un único registro de escaneo al cargar la landing.
 * Los previewers que no ejecutan JS nunca llegan aquí; el filtro de UA del
 * servidor es la segunda capa.
 */
export function ScanTracker({
  deviceId,
  src,
}: {
  deviceId: string;
  src: string | null;
}) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    const payload = JSON.stringify({ deviceId, src });

    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/track/scan",
        new Blob([payload], { type: "application/json" }),
      );
    } else {
      void fetch("/api/track/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      });
    }
  }, [deviceId, src]);

  return null;
}
