# Database Guide

## Source of Truth

The Supabase/Postgres schema is defined in:

```text
supabase-schema.sql
```

Run that file in the Supabase SQL Editor for a fresh project. It creates tables, compatibility migrations, seed data, row level security setup, and policies.

## Core Tables

### `admins`

Stores admin accounts.

Important columns:

- `id`
- `email`
- `password_hash`
- `role`
- `created_at`

The backend admin login route validates credentials against this table.

### `users`

Extends Supabase Auth users with profile data.

Important columns:

- `id`, referencing `auth.users`
- `full_name`
- `phone`
- `created_at`

The current frontend customer login is local/demo style, so this table is prepared for fuller Supabase Auth integration.

### `collections`

Stores product collection/category data.

Important columns:

- `name`
- `slug`
- `description`
- `active`
- `display_order`

### `products`

Stores product catalog records.

Important columns:

- `name`
- `slug`
- `short_description`
- `description`
- `price`
- `cost_price`
- `discount_price`
- `stock`
- `category`
- `collection_id`
- `image`
- `hover_image`
- `badge`
- `featured`
- `active`
- `rating`
- `benefits`
- `ingredients`
- `how_to_use`
- `meta_title`
- `meta_description`

`cost_price` is used by profit analytics and purchase price snapshots.

### `product_images`

Stores additional product gallery images.

Important columns:

- `product_id`
- `url`
- `alt_text`
- `is_primary`
- `display_order`

### `orders`

Stores customer orders.

Important columns:

- `id`
- `user_id`
- `customer_name`
- `email`
- `phone`
- `address`
- `city`
- `payment_method`
- `payment_proof_url`
- `order_notes`
- `subtotal`
- `shipping`
- `total`
- `status`
- `payment_status`
- `payment_rejection_reason`
- `tracking_id`
- `created_at`
- `updated_at`

Allowed `payment_method` values:

- `jazzcash`
- `easypaisa`
- `bank_transfer`
- `cash_on_delivery`

Allowed `status` values:

- `Pending`
- `Payment Review`
- `Confirmed`
- `Processing`
- `Shipped`
- `Delivered`
- `Cancelled`

Allowed `payment_status` values:

- `Pending`
- `Under Review`
- `Verified`
- `Rejected`
- `Pending Collection`
- `Collected`

### `order_items`

Stores products purchased in each order.

Important columns:

- `order_id`
- `product_id`
- `product_name`
- `quantity`
- `price`
- `purchase_price`

`purchase_price` snapshots cost at time of sale for profit calculations.

### `reviews`

Stores customer reviews and media references.

Important columns:

- `product_id`
- `customer`
- `rating`
- `text`
- `image`
- `video`
- `before_image`
- `after_image`
- `verified`
- `active`

### `blogs`

Stores skincare blog content.

Important columns:

- `title`
- `slug`
- `excerpt`
- `content`
- `featured_image`
- `meta_title`
- `meta_description`
- `published`

### Content and Settings Tables

The homepage and site management system uses:

- `faqs`
- `hero_sections`
- `header_settings`
- `menu_items`
- `custom_lines`
- `videos`
- `banners`
- `subscribers`
- `site_settings`

`site_settings` is a key/value table for contact details, social links, payment numbers, seed flags, and other global settings.

## Compatibility Migrations

The schema includes `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` statements for fields added after initial versions:

- `custom_lines.seed_key`
- `banners.type`
- `banners.seed_key`
- `hero_sections.seed_key`
- `products.cost_price`
- `order_items.purchase_price`

It also backfills old order item `purchase_price` values from product `cost_price` when possible.

## Storage Buckets

Expected Supabase storage buckets:

| Bucket | Access | Purpose |
| --- | --- | --- |
| `product-images` | Public | Product and hover images. |
| `review-media` | Public | Review images and related proof media. |
| `blog-images` | Public | Blog featured images. |
| `site-assets` | Public | Hero, banner, and general site images. |
| `payment-proofs` | Private | Payment screenshot uploads. |
| `videos` | Public | Customer or promotional videos. |

## Security Policies

The schema enables policies for public read behavior and owner order access. Examples include:

- Public read access for active products.
- Public read access for active reviews.
- Users can read their own orders when `auth.uid()` matches `orders.user_id`.

Because the backend uses the Supabase service role key, backend requests can bypass RLS. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only.

