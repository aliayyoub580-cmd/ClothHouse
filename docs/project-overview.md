# Project Overview

## Product Summary

Glow Weave is a skincare serum e-commerce website. It includes a public shopping experience, checkout with local payment methods, optional customer login, order tracking, content pages, and a protected admin panel for managing catalog, content, orders, reviews, subscribers, and site settings.

The project is split into two applications:

- `frontend/`: React + Vite single page app for the storefront and admin panel.
- `backend/`: Express API that talks to Supabase using the service role key.

The database schema and seed SQL live in `supabase-schema.sql`. Additional seed logic also runs from the backend through `backend/lib/seeder.js`.

## User Types

Public visitors can browse products, collections, reviews, FAQs, blogs, and policy pages. They can add products to cart, place guest orders, upload payment proof for JazzCash/Easypaisa-style payments, and track orders.

Customers can use the optional login flow. The current frontend customer auth implementation is local/demo based through `localStorage` rather than a full backend or Supabase Auth login flow.

Admins can log into the protected admin panel, manage business content, manage orders and payments, review performance stats, and maintain site settings.

## Main Features

- Home page with hero, custom line block, featured products, video section, banner, reviews, FAQ preview, and blog preview.
- Collection and product detail pages with product filtering, sorting, search, image galleries, product metadata, and related content.
- Cart stored in `localStorage`.
- Checkout supporting cash on delivery and payment-proof uploads.
- Order success and order tracking pages.
- Blog, FAQ, reviews gallery, contact, about, and policy pages.
- Admin dashboard with stats and recent order information.
- Admin CRUD pages for products, collections, orders, reviews, blogs, FAQs, hero, banner, videos, custom lines, subscribers, and site settings.

## Repository Layout

```text
Glow weeve/
  backend/
    data/                 Demo and seed data
    lib/                  Supabase client and backend seeder
    middleware/           Admin auth and file upload middleware
    routes/               Express route modules
    index.js              API server entrypoint
    package.json          Backend dependencies and scripts
  frontend/
    public/               Public images, robots.txt, sitemap.xml
    src/
      components/         Shared, layout, home, and admin components
      context/            Cart, customer auth, and admin auth contexts
      data/               Frontend demo data
      lib/                Frontend Supabase client
      pages/              Public and admin route pages
      App.jsx             React route configuration
      main.jsx            React entrypoint
      index.css           Global styles
    vite.config.js        Dev server and API proxy
    tailwind.config.js    Tailwind theme configuration
    package.json          Frontend dependencies and scripts
  PUBLIC/                 Root-level copy of image assets
  supabase-schema.sql     Supabase schema, migrations, seed data, and policies
  README.md               Original project README
```

## Runtime Architecture

The browser loads the Vite React app. During local development, Vite proxies `/api` and `/uploads` requests to the Express backend at `http://localhost:5000`.

The Express backend exposes REST-style API routes under `/api/*`. It uses the Supabase service role key for database reads and writes. Admin-only routes require a JWT bearer token created by `/api/admin/login`.

Supabase stores catalog data, orders, reviews, blogs, FAQs, content sections, subscribers, and settings. Storage buckets are expected for product images, review media, blog images, site assets, payment proofs, and videos.

