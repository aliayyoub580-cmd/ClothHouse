-- ============================================
-- CLOTHHOUSE — Complete Supabase Database Schema
-- Pakistani Women's Clothing E-commerce Store
-- ============================================
-- 1. CORE TABLES
-- ============================================

-- Admin accounts (email + bcrypt password, JWT auth via backend)
CREATE TABLE IF NOT EXISTS admins (
  id            UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  email         TEXT        UNIQUE NOT NULL,
  password_hash TEXT        NOT NULL,
  role          TEXT        DEFAULT 'admin',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Customer profiles (extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS users (
  id         UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name  TEXT,
  phone      TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. COLLECTIONS & PRODUCTS
-- ============================================

CREATE TABLE IF NOT EXISTS collections (
  id            SERIAL      PRIMARY KEY,
  name          TEXT        NOT NULL,
  slug          TEXT        UNIQUE NOT NULL,
  description   TEXT,
  active        BOOLEAN     DEFAULT TRUE,
  display_order INTEGER     DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Full product table with all clothing-specific fields baked in.
-- Legacy skincare columns (benefits, ingredients, how_to_use) are kept
-- so existing rows are not broken; they are simply unused for clothing products.
CREATE TABLE IF NOT EXISTS products (
  id                  SERIAL          PRIMARY KEY,
  name                TEXT            NOT NULL,
  slug                TEXT            UNIQUE NOT NULL,
  short_description   TEXT,
  description         TEXT,
  price               DECIMAL(10,2)   NOT NULL,
  cost_price          DECIMAL(10,2)   DEFAULT 0,
  discount_price      DECIMAL(10,2),
  stock               INTEGER         DEFAULT 0,
  low_stock_threshold INTEGER         DEFAULT 5 CHECK (low_stock_threshold >= 0),

  -- Classification
  category            TEXT,
  subcategory         TEXT,
  collection          TEXT,
  collection_id       INTEGER         REFERENCES collections(id),
  product_type        TEXT,           -- e.g. Unstitched, Stitched, 2 Piece, 3 Piece
  clothing_type       TEXT,           -- stitched | unstitched
  fabric              TEXT,           -- Lawn, Cotton, Chiffon, Linen, Organza …
  pieces              SMALLINT,       -- 1 / 2 / 3
  sku                 TEXT,

  -- Variants
  colors              TEXT[]          DEFAULT '{}',
  sizes               TEXT[]          DEFAULT '{}',

  -- Media
  image               TEXT,
  hover_image         TEXT,
  gallery             JSONB           DEFAULT '[]',

  -- Clothing details
  shirt_details       TEXT,
  trouser_details     TEXT,
  dupatta_details     TEXT,
  embroidery_details  TEXT,
  print_details       TEXT,
  care_instructions   TEXT,
  size_chart          JSONB           DEFAULT '{}',
  model_height        TEXT,
  model_wearing_size  TEXT,
  package_contents    TEXT,
  product_disclaimer  TEXT,

  -- Legacy skincare fields (kept for backward compat, unused for clothing)
  benefits            TEXT[],
  ingredients         TEXT,
  how_to_use          TEXT,

  -- SEO
  meta_title          TEXT,
  meta_description    TEXT,

  -- Flags
  badge               TEXT            DEFAULT 'None',
  featured            BOOLEAN         DEFAULT FALSE,
  active              BOOLEAN         DEFAULT TRUE,
  best_seller         BOOLEAN         DEFAULT FALSE,
  new_arrival         BOOLEAN         DEFAULT FALSE,
  rating              DECIMAL(3,2)    DEFAULT 4.5,

  created_at          TIMESTAMPTZ     DEFAULT NOW(),
  updated_at          TIMESTAMPTZ     DEFAULT NOW()
);

-- Per-product extra images (gallery)
CREATE TABLE IF NOT EXISTS product_images (
  id            SERIAL  PRIMARY KEY,
  product_id    INTEGER REFERENCES products(id) ON DELETE CASCADE,
  url           TEXT    NOT NULL,
  alt_text      TEXT,
  is_primary    BOOLEAN DEFAULT FALSE,
  display_order INTEGER DEFAULT 0
);

-- ============================================
-- 3. ORDERS & ORDER ITEMS
-- ============================================

-- Order IDs use CH- prefix (ClothHouse).
-- The DEFAULT only applies to new rows on a fresh DB.
-- Existing rows with GW- prefix are preserved as-is.
CREATE TABLE IF NOT EXISTS orders (
  id                       TEXT          PRIMARY KEY DEFAULT 'CH-' || EXTRACT(EPOCH FROM NOW())::BIGINT::TEXT,
  user_id                  UUID          REFERENCES auth.users,
  customer_name            TEXT          NOT NULL,
  email                    TEXT,
  phone                    TEXT          NOT NULL,
  address                  TEXT          NOT NULL,
  city                     TEXT          NOT NULL,

  payment_method           TEXT          NOT NULL
    CHECK (payment_method IN ('jazzcash','easypaisa','bank_transfer','cash_on_delivery')),
  payment_proof_url        TEXT,
  payment_status           TEXT          DEFAULT 'Pending'
    CHECK (payment_status IN ('Pending','Under Review','Verified','Rejected','Pending Collection','Collected')),
  payment_rejection_reason TEXT,

  shipping_method          TEXT
    CHECK (shipping_method IS NULL OR shipping_method IN ('tcs_express','mp_courier','pakistan_post')),

  order_notes              TEXT,
  subtotal                 DECIMAL(10,2) NOT NULL,
  shipping                 DECIMAL(10,2) DEFAULT 0,
  total                    DECIMAL(10,2) NOT NULL,

  status                   TEXT          DEFAULT 'Pending'
    CHECK (status IN ('Pending','Payment Review','Confirmed','Processing','Packed','Shipped','Delivered','Cancelled','Returned')),

  tracking_id              TEXT,

  created_at               TIMESTAMPTZ   DEFAULT NOW(),
  updated_at               TIMESTAMPTZ   DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id             SERIAL          PRIMARY KEY,
  order_id       TEXT            REFERENCES orders(id) ON DELETE CASCADE,
  product_id     INTEGER         REFERENCES products(id),
  product_name   TEXT            NOT NULL,
  quantity       INTEGER         NOT NULL,
  price          DECIMAL(10,2)   NOT NULL,
  purchase_price DECIMAL(10,2)   DEFAULT 0,
  selected_size  TEXT,
  selected_color TEXT
);

-- ============================================
-- 4. CUSTOMER-FACING CONTENT TABLES
-- ============================================

CREATE TABLE IF NOT EXISTS reviews (
  id           SERIAL      PRIMARY KEY,
  product_id   INTEGER     REFERENCES products(id),
  customer     TEXT        NOT NULL,
  rating       INTEGER     NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text         TEXT,
  image        TEXT,
  video        TEXT,
  -- before_image / after_image kept for backward compat
  before_image TEXT,
  after_image  TEXT,
  verified     BOOLEAN     DEFAULT FALSE,
  active       BOOLEAN     DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS blogs (
  id               SERIAL      PRIMARY KEY,
  title            TEXT        NOT NULL,
  slug             TEXT        UNIQUE NOT NULL,
  excerpt          TEXT,
  content          TEXT,
  featured_image   TEXT,
  meta_title       TEXT,
  meta_description TEXT,
  published        BOOLEAN     DEFAULT FALSE,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faqs (
  id            SERIAL      PRIMARY KEY,
  question      TEXT        NOT NULL,
  answer        TEXT        NOT NULL,
  display_order INTEGER     DEFAULT 0,
  active        BOOLEAN     DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscribers (
  id         SERIAL      PRIMARY KEY,
  email      TEXT        UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 5. CMS / ADMIN CONTENT TABLES
-- ============================================

-- Hero section — controls fallback CMS hero (homepage uses static 4-image slider)
CREATE TABLE IF NOT EXISTS hero_sections (
  id              SERIAL      PRIMARY KEY,
  seed_key        TEXT,
  eyebrow         TEXT        DEFAULT 'New Collection',
  title           TEXT        DEFAULT 'Elegance Redefined',
  subtitle        TEXT,
  description     TEXT,
  btn1_text       TEXT        DEFAULT 'Shop Collection',
  btn1_link       TEXT        DEFAULT '/collection',
  btn2_text       TEXT        DEFAULT 'New Arrivals',
  btn2_link       TEXT        DEFAULT '/collection/new-arrivals',
  image           TEXT        DEFAULT '/Hero img.png',
  video_url       TEXT,
  secondary_image TEXT        DEFAULT '/Hero.jpg',
  tertiary_image  TEXT,
  stat1_value     TEXT        DEFAULT '500+',
  stat1_label     TEXT        DEFAULT 'Premium Designs',
  stat2_value     TEXT        DEFAULT '10K+',
  stat2_label     TEXT        DEFAULT 'Happy Customers',
  active          BOOLEAN     DEFAULT TRUE,
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Homepage promotional banner
CREATE TABLE IF NOT EXISTS banners (
  id         SERIAL      PRIMARY KEY,
  type       TEXT        DEFAULT 'homepage',
  seed_key   TEXT,
  image      TEXT,
  title      TEXT,
  subtitle   TEXT,
  text       TEXT,
  btn_text   TEXT        DEFAULT 'Shop Now',
  btn_link   TEXT        DEFAULT '/collection',
  active     BOOLEAN     DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scrolling marquee text under hero
CREATE TABLE IF NOT EXISTS custom_lines (
  id            SERIAL  PRIMARY KEY,
  seed_key      TEXT,
  text          TEXT    NOT NULL,
  display_order INTEGER DEFAULT 0,
  active        BOOLEAN DEFAULT TRUE
);

-- Customer fashion/styling videos
CREATE TABLE IF NOT EXISTS videos (
  id          SERIAL      PRIMARY KEY,
  title       TEXT,
  customer    TEXT,
  description TEXT,
  thumbnail   TEXT,
  youtube_url TEXT,
  video_url   TEXT,
  active      BOOLEAN     DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Header settings (logo text, announcement bar, search toggle)
CREATE TABLE IF NOT EXISTS header_settings (
  id                SERIAL      PRIMARY KEY,
  logo_text         TEXT        DEFAULT 'ClothHouse',
  logo_image        TEXT,
  announcement_text TEXT,
  search_enabled    BOOLEAN     DEFAULT TRUE,
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Navigation menu items
CREATE TABLE IF NOT EXISTS menu_items (
  id            SERIAL  PRIMARY KEY,
  label         TEXT    NOT NULL,
  url           TEXT    NOT NULL,
  display_order INTEGER DEFAULT 0,
  active        BOOLEAN DEFAULT TRUE
);

-- Global key-value site settings (logo, contact, social, payments)
CREATE TABLE IF NOT EXISTS site_settings (
  id         SERIAL      PRIMARY KEY,
  key        TEXT        UNIQUE NOT NULL,
  value      TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 6. INDEXES FOR PERFORMANCE
-- ============================================

-- Products
CREATE UNIQUE INDEX IF NOT EXISTS products_sku_unique_idx
  ON products (lower(sku)) WHERE sku IS NOT NULL;

CREATE INDEX IF NOT EXISTS products_active_idx
  ON products (active);

CREATE INDEX IF NOT EXISTS products_clothing_filters_idx
  ON products (active, category, fabric, product_type);

CREATE INDEX IF NOT EXISTS products_new_arrivals_idx
  ON products (new_arrival, created_at DESC) WHERE active = TRUE;

CREATE INDEX IF NOT EXISTS products_best_seller_idx
  ON products (best_seller) WHERE active = TRUE;

CREATE INDEX IF NOT EXISTS products_featured_idx
  ON products (featured) WHERE active = TRUE;

-- Orders
CREATE INDEX IF NOT EXISTS orders_status_idx      ON orders (status);
CREATE INDEX IF NOT EXISTS orders_created_at_idx  ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_phone_idx       ON orders (phone);
CREATE INDEX IF NOT EXISTS orders_email_idx       ON orders (email);
CREATE INDEX IF NOT EXISTS orders_user_id_idx     ON orders (user_id);

-- Order items
CREATE INDEX IF NOT EXISTS order_items_order_id_idx   ON order_items (order_id);
CREATE INDEX IF NOT EXISTS order_items_product_id_idx ON order_items (product_id);

-- Reviews
CREATE INDEX IF NOT EXISTS reviews_product_id_idx ON reviews (product_id);
CREATE INDEX IF NOT EXISTS reviews_active_idx     ON reviews (active);

-- FAQs — unique question so seed inserts are idempotent
CREATE UNIQUE INDEX IF NOT EXISTS faqs_question_unique
  ON faqs (lower(trim(question)));

-- CMS deduplication
CREATE UNIQUE INDEX IF NOT EXISTS custom_lines_seed_key_unique
  ON custom_lines (seed_key) WHERE seed_key IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS custom_lines_text_unique
  ON custom_lines (lower(trim(text)));

CREATE UNIQUE INDEX IF NOT EXISTS banners_seed_key_unique
  ON banners (seed_key) WHERE seed_key IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS hero_sections_seed_key_unique
  ON hero_sections (seed_key) WHERE seed_key IS NOT NULL;

-- ============================================
-- 7. SAFE MIGRATIONS FOR EXISTING DATABASES
-- Run these even if you already have data.
-- Every statement is idempotent.
-- ============================================

-- Products — clothing columns
ALTER TABLE products ADD COLUMN IF NOT EXISTS cost_price          DECIMAL(10,2) DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS sku                 TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory         TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS collection          TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS product_type        TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS clothing_type       TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS fabric              TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS pieces              SMALLINT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS colors              TEXT[] DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS sizes               TEXT[] DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER DEFAULT 5 CHECK (low_stock_threshold >= 0);
ALTER TABLE products ADD COLUMN IF NOT EXISTS gallery             JSONB  DEFAULT '[]';
ALTER TABLE products ADD COLUMN IF NOT EXISTS shirt_details       TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS trouser_details     TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS dupatta_details     TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS embroidery_details  TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS print_details       TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS care_instructions   TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS size_chart          JSONB  DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS model_height        TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS model_wearing_size  TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS package_contents    TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS product_disclaimer  TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS best_seller         BOOLEAN DEFAULT FALSE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS new_arrival         BOOLEAN DEFAULT FALSE;

-- Order items — size & color selection + cost snapshot
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS purchase_price DECIMAL(10,2) DEFAULT 0;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS selected_size  TEXT;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS selected_color TEXT;

-- Orders — fields added in later migrations
ALTER TABLE orders ADD COLUMN IF NOT EXISTS email                    TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status           TEXT DEFAULT 'Pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_rejection_reason TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_id              TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_method          TEXT;

-- CMS tables — seed_key columns
ALTER TABLE custom_lines   ADD COLUMN IF NOT EXISTS seed_key TEXT;
ALTER TABLE banners        ADD COLUMN IF NOT EXISTS type     TEXT DEFAULT 'homepage';
ALTER TABLE banners        ADD COLUMN IF NOT EXISTS seed_key TEXT;
ALTER TABLE hero_sections  ADD COLUMN IF NOT EXISTS seed_key TEXT;

-- Hero section — ClothHouse field defaults (replaces old Glow Weave skincare defaults)
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS eyebrow         TEXT DEFAULT 'New Collection';
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS video_url       TEXT;
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS secondary_image TEXT;
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS tertiary_image  TEXT;
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS stat1_value     TEXT DEFAULT '500+';
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS stat1_label     TEXT DEFAULT 'Premium Designs';
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS stat2_value     TEXT DEFAULT '10K+';
ALTER TABLE hero_sections ADD COLUMN IF NOT EXISTS stat2_label     TEXT DEFAULT 'Happy Customers';

-- ============================================
-- 8. CONSTRAINT UPDATES (drop old, add new)
-- Safe to re-run — DROP CONSTRAINT IF EXISTS
-- ============================================

-- Orders: expand status to include Packed & Returned
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check
  CHECK (status IN (
    'Pending','Payment Review','Confirmed','Processing',
    'Packed','Shipped','Delivered','Cancelled','Returned'
  ));

-- Orders: payment status
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_status_check
  CHECK (payment_status IN (
    'Pending','Under Review','Verified','Rejected',
    'Pending Collection','Collected'
  ));

-- Orders: payment method
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_method_check
  CHECK (payment_method IN (
    'jazzcash','easypaisa','bank_transfer','cash_on_delivery'
  ));

-- Orders: shipping method
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_shipping_method_check;
ALTER TABLE orders ADD CONSTRAINT orders_shipping_method_check
  CHECK (shipping_method IS NULL OR shipping_method IN (
    'tcs_express','mp_courier','pakistan_post'
  ));

-- ============================================
-- 9. DATA FIXES FOR EXISTING DATABASES
-- ============================================

-- Backfill purchase_price on old order items that pre-date cost snapshot
UPDATE order_items oi
SET    purchase_price = p.cost_price
FROM   products p
WHERE  oi.product_id = p.id
  AND  COALESCE(oi.purchase_price, 0) <= 0
  AND  COALESCE(p.cost_price, 0)      >  0;

-- Remove duplicate custom_lines (keep oldest active entry)
DELETE FROM custom_lines
WHERE id IN (
  SELECT id FROM (
    SELECT id,
           row_number() OVER (
             PARTITION BY lower(trim(text))
             ORDER BY active DESC, display_order ASC, id ASC
           ) AS rn
    FROM custom_lines
  ) ranked
  WHERE rn > 1
);

-- Remove duplicate banners (keep lowest id)
DELETE FROM banners a
USING  banners b
WHERE  a.id < b.id
  AND  lower(trim(coalesce(a.seed_key, a.type, a.title, 'homepage'))) =
       lower(trim(coalesce(b.seed_key, b.type, b.title, 'homepage')));

-- Overwrite any lingering Glow Weave / skincare hero content
UPDATE hero_sections
SET
  eyebrow         = 'New Collection 2026',
  title           = 'Elegance Redefined',
  subtitle        = '',
  description     = 'Discover ClothHouse — where premium Pakistani women''s clothing meets modern elegance. Shop our curated stitched, unstitched, lawn, and formal collections.',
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
WHERE
  -- Target rows that still contain old skincare content
  title            ILIKE '%glow%'
  OR description   ILIKE '%serum%'
  OR description   ILIKE '%biocompatible%'
  OR description   ILIKE '%circadian%'
  OR image         IN ('/hero-molecular-glow.png', '/glow-weave-hero-oval.png', '/skincare.png')
  OR image         IS NULL
  OR image         = '';

-- ============================================
-- 10. SEED DATA
-- All inserts use ON CONFLICT DO NOTHING or
-- ON CONFLICT … DO UPDATE so re-running is safe.
-- ============================================

-- ----- Collections -----
INSERT INTO collections (name, slug, active, display_order) VALUES
  ('All Collections',       'all',                  true,  0),
  ('New Arrivals',          'new-arrivals',          true,  1),
  ('Unstitched Suits',      'unstitched',            true,  2),
  ('Stitched Suits',        'stitched',              true,  3),
  ('2 Piece Suits',         '2-piece',               true,  4),
  ('3 Piece Suits',         '3-piece',               true,  5),
  ('Ready to Wear',         'ready-to-wear',         true,  6),
  ('Dupattas',              'dupattas',              true,  7),
  ('Lawn Collection',       'lawn-collection',       true,  8),
  ('Cotton Collection',     'cotton-collection',     true,  9),
  ('Chiffon Collection',    'chiffon-collection',    true, 10),
  ('Linen Collection',      'linen-collection',      true, 11),
  ('Organza Collection',    'organza-collection',    true, 12),
  ('Khaddar Collection',    'khaddar-collection',    true, 13),
  ('Velvet Collection',     'velvet-collection',     true, 14),
  ('Casual Wear',           'casual-wear',           true, 15),
  ('Formal Wear',           'formal-wear',           true, 16),
  ('Festive Wear',          'festive-wear',          true, 17),
  ('Wedding Wear',          'wedding-wear',          true, 18),
  ('Party Wear',            'party-wear',            true, 19),
  ('Sale',                  'sale',                  true, 20)
ON CONFLICT (slug) DO NOTHING;

-- ----- FAQs -----
INSERT INTO faqs (question, answer, display_order, active) VALUES
  ('Do you offer stitching services?',
   'Yes! We offer stitching for all unstitched suits. Select your size at checkout or provide custom measurements. Standard stitching takes 5–7 business days.',
   1, true),
  ('What is the difference between stitched and unstitched suits?',
   'Unstitched suits come as raw fabric — shirt, trouser, and dupatta pieces for you to get stitched to your measurements. Stitched suits are fully finished and available in standard sizes S, M, L, XL.',
   2, true),
  ('How do I take my measurements?',
   'Please refer to the Size Guide on each product page. For custom stitching, you need chest, waist, shirt length, trouser length, and shoulder width. Contact us on WhatsApp for help.',
   3, true),
  ('How long does delivery take?',
   'We offer three courier options: PostEx (5–7 business days, Rs. 220), M&P Courier (4–5 business days, Rs. 280), and TCS Express (3–4 business days, Rs. 350).',
   4, true),
  ('Can I exchange or return my order?',
   'We accept exchanges within 7 days of delivery for unused unstitched items in original packaging. Stitched suits can be exchanged for sizing issues within 48 hours of delivery. Contact us on WhatsApp to start an exchange.',
   5, true),
  ('How do I make payment?',
   'We accept JazzCash, Easypaisa, Bank Transfer, and Cash on Delivery. For digital payments, upload your payment screenshot during checkout.',
   6, true),
  ('Do you deliver all over Pakistan?',
   'Yes, we deliver to all major cities and towns across Pakistan through our courier partners PostEx, M&P, and TCS.',
   7, true),
  ('What fabrics do you offer?',
   'We carry a wide range of premium Pakistani fabrics including Lawn, Cotton, Chiffon, Linen, Organza, Khaddar, Silk, and Velvet.',
   8, true)
ON CONFLICT (lower(trim(question))) DO NOTHING;

-- ----- Custom Lines (marquee) -----
INSERT INTO custom_lines (seed_key, text, display_order, active)
VALUES
  ('ch-line-1', 'Dress beautifully.',                  1, true),
  ('ch-line-2', 'Wear your elegance.',                 2, true),
  ('ch-line-3', 'Crafted for Pakistani women.',        3, true),
  ('ch-line-4', 'Premium fabrics. Timeless style.',    4, true),
  ('ch-line-5', 'New arrivals every week.',             5, true)
ON CONFLICT (seed_key) WHERE seed_key IS NOT NULL DO NOTHING;

-- ----- Hero Section -----
INSERT INTO hero_sections (
  seed_key, eyebrow, title, subtitle, description,
  btn1_text, btn1_link, btn2_text, btn2_link,
  image, secondary_image, tertiary_image,
  stat1_value, stat1_label, stat2_value, stat2_label, active
) VALUES (
  'clothhouse-hero-main',
  'New Collection 2026',
  'Elegance Redefined',
  '',
  'Discover ClothHouse — where premium Pakistani women''s clothing meets modern elegance. Shop our curated collection of stitched, unstitched, lawn, and formal wear.',
  'Shop Collection', '/collection',
  'New Arrivals',    '/collection/new-arrivals',
  '/Hero img.png', '/Hero.jpg', '/collection.png',
  '500+', 'Premium Designs', '10K+', 'Happy Customers', true
)
ON CONFLICT (seed_key) WHERE seed_key IS NOT NULL DO NOTHING;

-- ----- Homepage Banner -----
INSERT INTO banners (seed_key, type, image, title, subtitle, text, btn_text, btn_link, active)
VALUES (
  'clothhouse-homepage-banner',
  'homepage',
  '/Hero.jpg',
  'Summer Lawn Collection 2026',
  'Fresh prints. Premium fabrics.',
  'Explore our latest lawn collection featuring vibrant prints, soft textures, and elegant designs perfect for every summer occasion.',
  'Shop Lawn',
  '/collection/lawn-collection',
  true
)
ON CONFLICT (seed_key) WHERE seed_key IS NOT NULL DO NOTHING;

-- ----- Site Settings -----
-- Uses UPSERT so running the file again always brings settings up to date.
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
  ('footer_text',       'Elegant Pakistani women''s clothing for everyday, festive and formal moments. Crafted with premium fabrics and delivered with care.'),
  ('copyright',         '© 2026 ClothHouse. All rights reserved.'),
  ('seed_completed',    'true'),
  ('seed_version',      '2026-07-14-clothhouse-v2')
ON CONFLICT (key) DO UPDATE
  SET value      = EXCLUDED.value,
      updated_at = NOW();

-- Overwrite any lingering Glow Weave values that were previously seeded
UPDATE site_settings
SET value = CASE key
  WHEN 'site_name'         THEN 'ClothHouse'
  WHEN 'logo_text'         THEN 'ClothHouse'
  WHEN 'tagline'           THEN 'Premium Pakistani Women''s Clothing'
  WHEN 'email'             THEN 'hello@clothhouse.pk'
  WHEN 'footer_text'       THEN 'Elegant Pakistani women''s clothing for everyday, festive and formal moments.'
  WHEN 'copyright'         THEN '© 2026 ClothHouse. All rights reserved.'
  ELSE value
END
WHERE key IN ('site_name','logo_text','tagline','email','footer_text','copyright')
  AND (
    value ILIKE '%glow weave%'
    OR value ILIKE '%glowweave%'
    OR value ILIKE '%glowweave.pk%'
    OR value ILIKE '%serum%'
    OR value ILIKE '%skincare%'
  );

-- ============================================
-- 11. ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on sensitive tables
ALTER TABLE products   ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders     ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews    ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- ── Products ──────────────────────────────────
-- Anyone can read active (published) products
DROP POLICY IF EXISTS "Public read active products" ON products;
CREATE POLICY "Public read active products"
  ON products FOR SELECT
  USING (active = true);

-- Service role (backend) can do everything — no policy needed,
-- the service_role key bypasses RLS automatically.

-- ── Reviews ───────────────────────────────────
-- Anyone can read active reviews
DROP POLICY IF EXISTS "Public read active reviews" ON reviews;
CREATE POLICY "Public read active reviews"
  ON reviews FOR SELECT
  USING (active = true);

-- ── Orders ────────────────────────────────────
-- Authenticated customers can read their own orders
DROP POLICY IF EXISTS "Users read own orders" ON orders;
CREATE POLICY "Users read own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

-- ── Order Items ───────────────────────────────
-- Customers can read items belonging to their own orders
DROP POLICY IF EXISTS "Users read own order items" ON order_items;
CREATE POLICY "Users read own order items"
  ON order_items FOR SELECT
  USING (
    order_id IN (
      SELECT id FROM orders WHERE user_id = auth.uid()
    )
  );

-- NOTE: All INSERT / UPDATE / DELETE on orders and products goes through
-- the Express backend using the service_role key, which bypasses RLS.
-- No additional write policies are required here.

-- ============================================
-- 12. STORAGE BUCKET POLICIES
-- ============================================
-- Run these only if the buckets already exist in your Supabase project.
-- Create the buckets first via the Supabase dashboard if they do not exist.

-- Allow public read on product images
DROP POLICY IF EXISTS "Public read products bucket"  ON storage.objects;
CREATE POLICY "Public read products bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'products');

-- Allow public read on review media
DROP POLICY IF EXISTS "Public read review-media bucket" ON storage.objects;
CREATE POLICY "Public read review-media bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'review-media');

-- Allow public read on blog images
DROP POLICY IF EXISTS "Public read blogs bucket" ON storage.objects;
CREATE POLICY "Public read blogs bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'blogs');

-- Allow public read on payment proofs (backend uploads, not user-direct)
DROP POLICY IF EXISTS "Public read payment-proofs bucket" ON storage.objects;
CREATE POLICY "Public read payment-proofs bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'payment-proofs');

-- Backend service_role uploads bypass RLS — no INSERT policy needed.

-- ============================================
-- 13. AUTOMATIC updated_at TRIGGER
-- ============================================
-- Keeps updated_at in sync on every UPDATE without
-- requiring the backend to pass the timestamp manually.

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Products
DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Orders
DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Blogs
DROP TRIGGER IF EXISTS trg_blogs_updated_at ON blogs;
CREATE TRIGGER trg_blogs_updated_at
  BEFORE UPDATE ON blogs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Banners
DROP TRIGGER IF EXISTS trg_banners_updated_at ON banners;
CREATE TRIGGER trg_banners_updated_at
  BEFORE UPDATE ON banners
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Hero sections
DROP TRIGGER IF EXISTS trg_hero_sections_updated_at ON hero_sections;
CREATE TRIGGER trg_hero_sections_updated_at
  BEFORE UPDATE ON hero_sections
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Site settings
DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================
-- 14. HELPER VIEWS (optional, admin-friendly)
-- ============================================

-- Order summary view — joins order + items with product images
CREATE OR REPLACE VIEW order_summary AS
SELECT
  o.id,
  o.customer_name,
  o.email,
  o.phone,
  o.city,
  o.status,
  o.payment_status,
  o.payment_method,
  o.shipping_method,
  o.subtotal,
  o.shipping,
  o.total,
  o.tracking_id,
  o.created_at,
  o.updated_at,
  COUNT(oi.id)       AS item_count,
  SUM(oi.quantity)   AS total_units
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id;

-- Active product listing view — used by public storefront
CREATE OR REPLACE VIEW active_products AS
SELECT
  p.*,
  c.name  AS collection_name,
  c.slug  AS collection_slug
FROM products p
LEFT JOIN collections c ON c.id = p.collection_id
WHERE p.active = true;
