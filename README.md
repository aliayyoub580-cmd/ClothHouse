# ClothHouse

ClothHouse is a full-stack Pakistani women's clothing e-commerce application. It includes a responsive storefront, product catalogue, cart and checkout, payment-proof uploads, order tracking, customer accounts, and an administration dashboard.

## Features

### Storefront

- Responsive home page with hero slider, featured products, collections, banners, reviews, FAQs, videos, and blog previews
- Product catalogue with search, filtering, sorting, categories, fabrics, collections, product types, and sale items
- Product detail pages with image galleries, variants, sizing, stock information, related products, and reviews
- Persistent shopping cart stored in the browser
- Guest and authenticated checkout
- Cash on delivery, JazzCash, Easypaisa, and bank-transfer payment methods
- Payment-proof uploads for online payments
- Multiple delivery methods with calculated shipping prices and estimates
- Order confirmation and public order tracking by order ID and phone number
- Customer registration, login, profile, and order history
- Blog, FAQ, reviews, contact, about, and policy pages

### Admin dashboard

- Dashboard statistics and recent-order overview
- Product, collection, order, payment, review, blog, FAQ, subscriber, banner, hero, header, video, and site-setting management
- Order and payment status workflows
- Profit and sales analytics
- JWT-protected admin routes
- Database-backed admin accounts with bcrypt password hashing

## Technology

| Area | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Tailwind CSS |
| UI and animation | Framer Motion, Swiper, React Icons, React Hot Toast |
| API | Node.js, Express |
| Database and storage | Supabase/PostgreSQL, Supabase Storage |
| Authentication | Supabase Auth for customers, JWT and bcrypt for administrators |
| Security | Helmet, CORS, rate limiting, upload validation |

## Project structure

```text
ClothHouse/
|-- Database/
|   |-- migrations/             # Incremental database migrations
|   `-- supabase-schema.sql     # Complete database schema
|-- backend/
|   |-- data/                   # Server-owned fallback catalogue
|   |-- lib/                    # Supabase server client
|   |-- middleware/             # JWT authentication and uploads
|   |-- routes/                 # Express API routes
|   |-- scripts/                # Administrative setup scripts
|   |-- .env.example
|   `-- package.json
|-- docs/                       # Detailed project documentation
|-- public/                     # Public images, robots.txt, sitemap
|-- src/
|   |-- components/             # Shared, layout, checkout, home, and admin UI
|   |-- config/                 # Shipping configuration
|   |-- context/                # Cart, customer auth, and admin auth
|   |-- data/                   # Storefront fallback/demo content
|   |-- hooks/                  # Shared React hooks
|   |-- lib/                    # Frontend Supabase client
|   `-- pages/                  # Public and admin pages
|-- .env.example
|-- package.json
`-- vite.config.js
```

## Prerequisites

- Node.js 18 or newer
- npm 8 or newer
- A Supabase project

## Installation

Clone the repository and install both sets of dependencies:

```bash
git clone https://github.com/aliayyoub580-cmd/ClothHouse.git
cd ClothHouse
npm install
cd backend
npm install
cd ..
```

## Environment configuration

Create the frontend environment file from the example:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Create `backend/.env` from `backend/.env.example`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
FRONTEND_URL=http://localhost:3000
PORT=5000
JWT_SECRET=replace-with-a-long-random-secret
```

Never expose `SUPABASE_SERVICE_ROLE_KEY` or commit either real `.env` file.

## Database setup

1. Create a Supabase project.
2. Open the Supabase SQL Editor.
3. Run [`Database/supabase-schema.sql`](Database/supabase-schema.sql).
4. For an existing installation, review and run the scripts in [`Database/migrations`](Database/migrations) instead.
5. Confirm that the `admins`, `products`, `orders`, and `order_items` tables were created.

The backend uses the Supabase service-role key and must never be bundled into frontend code.

## Admin credentials

Admin login URL: `http://localhost:3000/admin/login`

| Field | Value |
| --- | --- |
| Email | `admin@gmail.com` |
| Password | `admin123` |

This account is stored in the `admins` database table, and its password is stored as a bcrypt hash. These are demo credentials published in this repository; change the password before deploying publicly.

To create or reset the account from PowerShell:

```powershell
cd backend
$env:SEED_ADMIN_EMAIL='admin@gmail.com'
$env:SEED_ADMIN_PASSWORD='admin123'
node scripts/upsertAdmin.js
```

## Running locally

Start the backend in one terminal:

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:5000`.

Start the frontend in another terminal:

```bash
npm run dev
```

The storefront runs at `http://localhost:3000`. Vite proxies `/api` and `/uploads` requests to the backend during development.

## Production build

Build the frontend:

```bash
npm run build
```

The production frontend is written to `dist/`.

Start the production API:

```bash
cd backend
npm start
```

Set production environment variables through the hosting provider rather than committing them to Git.

## Vercel Services deployment

The repository is configured as one Vercel project containing two Services:

- `frontend`: Vite, rooted at the repository root, publicly routed at `/`
- `backend`: Express, rooted at `backend`, publicly routed at `/api`

In the Vercel project settings, select **Services** as the project framework. The root `vercel.json` builds both services together, sends `/api/*` to Express without stripping the `/api` prefix, sends all other traffic to Vite, and preserves React Router deep links with an SPA fallback.

Configure these variables in Vercel for Production, Preview, and Development as appropriate:

| Variable | Used by | Required |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Frontend build | Yes |
| `VITE_SUPABASE_ANON_KEY` | Frontend build | Yes |
| `SUPABASE_URL` | Backend runtime | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend runtime | Yes |
| `JWT_SECRET` | Backend runtime | Yes |
| `FRONTEND_URL` | Backend CORS | Optional for same-origin Services; set to the production origin when needed |

Do not set `PORT` on Vercel; the Express service is invoked by Vercel. Relative frontend URLs such as `/api/products` work unchanged in local development and production. The existing Vite proxy continues to send them to `http://localhost:5000` during `npm run dev`.

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Storefront home |
| `/collection` | Product catalogue |
| `/cart` | Shopping cart |
| `/checkout` | Checkout |
| `/track-order` | Public order tracking |
| `/profile` | Customer profile and orders |
| `/admin/login` | Administrator login |
| `/admin` | Admin dashboard |

The Express API is served under `/api`, including `/api/products`, `/api/orders`, `/api/admin`, `/api/settings`, and the remaining content-management endpoints.

## Security notes

- Real environment files, dependencies, build output, logs, uploads, and payment proofs are excluded by `.gitignore`.
- Admin passwords are hashed with bcrypt and are not stored as plaintext in the database.
- Admin sessions use signed JWTs.
- The login endpoint and general API are rate-limited.
- Uploaded files are validated and size-limited.
- Payment proofs should be stored in a private bucket in production.
- Replace the documented demo admin password before exposing the application publicly.

## Documentation

- [Documentation index](docs/README.md)
- [Project overview](docs/project-overview.md)
- [Frontend guide](docs/frontend-guide.md)
- [Backend API guide](docs/backend-api-guide.md)
- [Database guide](docs/database-guide.md)
- [Admin and operations](docs/admin-and-operations.md)
- [Setup and environment](docs/setup-and-environment.md)

## License

No license has been specified. Add a license file before distributing or accepting external contributions.
