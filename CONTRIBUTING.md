# Contribuir a NextQuest

Gracias por querer contribuir. Esto es lo que necesitás saber.

## Setup local

Requisitos: Node.js 20+ y pnpm 9+.

```bash
cp .env.example .env
# Completá IGDB_CLIENT_ID e IGDB_CLIENT_SECRET (https://dev.twitch.tv/console)
pnpm install

cd apps/api
pnpm exec prisma generate
pnpm exec prisma migrate deploy
cd ../..

# Los paquetes internos se importan desde dist/ — compilalos antes del primer dev
pnpm --filter @nextquest/shared-types --filter @nextquest/recommender run build

pnpm run dev
```

Web en http://localhost:3000, API en http://localhost:3001/api/v1, Swagger en http://localhost:3001/api.

## Estructura

- `apps/api` — NestJS + Prisma (SQLite en `apps/api/dev.db`)
- `apps/web` — Nuxt 3 + Pinia + Tailwind
- `packages/recommender` — motor de recomendación, TypeScript puro y testeable
- `packages/shared-types` — enums y tipos compartidos entre front y back

Si modificás algo en `packages/`, corré `pnpm --filter <paquete> run build` para que los cambios se reflejen.

## Antes de hacer un PR

```bash
pnpm run typecheck
pnpm run lint
pnpm run format
```

La CI corre typecheck y build; si pasa ahí, pasa en GitHub.

## Convenciones

- **Commits**: Conventional Commits en inglés (`feat:`, `fix:`, `refactor:`, `docs:`...), atómicos
- **TypeScript**: estricto, sin `any` salvo justificación
- **Prisma**: migraciones versionadas, nunca editar una migración ya aplicada
- **Secrets**: nunca commitear `.env` ni credenciales

## Proceso

1. Abrí un issue o comentá uno existente antes de trabajar en algo grande
2. Forkeá, creá una rama descriptiva (`feat/store-filter`), hacé el PR
3. Describí qué cambia y cómo probarlo en el template del PR
