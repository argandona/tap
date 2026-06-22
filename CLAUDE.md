# CLAUDE.md — Build spec: SaaS de stands NFC/QR para reseñas de Google

> **Instrucción para Claude Code:** este archivo es la fuente de verdad del proyecto. Las decisiones de la sección "Decisiones cerradas" **ya están tomadas — no las cuestiones ni pidas confirmación.** Ejecuta los pasos de la sección "Plan de ejecución" en orden, **un módulo por vez**, haciendo commit al cerrar cada uno. No agregues funcionalidad fuera del alcance del MVP.

> **Nota de entorno (añadida durante scaffolding):** el proyecto se generó con **Next.js 16** (App Router). Hay breaking changes respecto a versiones previas. Ver `AGENTS.md` y `node_modules/next/dist/docs/` ante dudas de API.

---

## Qué construimos

Plataforma SaaS/backoffice para un negocio que vende **stands físicos NFC/QR** a negocios locales para conseguir más reseñas en Google.

Flujo: el negocio compra un stand NFC/QR → su cliente final acerca el celular o escanea → llega a una landing personalizada del negocio → toca el botón de acción → se le redirige al **destino** configurado de ese negocio. El caso principal es reseñas de Google, pero el destino es **genérico** (Google, Tripadvisor, Instagram, etc.) para soportar multi-vertical sin refactor. El sistema mide **escaneos, clics y conversión**.

Dos roles: **administrador general** (gestiona negocios, dispositivos, ve todo) y **cliente/negocio** (ve sus métricas y edita su landing).

---

## Stack (fijo)

- Next.js 14+ (App Router) + TypeScript
- Tailwind CSS
- PostgreSQL (Neon o Supabase)
- Prisma ORM
- Auth.js (autenticación)
- Deploy en Vercel

---

## Decisiones cerradas (NO preguntar)

1. **URL del stand:** la landing es **por dispositivo**: `/d/{deviceId}`.
2. **NFC vs QR:** se diferencian por query param: `/d/{deviceId}?src=nfc` o `?src=qr`. Sin `src` → `desconocido`.
3. **Filtrado de bots:** todo evento de escaneo **debe** filtrar user-agents de bots/previewers (WhatsApp, Messenger, Slack, antivirus, crawlers) y **deduplicar** por `(deviceId + IP hasheada)` en ventana de ~30 min. Esto es obligatorio: sin ello la métrica principal queda inflada.
4. **Privacidad (Ley 29733, Perú):** **no se guarda IP cruda.** Solo hasheada (SHA-256 + salt) para deduplicar. User-agent se guarda resumido.
5. **Ratio de conversión:** 0 escaneos → ratio = 0 (nunca dividir por cero).
6. **Planes:** tabla `plans` **solo como dato**, sembrada con un plan "Free" al que apuntan todos los negocios. **Sin facturación ni pagos.** El enforcement de límites por plan es fase posterior.
7. **Destino genérico (no hardcodear Google):** el negocio tiene un `destination_type` (enum: `GOOGLE`, `TRIPADVISOR`, `INSTAGRAM`, `OTHER`; default `GOOGLE`) y un `destination_url`. La landing y el botón adaptan etiqueta y redirección según el tipo. El MVP arranca con `GOOGLE`, pero el modelo y la UI no asumen que sea el único.
8. **Método de conexión del destino:**
   - **Manual (base, universal):** el negocio o el admin pega directamente el `destination_url`. Funciona para cualquier `destination_type`, sin dependencias externas. Esta es la vía que debe funcionar siempre.
   - **Asistido (solo Google, opcional):** buscador conectado a Google Places que resuelve el negocio en Google Maps y auto-genera el link de reseñas (`https://search.google.com/local/writereview?placeid={placeId}`). Requiere `GOOGLE_MAPS_API_KEY`. Si la key no está configurada, se oculta y se usa solo el modo manual. **No bloquea el MVP.**

---

## Modelo de datos (Prisma → PostgreSQL)

Seis tablas:

- `users` — admin y clientes; rol; FK a negocio (si es cliente).
- `businesses` — datos, `destination_type` + `destination_url` (default `GOOGLE`), branding (logo, color, mensaje), estado activo/inactivo, FK a plan.
- `plans` — catálogo (nombre, precio, límites como máx. dispositivos). Sembrar con "Free". Sin lógica de cobro.
- `devices` — dispositivos NFC/QR asignados a un negocio.
- `scan_events` — escaneos ya filtrados/deduplicados (fecha, negocio, dispositivo, `src`, UA resumido, IP hasheada).
- `review_click_events` — clics hacia el destino configurado (mismos campos asociables).

Las métricas (totales, ratio, series por día/semana/mes) se **calculan** sobre estos eventos, no se almacenan agregadas.

---

## Convenciones

- Código limpio, tipado estricto, organizado por módulo. App Router.
- Server Components por defecto; Client Components solo donde haya interactividad.
- Validación de entrada (zod o equivalente) en todos los endpoints/actions.
- Variables de entorno en `.env` (no commitear): `DATABASE_URL`, `AUTH_SECRET`, `HASH_SALT`, y opcional `GOOGLE_MAPS_API_KEY` (solo para la conexión asistida; sin ella, modo manual). Mantener `.env.example` actualizado.
- **Un commit por módulo terminado**, mensaje descriptivo.
- No instalar dependencias ni features que el MVP no requiera.

---

## Plan de ejecución

### Paso 0 — Scaffolding
1. Crear app Next.js + TS + Tailwind + App Router.
2. Instalar y configurar Prisma + Auth.js.
3. Definir el `schema.prisma` con las 6 tablas, correr la primera migración.
4. Seed: crear plan "Free" y un usuario admin inicial.
5. Dejar `.env.example` y `README` con pasos de arranque.

### Pasos 1–8 — Módulos (en este orden, uno por vez)

Para **cada** módulo: antes de codear, escribe su **Definición de Hecho** (pantallas/endpoints que incluye, casos borde que cubre, qué queda fuera). Impleméntalo, verifica que corre, haz commit, y recién entonces pasa al siguiente.

1. **Auth** — login admin + cliente, roles y permisos, protección de rutas por rol.
2. **CRUD de negocios** (admin) — crear/editar, **configurar destino**: modo manual (pegar `destination_url` para cualquier `destination_type`) y, si hay `GOOGLE_MAPS_API_KEY`, modo asistido (buscar el negocio en Google Maps vía Places y auto-resolver el link de reseñas). Activar/desactivar, asignar plan.
3. **CRUD de dispositivos** (admin) — crear/editar, asignar a negocio, generar la URL `/d/{deviceId}`.
4. **Landing pública** `/d/{deviceId}` — logo, nombre, mensaje, botón de acción cuya etiqueta se adapta al `destination_type` (ej. "Dejar reseña en Google", "Síguenos en Instagram"); diseño limpio, responsive y rápido.
5. **Tracking de escaneos** — registrar al cargar la landing, **con filtro de bots + dedup** (decisión 3 y 4).
6. **Tracking de clics** — registrar al tocar el botón, luego redirigir al `destination_url` del negocio.
7. **Dashboard admin** — resumen general + estadísticas por negocio (escaneos, clics, conversión, estado).
8. **Dashboard cliente** — sus métricas, ratio, historial por día/semana/mes, enlace activo, vista de sus dispositivos, edición de branding de su landing.

---

## Fuera del MVP (NO construir ahora)

- Integración con Google Business Profile API para **leer reseñas reales** (distinto de Places, que solo resuelve el link de conexión y sí está permitido en el módulo 2).
- Per-device multi-destino (un negocio con stands apuntando a destinos distintos): el modelo genérico ya lo deja preparado, pero el override por dispositivo es evolución posterior.
- Facturación / pagos (Stripe, webhooks, ciclos de cobro).
- Enforcement de límites por plan.

El MVP solo mide escaneos, clics y conversión, y deja el plan como dato.
