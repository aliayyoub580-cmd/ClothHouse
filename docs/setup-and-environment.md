# Setup and Environment

## Prerequisites

- Node.js 18 or newer.
- npm 8 or newer.
- A Supabase project.
- The schema in `supabase-schema.sql` applied to the Supabase database.

## Frontend Setup

From the repository root:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Run the frontend dev server:

```bash
npm run dev
```

The app runs at:

```text
http://localhost:3000
```

The Vite config proxies these paths to the backend:

- `/api` -> `http://localhost:5000`
- `/uploads` -> `http://localhost:5000`

## Backend Setup

From the repository root:

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
SUPABASE_URL=your-supabase-project-url
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=replace-with-a-strong-secret
ADMIN_EMAIL=admin@glowweave.pk
ADMIN_PASSWORD=admin123
FRONTEND_URL=http://localhost:3000
```

Run the backend in development:

```bash
npm run dev
```

Run the backend in production mode:

```bash
npm start
```

The API runs at:

```text
http://localhost:5000
```

## Supabase Setup

1. Create a Supabase project.
2. Open the Supabase SQL Editor.
3. Run the full contents of `supabase-schema.sql`.
4. Create the expected storage buckets.

Expected buckets:

- `product-images` public.
- `review-media` public.
- `blog-images` public.
- `site-assets` public.
- `payment-proofs` private.
- `videos` public.

## Build Commands

Build the frontend:

```bash
cd frontend
npm run build
```

Preview the built frontend:

```bash
cd frontend
npm run preview
```

Start the backend:

```bash
cd backend
npm start
```

## Important Environment Notes

The frontend Supabase client falls back to placeholder values if `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` are missing. That prevents immediate crashes but does not provide a real database connection.

The backend Supabase client also has placeholder fallbacks. For real operation, always set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

The backend uses `JWT_SECRET` to sign admin tokens. A strong secret is required outside local development.

`FRONTEND_URL` controls CORS. In production, set it to the deployed frontend origin.

