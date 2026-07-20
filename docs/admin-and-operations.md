# Admin and Operations Guide

## Admin Login

Admin login is available at:

```text
/admin/login
```

The frontend sends credentials to:

```text
POST /api/admin/login
```

On success, the backend returns a JWT and admin data. The frontend stores:

- `gw_admin_token`
- `gw_admin`

Axios then sends the token as a bearer token for protected API requests.

## Catalog Operations

Admins can manage:

- Products and product media.
- Product collections.
- Stock, pricing, discount pricing, badges, and featured status.
- Cost price for profit analytics.
- Benefits, ingredients, how-to-use content, and SEO metadata.

Product images can be uploaded through admin product forms. The backend accepts image/video extensions through Multer and stores records in Supabase.

## Order Operations

Orders are created from checkout and stored in `orders` and `order_items`.

Admins can:

- View all orders.
- Review payment proofs.
- Update order status.
- Update payment status.
- Set or review tracking information.
- Delete orders when needed.

Typical order status flow:

```text
Pending -> Payment Review -> Confirmed -> Processing -> Shipped -> Delivered
```

Cancelled orders use:

```text
Cancelled
```

Typical payment status values:

```text
Pending -> Under Review -> Verified
```

Rejected payment proofs use:

```text
Rejected
```

Cash on delivery can use:

```text
Pending Collection -> Collected
```

## Payment Methods

Supported payment methods in the schema:

- JazzCash.
- Easypaisa.
- Bank transfer.
- Cash on delivery.

For payment-proof methods, customers can upload a screenshot or proof file during checkout. Payment proof files should go to the private `payment-proofs` bucket.

## Content Operations

Admins can update storefront content without code changes:

- Hero section.
- Header settings and announcement text.
- Homepage banner.
- Custom line block.
- FAQs.
- Blogs.
- Reviews.
- Videos.
- Site settings such as contact details, social links, and payment numbers.

## Analytics Operations

The admin area includes dashboard stats and profit analytics endpoints:

- `GET /api/admin/stats`
- `GET /api/admin/stats/profit`

Profit analytics depend on:

- Product `cost_price`.
- Order item `purchase_price`.
- Order totals and item quantities.
- Order/payment statuses used by the stats route.

For accurate profit reporting, keep product cost prices updated before or while fulfilling orders.

## Seeding and Demo Data

The backend runs a startup seeder. It checks whether project data already exists and uses `site_settings` flags to avoid repeatedly inserting defaults.

Seed tracking keys:

- `seed_completed`
- `seed_version`

The seed version currently used by code is:

```text
2026-07-08-initial
```

If a database already has project content, the seeder marks seeding complete without re-inserting default data.

## Maintenance Notes

- Keep service role credentials only in `backend/.env`.
- Keep frontend environment variables limited to public Supabase URL and anon key.
- In production, set `FRONTEND_URL` to the deployed frontend origin so CORS is correct.
- Use a strong `JWT_SECRET`.
- Review storage bucket privacy before launch, especially `payment-proofs`.
- Avoid committing generated folders such as `node_modules`, `frontend/dist`, logs, or local upload files unless they are intentionally part of deployment.

