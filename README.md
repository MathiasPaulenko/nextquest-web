# NextQuest

Descubre tu proxima aventura gamer con recomendaciones basadas en datos. NextQuest es una aplicacion web para gestionar tu biblioteca de videojuegos y obtener sugerencias inteligentes de que jugar a continuacion — sin IA generativa, con una formula transparente y configurable.

## Stack

| Capa | Tecnologia |
|---|---|
| Frontend | Vue 3 + Nuxt 4 + Pinia + Tailwind CSS |
| Backend | NestJS + TypeScript + Prisma ORM |
| Base de datos | SQLite (local) / PostgreSQL (Docker opcional) |
| Catalogo | IGDB (Twitch OAuth) con cache Prisma |
| Recomendador | Libreria TypeScript pura (`packages/recommender`) |
| Monorepo | pnpm workspaces + Turborepo |

## Caracteristicas

- **Autenticacion segura**: Cookies httpOnly + CSRF + Argon2id
- **Catalogo IGDB**: Busqueda e importacion de juegos reales con cache (TTL 7d/30d)
- **Biblioteca personal**: 5 estados (backlog, jugando, completado, abandonado, wishlist)
- **Motor de recomendacion**: Formula transparente con 6 factores y 4 presets
- **Onboarding wizard**: 3 pasos para personalizar la experiencia
- **Multi-idioma**: Espanol (default) + Ingles
- **Modo oscuro**: Tema por defecto con alternancia

## Inicio rapido

### Requisitos

- Node.js 20+
- pnpm 9+ (`corepack enable`)
- Cuenta de [Twitch Developer](https://dev.twitch.tv/console) (para IGDB)

### 1. Instalacion

```bash
git clone <repo>
cd nextquest-web
cp .env.example .env
# Edita .env con tus credenciales de Twitch
pnpm install
```

### 2. Desarrollo local

```bash
# SQLite (default)
pnpm run dev

# Con PostgreSQL (opcional)
docker compose --profile pg up -d
# Edita apps/api/prisma/schema.prisma para usar postgresql
# y apps/api/prisma.config.ts para DATABASE_URL
```

La app estara disponible en:
- **Web**: http://localhost:3000
- **API**: http://localhost:3001/api/v1
- **Swagger**: http://localhost:3001/api

### 3. Docker Compose (todo en contenedores)

```bash
cd infra/docker
docker compose up --build
```

## Arquitectura

```
nextquest-web/
├── apps/
│   ├── api/          # NestJS (auth, catalog, library, settings, recommend)
│   └── web/          # Nuxt 4 (What's Next?, library, search, onboarding, settings)
├── packages/
│   ├── shared-types/ # Enums y tipos compartidos
│   ├── recommender/  # Motor de recomendacion puro TypeScript
│   └── shared-config/# tsconfig compartidos
├── infra/docker/     # Docker Compose + Dockerfiles
└── docs/             # Documentacion del proyecto
```

## API Endpoints

| Recurso | Metodos |
|---|---|
| `/auth` | POST register, login, logout; GET me |
| `/catalog` | GET search; GET games/:id |
| `/library` | GET, POST, PATCH, DELETE |
| `/settings` | GET, PUT |
| `/recommend` | GET ?preset=SHORT_TIME \| COMPLETIONIST \| VARIETY \| BACKLOG_CLEANUP |

## CI

GitHub Actions ejecuta lint, typecheck y build en cada push a `main`.

## Capturas

*(Screenshots y video demo proximamente)*

## Licencia

MIT — Proyecto de portfolio.
