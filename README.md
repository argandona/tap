# TAP — SaaS de stands NFC/QR para reseñas de Google

Plataforma/backoffice para vender stands físicos NFC/QR a negocios locales y medir
**escaneos, clics y conversión** hacia el destino de reseñas (Google y otros).

La fuente de verdad del producto es [`CLAUDE.md`](./CLAUDE.md).

## Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS**
- **PostgreSQL** + **Prisma 7** (driver adapter `@prisma/adapter-pg`)
- **Auth.js v5** (Credentials + JWT)
- Deploy en **Vercel**

> Prisma 7 usa el generador `prisma-client` (cliente generado en
> `src/generated/prisma`) y **driver adapters**: el cliente se construye con
> `PrismaPg`, no lee `DATABASE_URL` automáticamente en runtime.

## Requisitos

- Node.js 20+ (probado en 24)
- Una base de datos PostgreSQL

## Puesta en marcha (desarrollo)

1. **Instalar dependencias**

   ```bash
   npm install
   ```

2. **Variables de entorno**

   Copia el ejemplo y completa los valores:

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL` — conexión a Postgres.
   - `AUTH_SECRET` — `npx auth secret` (o 32 bytes aleatorios en base64).
   - `HASH_SALT` — salt aleatorio para hashear IPs (privacidad, Ley 29733).
   - `GOOGLE_MAPS_API_KEY` — *opcional*; habilita la conexión asistida (Places).
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` — credenciales del admin que crea el seed.

3. **Base de datos**

   **Opción A — Prisma Postgres local (sin registro, offline):**

   ```bash
   npx prisma dev
   ```

   Copia el `DATABASE_URL` (y `SHADOW_DATABASE_URL`) que imprime a tu `.env`.
   Deja ese proceso corriendo en otra terminal. Luego, en este servidor local,
   sincroniza el esquema con:

   ```bash
   npx prisma db push
   ```

   > El *migrate engine* de Prisma no opera contra el emulador local; en local se
   > usa `db push`. Las **migraciones** (`prisma/migrations/`) se aplican en
   > producción con `prisma migrate deploy` contra Neon/Supabase.

   **Opción B — Neon / Supabase / Postgres real:**

   ```bash
   npx prisma migrate deploy   # aplica prisma/migrations
   ```

4. **Seed** (plan "Free" + usuario admin)

   ```bash
   npm run db:seed
   ```

5. **Arrancar la app**

   ```bash
   npm run dev
   ```

   App en http://localhost:3000.

## Scripts

| Script | Acción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Build de producción / arranque |
| `npm run lint` | ESLint |
| `npm test` | Tests unitarios (Vitest) |
| `npm run test:watch` | Tests en modo watch |
| `npm run db:migrate` | `prisma migrate dev` (Postgres real) |
| `npm run db:seed` | Sembrar plan Free + admin |
| `npm run db:studio` | Prisma Studio |

## Estructura

```
prisma/
  schema.prisma        # 6 tablas (ver CLAUDE.md)
  migrations/          # baseline 0_init (deploy en prod)
  seed.ts              # plan Free + admin
src/
  app/                 # App Router
  generated/prisma/    # cliente Prisma generado (gitignored)
  lib/prisma.ts        # singleton del cliente (con driver adapter)
```

## Notas de despliegue (Vercel)

- Definir `DATABASE_URL`, `AUTH_SECRET`, `HASH_SALT` (y opcional `GOOGLE_MAPS_API_KEY`)
  como variables de entorno del proyecto.
- `prisma generate` corre en el build; aplicar migraciones con `prisma migrate deploy`.
