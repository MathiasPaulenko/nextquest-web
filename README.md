# NextQuest

¿Tenés el backlog lleno y no sabés qué jugar? NextQuest te recomienda tu próximo juego con una fórmula transparente y configurable — nada de IA generativa ni cajas negras: cada recomendación muestra el desglose de factores que la produjo.

Es una app web para gestionar tu biblioteca de videojuegos, importar juegos reales del catálogo de IGDB y recibir sugerencias según tu tiempo disponible, tus géneros favoritos y cuánto lleva cada juego esperándote.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | Vue 3 + Nuxt 3 + Pinia + Tailwind CSS |
| Backend | NestJS + TypeScript + Prisma 7 |
| Base de datos | SQLite (local) / PostgreSQL (Docker opcional) |
| Catálogo | IGDB (OAuth de Twitch) con caché en Prisma |
| Duraciones | HowLongToBeat |
| Recomendador | Librería TypeScript pura (`packages/recommender`) |
| Monorepo | pnpm workspaces + Turborepo |

## Características

- **Catálogo IGDB**: búsqueda e importación de juegos reales con portadas, géneros, plataformas y caché en base de datos
- **Biblioteca personal**: 6 estados (backlog, en curso, completado, abandonado, wishlist, ocasional), prioridad y notas
- **Motor de recomendación**: 6 factores ponderados (duración, afinidad de género, antigüedad en backlog, prioridad, variedad, probabilidad de completar) y 7 presets
- **Vistas**: "What's Next?" (recomendaciones), biblioteca en tarjetas y tabla, wishlist, estadísticas, detalle de juego
- **Extras**: compatibilidad Steam Deck, tiendas por juego, modo oscuro, interfaz en español e inglés

## Inicio rápido

### Requisitos

- Node.js 20+
- pnpm 9+ (`npm i -g pnpm`)
- Cuenta de [Twitch Developer](https://dev.twitch.tv/console) para las credenciales de IGDB

### 1. Instalación

```bash
git clone https://github.com/MathiasPaulenko/nextquest-web.git
cd nextquest-web
cp .env.example .env
# Editá .env con tu IGDB_CLIENT_ID e IGDB_CLIENT_SECRET
pnpm install
```

### 2. Base de datos y paquetes internos

```bash
cd apps/api
pnpm exec prisma generate
pnpm exec prisma migrate deploy
cd ../..

# Los packages internos exportan desde dist/ — hay que compilarlos una vez
pnpm --filter @nextquest/shared-types --filter @nextquest/recommender run build
```

Si querés datos de ejemplo:

```bash
pnpm --filter @nextquest/api run seed:library
```

### 3. Desarrollo

```bash
pnpm run dev
```

En Windows también podés usar `.\start.ps1`, que verifica el entorno, libera los puertos y levanta todo.

La app queda en:

- **Web**: http://localhost:3000
- **API**: http://localhost:3001/api/v1
- **Swagger**: http://localhost:3001/api

### Docker Compose (todo en contenedores)

```bash
cd infra/docker
docker compose up --build
```

Con PostgreSQL en lugar de SQLite: `docker compose --profile pg up -d` y ajustar `DATABASE_URL` en `apps/api/.env` y el provider en `apps/api/prisma/schema.prisma`.

## Arquitectura

```
nextquest-web/
├── apps/
│   ├── api/               # NestJS: catalog, igdb, library, recommend
│   └── web/               # Nuxt 3: páginas, stores Pinia, locales es/en
├── packages/
│   ├── shared-types/      # Enums y tipos compartidos
│   ├── recommender/       # Motor de recomendación puro, sin dependencias externas
│   └── shared-config/     # tsconfig y eslint compartidos
└── infra/docker/          # Dockerfiles y docker-compose
```

## API

| Recurso | Métodos |
|---|---|
| `/health` | GET |
| `/catalog` | GET `search?q=`, GET `games/:id`, GET `games/:id/detail`, GET `preview/:igdbId`, POST `import/:igdbId` |
| `/library` | GET, POST, GET `game/:gameId`, PATCH `:id`, DELETE `:id` |
| `/recommend` | GET `?preset=` |

Presets disponibles: `HIGHEST_SCORE` (default), `SHORTEST`, `NEWEST`, `OLDEST`, `BACKLOG_CLEANUP`, `COMPLETIONIST`, `BALANCED`.

## Cómo funciona el recomendador

Cada juego del backlog recibe un score calculado como suma ponderada de 6 factores:

- **Duración** — cuánto cuesta terminarlo según HowLongToBeat
- **Afinidad de género** — qué géneros jugás más
- **Antigüedad en backlog** — cuánto lleva esperando
- **Prioridad** — la que le asignaste vos
- **Variedad** — evita recomendar siempre lo mismo
- **Probabilidad de completar** — balance duración/rating

Los presets solo cambian los pesos. La respuesta incluye el desglose completo de factores, así que siempre podés ver por qué te sugirió ese juego.

## CI

GitHub Actions corre typecheck y build en cada push a `main` (ver `.github/workflows/ci.yml`).

## Licencia

MIT — Proyecto de portfolio.
