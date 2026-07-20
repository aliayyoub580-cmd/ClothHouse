# ClothHouse documentation

This directory contains the detailed technical and operational documentation for ClothHouse, a React, Express, and Supabase clothing e-commerce application.

## Documentation map

| Document | Contents |
| --- | --- |
| [Project overview](project-overview.md) | Application goals, architecture, features, and major workflows |
| [Setup and environment](setup-and-environment.md) | Local installation, environment variables, Supabase setup, and startup commands |
| [Frontend guide](frontend-guide.md) | React structure, routes, contexts, components, styling, cart, and checkout |
| [Backend API guide](backend-api-guide.md) | Express server, middleware, endpoints, authentication, uploads, and errors |
| [Database guide](database-guide.md) | Schema, relationships, migrations, storage, and operational data notes |
| [Admin and operations](admin-and-operations.md) | Admin dashboard, account setup, order/payment workflows, and production operations |

For the fastest setup path, begin with the repository's [main README](../README.md), then use the focused guides above when configuring or extending a specific layer.

## Local URLs

| Service | URL |
| --- | --- |
| Storefront | `http://localhost:3000` |
| Backend API | `http://localhost:5000` |
| API health check | `http://localhost:5000/api/health` |
| Admin login | `http://localhost:3000/admin/login` |
| Order tracking | `http://localhost:3000/track-order` |

## Admin login

The configured demo administrator account is:

- Email: `admin@gmail.com`
- Password: `admin123`

The account is held in the Supabase `admins` table with a bcrypt password hash. Because these credentials are documented publicly, replace them before production deployment.

To create or reset the account:

```powershell
cd backend
$env:SEED_ADMIN_EMAIL='admin@gmail.com'
$env:SEED_ADMIN_PASSWORD='admin123'
node scripts/upsertAdmin.js
```

## Environment summary

Frontend `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Backend `backend/.env`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
FRONTEND_URL=http://localhost:3000
PORT=5000
JWT_SECRET=replace-with-a-long-random-secret
```

Real environment values must remain outside Git. Only the `.env.example` templates belong in the repository.

## Development commands

Frontend:

```bash
npm install
npm run dev
```

Backend:

```bash
cd backend
npm install
npm run dev
```

Production frontend validation:

```bash
npm run build
```

## Operational checklist

- Run the complete schema or applicable migrations in Supabase.
- Configure frontend and backend environment variables.
- Create/reset the database-backed admin account.
- Confirm `/api/health` responds.
- Confirm products load from `/api/products`.
- Test cart, checkout, order creation, and public tracking.
- Test admin login and protected dashboard routes.
- Use private storage and restricted access for payment proofs.
- Replace demo credentials and rotate `JWT_SECRET` before production.
