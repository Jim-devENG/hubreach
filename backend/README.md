## Hubreach Backend (Fastify + TypeScript + Prisma)

Production-ready Node.js backend with Auth and Products CRUD.

### Stack

- Fastify (TypeScript), Zod validation
- Prisma ORM (PostgreSQL)
- JWT auth (access 15m) + DB-stored refresh tokens (30 days)
- Vitest + supertest
- ESLint + Prettier
- Docker + docker-compose
- GitHub Actions CI

### Requirements

- Node 20+
- pnpm (recommended)
- Docker (optional, for Postgres)

### Setup

1) Copy environment
```bash
cp .env.example .env
```

2) Start Postgres (option A: docker-compose)
```bash
docker compose up -d db
```

3) Install deps and setup DB
```bash
pnpm install
pnpm prisma migrate dev --name init
pnpm seed
```

4) Run in dev
```bash
pnpm dev
```

5) Build and start
```bash
pnpm build
pnpm start
```

### API

Base URL: `http://localhost:3000`

Health:
```bash
curl -s http://localhost:3000/api/health
```

#### Auth

Register:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"Password123!"}'
```

Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"Password123!"}'
```

Refresh access token:
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<REFRESH_TOKEN>"}'
```

Logout (invalidate refresh token):
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<REFRESH_TOKEN>"}'
```

Get current user:
```bash
curl -H "Authorization: Bearer <ACCESS_TOKEN>" \
  http://localhost:3000/api/auth/me
```

#### Products

Public list (paginated):
```bash
curl "http://localhost:3000/api/products?page=1&limit=10"
```

Public detail:
```bash
curl "http://localhost:3000/api/products/<PRODUCT_ID>"
```

Create (auth required):
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"name":"Widget","description":"Nice widget","priceCents":1299,"sku":"WID-001"}'
```

Update (auth required):
```bash
curl -X PUT http://localhost:3000/api/products/<PRODUCT_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"name":"Widget v2"}'
```

Delete (auth required):
```bash
curl -X DELETE http://localhost:3000/api/products/<PRODUCT_ID> \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

### Testing

Ensure DB is running and env is set, then:
```bash
pnpm test
```

Tests included:
- Register returns 201 and response shape
- Login returns tokens
- Create product (auth) returns 201 and persists
- Public product list returns items

### Useful Scripts

- `pnpm migrate` - run prisma migrate dev
- `pnpm seed` - seed DB
- `pnpm prisma:studio` - open Prisma Studio

### Docker

Build and run app + db:
```bash
docker compose up -d --build
```

### CI

GitHub Actions workflow runs lint, tests, build on pushes/PRs.


