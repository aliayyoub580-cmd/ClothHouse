# Backend API Guide

## Stack

The backend is an Express API using:

- `express` for routing.
- `@supabase/supabase-js` for database and storage access.
- `jsonwebtoken` for admin JWT auth.
- `bcryptjs` for admin password verification.
- `multer` for file upload parsing.
- `helmet` for security headers.
- `cors` for frontend origin access.
- `express-rate-limit` for request limiting.
- `dotenv` for environment variables.

## Server Entrypoint

`backend/index.js` creates the Express app, applies middleware, registers routes, exposes a health check, and starts the server.

Global middleware:

- `helmet()` for HTTP security headers.
- `cors()` with origin from `FRONTEND_URL` or `http://localhost:3000`.
- JSON and URL-encoded body parsing with `10mb` limits.
- Static `/uploads` serving from `backend/uploads`.
- General `/api` rate limit of 100 requests per 15 minutes.
- Stricter `/api/admin/login` limit of 10 requests per 15 minutes.

On startup, the backend calls `backend/lib/seeder.js`.

## Authentication

Admin-only routes use `backend/middleware/auth.js`.

The middleware expects:

```http
Authorization: Bearer <jwt>
```

The JWT must verify with `JWT_SECRET` and include `role: "admin"`. Invalid, missing, or expired tokens return unauthorized responses.

Customer-facing order routes do not require JWT auth in the current implementation.

## Uploads

`backend/middleware/upload.js` uses Multer memory storage. Allowed extensions:

- `jpeg`
- `jpg`
- `png`
- `gif`
- `webp`
- `mp4`
- `mov`
- `avi`

Maximum file size is `10MB`.

Route handlers then upload accepted files to the relevant Supabase storage buckets or save URLs in the database.

## API Routes

All routes are mounted below `/api`.

### Health

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Returns API health status and timestamp. |

### Admin Auth

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/admin/login` | Public | Validates admin credentials and returns a JWT. |
| GET | `/api/admin/me` | Admin | Returns current admin token data. |

### Products

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/products` | Public | Lists active products. |
| GET | `/api/products/:slug` | Public | Gets one active product by slug. |
| GET | `/api/products/admin/all` | Admin | Lists products for admin, including inactive records. |
| POST | `/api/products` | Admin | Creates a product with optional `image` and `hover_image` uploads. |
| PUT | `/api/products/:id` | Admin | Updates a product with optional image uploads. |
| DELETE | `/api/products/:id` | Admin | Deletes a product. |

### Orders

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/orders` | Public | Creates an order and accepts optional `payment_proof` upload. |
| GET | `/api/orders/customer` | Public | Lists customer orders by query context. |
| POST | `/api/orders/track` | Public | Tracks an order. |
| GET | `/api/orders/payments` | Admin | Lists orders for payment review. |
| GET | `/api/orders` | Admin | Lists all orders. |
| PATCH | `/api/orders/:id/status` | Admin | Updates order and payment status fields. |
| PATCH | `/api/orders/:id/cancel` | Public | Cancels an order when allowed. |
| DELETE | `/api/orders/:id` | Admin | Deletes an order. |

### Reviews

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/reviews` | Public | Lists active reviews. |
| POST | `/api/reviews` | Admin | Creates a review with optional `image_file`. |
| PUT | `/api/reviews/:id` | Admin | Updates a review with optional `image_file`. |
| DELETE | `/api/reviews/:id` | Admin | Deletes a review. |

### Blogs

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/blogs` | Public | Lists blogs. |
| GET | `/api/blogs/:slug` | Public | Gets a blog by slug. |
| POST | `/api/blogs` | Admin | Creates a blog with optional `featured_image`. |
| PUT | `/api/blogs/:id` | Admin | Updates a blog with optional `featured_image`. |
| DELETE | `/api/blogs/:id` | Admin | Deletes a blog. |

### FAQs

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/faqs` | Public | Lists active FAQs. |
| POST | `/api/faqs` | Admin | Creates a FAQ. |
| PUT | `/api/faqs/:id` | Admin | Updates a FAQ. |
| DELETE | `/api/faqs/:id` | Admin | Deletes a FAQ. |

### Collections

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/collections` | Public | Lists active collections. |
| POST | `/api/collections` | Admin | Creates a collection. |
| PUT | `/api/collections/:id` | Admin | Updates a collection. |
| DELETE | `/api/collections/:id` | Admin | Deletes a collection. |

### Homepage and Site Content

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/hero` | Public | Gets active hero content. |
| PUT | `/api/hero` | Admin | Updates hero content. |
| GET | `/api/banners` | Public | Gets banner content. |
| PUT | `/api/banners` | Admin | Updates banner content. |
| GET | `/api/custom-lines` | Public | Lists active custom lines. |
| POST | `/api/custom-lines` | Admin | Creates a custom line. |
| PUT | `/api/custom-lines/:id` | Admin | Updates a custom line. |
| DELETE | `/api/custom-lines/:id` | Admin | Deletes a custom line. |
| GET | `/api/settings` | Public | Gets site settings. |
| PUT | `/api/settings` | Admin | Updates site settings. |

### Subscribers and Stats

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/subscribers` | Public | Adds a newsletter subscriber. |
| GET | `/api/subscribers` | Admin | Lists subscribers. |
| DELETE | `/api/subscribers/:id` | Admin | Deletes a subscriber. |
| GET | `/api/admin/stats` | Admin | Gets dashboard stats. |
| GET | `/api/admin/stats/profit` | Admin | Gets profit analytics data. |

## Seeder

`backend/lib/seeder.js` runs when the API starts. It:

- Deduplicates seeded custom lines and banners.
- Checks `site_settings` for `seed_completed`.
- Avoids inserting defaults if project data already exists.
- Seeds collections, FAQs, blogs, site settings, custom lines, banners, hero sections, products, and reviews when the database is empty.
- Stores seed status and version in `site_settings`.

