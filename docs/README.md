# Glow Weave – Luxury Skincare Serum E-Commerce

A complete luxury e-commerce website for premium skincare serums built with React.js, Node.js/Express, and Supabase.

## 🌟 Features

### Public Website
- **Home Page** – Hero, custom line block, featured products, video section, banner, reviews, FAQs, blog preview
- **Collection Page** – Filter by category, sort products, search
- **Product Details** – Image gallery, zoom, tabs (description/benefits/ingredients/how-to-use), reviews, related products
- **Reviews Gallery** – WhatsApp screenshots, before/after, text reviews
- **Blog** – Skincare articles with full content
- **FAQs** – Accordion-style FAQ
- **Cart** – localStorage-based cart (works without login)
- **Checkout** – Guest checkout with JazzCash/Easypaisa/COD payment
- **Order Success** – WhatsApp support button
- **Optional Login** – User can register/login to view order history
- **Policy Pages** – Privacy, Terms, Shipping, Return & Refund
- **About Us & Contact Us**

### Admin Panel (`/admin`)
- **Dashboard** – Stats cards + recent orders table
- **Product Management** – Full CRUD with images, price, badges, benefits
- **Order Management** – View orders, update status, filter by status
- **Reviews Management** – Add/edit/delete reviews with images
- **Blog Management** – Create/publish/unpublish blogs
- **FAQ Management** – Add/reorder/delete FAQs
- **Hero Section** – Edit all hero content
- **Header Management** – Logo, announcement, collection dropdown
- **Banner Section** – Edit banner image, text, links
- **Video Section** – Add/manage customer videos
- **Custom Lines** – Manage glowing line block under hero
- **Collections** – Add/edit/delete serum categories
- **Subscribers** – View and export email subscribers
- **Site Settings** – Contact info, social links, payment numbers

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 8+
- Supabase account (free tier works)

### 1. Clone & Setup

```bash
cd "Glow weeve"
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create `.env` file:
```
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Run development server:
```bash
npm run dev
```
→ Opens at http://localhost:3000

### 3. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```
PORT=5000
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=your-super-secret-key
ADMIN_EMAIL=admin@glowweave.pk
ADMIN_PASSWORD=admin123
FRONTEND_URL=http://localhost:3000
```

Run backend:
```bash
npm run dev
```
→ Runs at http://localhost:5000

### 4. Supabase Setup

1. Create a new Supabase project at https://supabase.com
2. Go to **SQL Editor** and run the contents of `supabase-schema.sql`
3. Go to **Storage** and create these buckets:
   - `product-images` (public)
   - `review-media` (public)
   - `blog-images` (public)
   - `site-assets` (public)
   - `payment-proofs` (private)
   - `videos` (public)

### 5. Admin Login

Visit: http://localhost:3000/admin/login

Default credentials:
- Email: `admin@glowweave.pk`
- Password: `admin123`

## 🎨 Design System

| Color | Hex |
|-------|-----|
| Background | `#FFF8F0` |
| Cream | `#F7E7CE` |
| Gold | `#C9A24D` |
| Dark Text | `#2B2118` |
| Soft Pink | `#F3D9D1` |
| Border | `#E8D8BD` |

## 📁 Project Structure

```
Glow weeve/
├── frontend/                 # React + Vite frontend
│   ├── public/               # Static assets (product images)
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/        # Admin layout, protected route
│   │   │   ├── home/         # Home page sections
│   │   │   ├── layout/       # Header, Footer, PageLayout
│   │   │   └── ui/           # Shared UI components
│   │   ├── context/          # Cart, Auth, AdminAuth
│   │   ├── data/             # Demo/seed data
│   │   ├── lib/              # Supabase client
│   │   └── pages/
│   │       ├── admin/        # Admin panel pages
│   │       └── *.jsx         # Public pages
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/                  # Node.js + Express API
│   ├── lib/                  # Supabase client (server)
│   ├── middleware/           # Auth, file upload
│   └── routes/               # API routes
├── supabase-schema.sql       # Database schema + seed data
└── README.md
```

## 📦 Build for Production

```bash
# Frontend
cd frontend
npm run build
# Output in frontend/dist/

# Backend
cd backend
npm start
```

## 🔒 Security

- Admin routes protected with JWT
- File uploads validated (images/videos only, 10MB max)
- Rate limiting on all API routes
- Helmet.js for security headers
- Supabase RLS policies
- Environment variables for all secrets
- Service role key never exposed to frontend

## 💳 Payment Methods

- **JazzCash** – Customer uploads payment screenshot
- **Easypaisa** – Customer uploads payment screenshot  
- **Cash on Delivery** – No proof required

## 📱 Mobile Responsive

Fully responsive design tested on mobile, tablet, and desktop.
