-- ============================================
-- ClothHouse Migration 001
-- Safe, additive migration for existing databases.
-- Run this in the Supabase SQL Editor when upgrading
-- from an older Glow Weave / skincare schema to ClothHouse.
--
-- Every statement is idempotent — safe to re-run.
-- No existing product, order, or customer data is deleted.
-- ============================================

BEGIN;

-- ── Products: clothing-specific columns ──────
ALTER TABLE products ADD COLUMN IF NOT EXISTS sku                 TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory         TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS collection          TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS product_type        TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS clothing_type       TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS fabric              TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS pieces              SMALLINT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS colors              TEXT[]  DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS sizes               TEXT[]  DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER DEFAULT 5 CHECK (low_stock_threshold >= 0);
ALTER TABLE products ADD COLUMN IF NOT EXISTS gallery             JSONB   DEFAULT '[]';
ALTER TABLE products ADD COLUMN IF NOT EXISTS shirt_details       TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS trouser_details     TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS dupatta_details     TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS embroidery_details  TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS print_details       TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS care_instructions   TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS size_chart          JSONB   DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS model_height        TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS model_wearing_size  TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS package_contents    TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS product_disclaimer  TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS best_seller         BOOLEAN DEFAULT FALSE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS new_arrival         BOOLEAN DEFAULT FALSE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS cost_price          DECIMAL(10,2) DEFAULT 0;

-- ── Order items: size / color + cost snapshot ─
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS selected_size  TEXT;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS selected_color TEXT;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS purchase_price DECIMAL(10,2) DEFAULT 0;

-- ── Orders: fields added progressively ────────
ALTER TABLE orders ADD COLUMN IF NOT EXISTS email                    TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status           TEXT DEFAULT 'Pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_rejection_reason TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_id              TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_method          TEXT;

-- ── CMS tables: seed_key support ──────────────
ALTER TABLE custom_lines  ADD COLUMN IF NOT EXISTS seed_key TEXT;
ALTER TABLE banners       ADD COLUMN IF NOT EXISTS type     TEXT DEFAULT 'homepage';
ALTER TABLE banners       ADD COLUMN IF NOT EXISTS seed_key TEXT;
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS seed_key TEXT;

-- ── Hero: ClothHouse field defaults ───────────
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS eyebrow         TEXT DEFAULT 'New Collection';
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS video_url       TEXT;
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS secondary_image TEXT;
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS tertiary_image  TEXT;
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS stat1_value     TEXT DEFAULT '500+';
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS stat1_label     TEXT DEFAULT 'Premium Designs';
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS stat2_value     TEXT DEFAULT '10K+';
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS stat2_label     TEXT DEFAULT 'Happy Customers';

-- ── Indexes ────────────────────────────────────
CREATE UNIQUE INDEX IF NOT EXISTS products_sku_unique_idx
  ON products (lower(sku)) WHERE sku IS NOT NULL;

CREATE INDEX IF NOT EXISTS products_clothing_filters_idx
  ON products (active, category, fabric, product_type);

CREATE INDEX IF NOT EXISTS products_new_arrivals_idx
  ON products (new_arrival, created_at DESC) WHERE active = TRUE;

CREATE INDEX IF NOT EXISTS products_best_seller_idx
  ON products (best_seller) WHERE active = TRUE;

CREATE UNIQUE INDEX IF NOT EXISTS custom_lines_seed_key_unique
  ON custom_lines (seed_key) WHERE seed_key IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS banners_seed_key_unique
  ON banners (seed_key) WHERE seed_key IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS hero_sections_seed_key_unique
  ON hero_sections (seed_key) WHERE seed_key IS NOT NULL;

-- FAQs unique question index (required for ON CONFLICT in seed inserts)
CREATE UNIQUE INDEX IF NOT EXISTS faqs_question_unique
  ON faqs (lower(trim(question)));

-- ── Order constraints: expand allowed statuses ─
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check
  CHECK (status IN (
    'Pending','Payment Review','Confirmed','Processing',
    'Packed','Shipped','Delivered','Cancelled','Returned'
  ));

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_status_check
  CHECK (payment_status IN (
    'Pending','Under Review','Verified','Rejected',
    'Pending Collection','Collected'
  ));

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_method_check
  CHECK (payment_method IN (
    'jazzcash','easypaisa','bank_transfer','cash_on_delivery'
  ));

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_shipping_method_check;
ALTER TABLE orders ADD CONSTRAINT orders_shipping_method_check
  CHECK (shipping_method IS NULL OR shipping_method IN (
    'tcs_express','mp_courier','pakistan_post'
  ));

-- ── Backfill purchase_price ────────────────────
UPDATE order_items oi
SET    purchase_price = p.cost_price
FROM   products p
WHERE  oi.product_id = p.id
  AND  COALESCE(oi.purchase_price, 0) <= 0
  AND  COALESCE(p.cost_price, 0)      >  0;

-- ── Fix skincare hero content ──────────────────
UPDATE hero_sections
SET
  eyebrow         = 'New Collection 2026',
  title           = 'Elegance Redefined',
  subtitle        = '',
  description     = 'Discover ClothHouse — where premium Pakistani women''s clothing meets modern elegance.',
  btn1_text       = 'Shop Collection',
  btn1_link       = '/collection',
  btn2_text       = 'New Arrivals',
  btn2_link       = '/collection/new-arrivals',
  image           = '/Hero img.png',
  secondary_image = '/Hero.jpg',
  tertiary_image  = '/collection.png',
  stat1_value     = '500+',
  stat1_label     = 'Premium Designs',
  stat2_value     = '10K+',
  stat2_label     = 'Happy Customers',
  updated_at      = NOW()
WHERE title ILIKE '%glow%'
  OR  description ILIKE '%serum%'
  OR  description ILIKE '%biocompatible%'
  OR  image IN ('/hero-molecular-glow.png','/glow-weave-hero-oval.png','/skincare.png')
  OR  image IS NULL OR image = '';

-- ── Overwrite Glow Weave site settings ─────────
INSERT INTO site_settings (key, value) VALUES
  ('site_name',         'ClothHouse'),
  ('logo_text',         'ClothHouse'),
  ('tagline',           'Premium Pakistani Women''s Clothing'),
  ('announcement_text', '🎉 Free Delivery on Orders Over PKR 3,000 | Cash on Delivery Available | New Arrivals Every Week 🎉'),
  ('announcement_link', ''),
  ('search_enabled',    'true'),
  ('email',             'hello@clothhouse.pk'),
  ('whatsapp',          '+92 300 1234567'),
  ('instagram',         'https://instagram.com/clothhouse.pk'),
  ('facebook',          'https://facebook.com/clothhouse.pk'),
  ('jazzcash_number',   '0300-1234567'),
  ('easypaisa_number',  '0300-7654321'),
  ('footer_text',       'Elegant Pakistani women''s clothing for everyday, festive and formal moments.'),
  ('copyright',         '© 2026 ClothHouse. All rights reserved.'),
  ('seed_version',      '2026-07-14-clothhouse-v2')
ON CONFLICT (key) DO UPDATE
  SET value = EXCLUDED.value, updated_at = NOW();

-- ── ClothHouse collections ─────────────────────
INSERT INTO collections (name, slug, active, display_order) VALUES
  ('All Collections',    'all',               true,  0),
  ('New Arrivals',       'new-arrivals',       true,  1),
  ('Unstitched Suits',   'unstitched',         true,  2),
  ('Stitched Suits',     'stitched',           true,  3),
  ('2 Piece Suits',      '2-piece',            true,  4),
  ('3 Piece Suits',      '3-piece',            true,  5),
  ('Ready to Wear',      'ready-to-wear',      true,  6),
  ('Dupattas',           'dupattas',           true,  7),
  ('Lawn Collection',    'lawn-collection',    true,  8),
  ('Cotton Collection',  'cotton-collection',  true,  9),
  ('Chiffon Collection', 'chiffon-collection', true, 10),
  ('Linen Collection',   'linen-collection',   true, 11),
  ('Organza Collection', 'organza-collection', true, 12),
  ('Khaddar Collection', 'khaddar-collection', true, 13),
  ('Velvet Collection',  'velvet-collection',  true, 14),
  ('Casual Wear',        'casual-wear',        true, 15),
  ('Formal Wear',        'formal-wear',        true, 16),
  ('Festive Wear',       'festive-wear',       true, 17),
  ('Wedding Wear',       'wedding-wear',       true, 18),
  ('Party Wear',         'party-wear',         true, 19),
  ('Sale',               'sale',               true, 20)
ON CONFLICT (slug) DO NOTHING;

-- ── ClothHouse FAQs ────────────────────────────
INSERT INTO faqs (question, answer, display_order, active) VALUES
  ('Do you offer stitching services?',
   'Yes! We offer stitching for all unstitched suits. Select your size at checkout or provide custom measurements. Standard stitching takes 5–7 business days.',
   1, true),
  ('What is the difference between stitched and unstitched suits?',
   'Unstitched suits come as raw fabric — shirt, trouser, and dupatta pieces to get stitched to your measurements. Stitched suits are fully finished and available in standard sizes S, M, L, XL.',
   2, true),
  ('How do I take my measurements?',
   'Refer to the Size Guide on each product page. For custom stitching you need chest, waist, shirt length, trouser length, and shoulder width. Contact us on WhatsApp for help.',
   3, true),
  ('How long does delivery take?',
   'PostEx: 5–7 business days (Rs. 220). M&P Courier: 4–5 business days (Rs. 280). TCS Express: 3–4 business days (Rs. 350).',
   4, true),
  ('Can I exchange or return my order?',
   'We accept exchanges within 7 days of delivery for unused unstitched items in original packaging. Stitched suits can be exchanged for sizing issues within 48 hours of delivery.',
   5, true),
  ('How do I make payment?',
   'We accept JazzCash, Easypaisa, Bank Transfer, and Cash on Delivery. Upload your payment screenshot during checkout for digital payments.',
   6, true),
  ('Do you deliver all over Pakistan?',
   'Yes, we deliver to all major cities and towns across Pakistan via PostEx, M&P, and TCS.',
   7, true),
  ('What fabrics do you offer?',
   'We carry Lawn, Cotton, Chiffon, Linen, Organza, Khaddar, Silk, and Velvet.',
   8, true)
ON CONFLICT (lower(trim(question))) DO NOTHING;

-- ── Marquee lines ──────────────────────────────
INSERT INTO custom_lines (seed_key, text, display_order, active) VALUES
  ('ch-line-1', 'Dress beautifully.',               1, true),
  ('ch-line-2', 'Wear your elegance.',              2, true),
  ('ch-line-3', 'Crafted for Pakistani women.',     3, true),
  ('ch-line-4', 'Premium fabrics. Timeless style.', 4, true),
  ('ch-line-5', 'New arrivals every week.',          5, true)
ON CONFLICT (seed_key) WHERE seed_key IS NOT NULL DO NOTHING;

COMMIT;
