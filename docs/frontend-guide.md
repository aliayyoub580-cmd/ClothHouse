# Frontend Guide

## Stack

The frontend is a React 18 single page app built with Vite. It uses:

- `react-router-dom` for routing.
- `axios` for backend API calls.
- `@supabase/supabase-js` for direct Supabase client access where needed.
- `tailwindcss` for styling.
- `framer-motion` and `react-intersection-observer` for motion and viewport effects.
- `react-hot-toast` for toast notifications.
- `react-icons` for iconography.
- `react-quill` for rich text editing in admin content areas.

## Entry Points

- `frontend/src/main.jsx` mounts the React app.
- `frontend/src/App.jsx` defines all public and admin routes.
- `frontend/src/index.css` contains global styles.
- `frontend/vite.config.js` sets the local dev server to port `3000` and proxies API/upload paths to the backend.

## Public Routes

| Path | Page | Purpose |
| --- | --- | --- |
| `/` | `Home.jsx` | Homepage with hero, product, review, FAQ, blog, banner, video, and custom line sections. |
| `/collection` | `Collection.jsx` | Product listing with filters, sorting, and search. |
| `/collection/:category` | `Collection.jsx` | Category-filtered product listing. |
| `/product/:slug` | `ProductDetails.jsx` | Product detail, gallery, tabs, reviews, and related products. |
| `/reviews` | `ReviewsGallery.jsx` | Review gallery for customer proof and social trust. |
| `/blogs` | `Blogs.jsx` | Blog listing. |
| `/blog/:slug` | `BlogDetails.jsx` | Full blog article. |
| `/faqs` | `FAQs.jsx` | FAQ accordion page. |
| `/cart` | `Cart.jsx` | Shopping cart. |
| `/checkout` | `Checkout.jsx` | Checkout and payment proof upload flow. |
| `/order-success` | `OrderSuccess.jsx` | Confirmation after checkout. |
| `/track-order` | `TrackOrder.jsx` | Customer order lookup. |
| `/login` | `Login.jsx` | Optional customer login/register page. |
| `/profile` | `Profile.jsx` | Customer profile/order area. |
| `/about` | `AboutUs.jsx` | About page. |
| `/contact` | `ContactUs.jsx` | Contact page. |
| `/privacy-policy` | `PrivacyPolicy.jsx` | Privacy policy. |
| `/terms` | `TermsConditions.jsx` | Terms and conditions. |
| `/shipping-policy` | `ShippingPolicy.jsx` | Shipping policy. |
| `/return-refund` | `ReturnRefund.jsx` | Return and refund policy. |

## Admin Routes

The admin login route is public:

- `/admin/login`

The rest of the admin routes are nested under `/admin` and wrapped in `AdminProtectedRoute` and `AdminLayout`.

| Path | Page | Purpose |
| --- | --- | --- |
| `/admin/dashboard` | `AdminDashboard.jsx` | Stats and recent order overview. |
| `/admin/products` | `AdminProducts.jsx` | Product CRUD and catalog management. |
| `/admin/orders` | `AdminOrders.jsx` | Order review and status updates. |
| `/admin/payments` | `AdminPayments.jsx` | Payment review workflow. |
| `/admin/profit-analytics` | `AdminProfitAnalytics.jsx` | Revenue, cost, and profit views. |
| `/admin/reviews` | `AdminReviews.jsx` | Review CRUD and media management. |
| `/admin/blogs` | `AdminBlogs.jsx` | Blog creation and publishing. |
| `/admin/faqs` | `AdminFAQs.jsx` | FAQ CRUD and ordering. |
| `/admin/hero` | `AdminHero.jsx` | Homepage hero content. |
| `/admin/header` | `AdminHeader.jsx` | Header and announcement settings. |
| `/admin/banner` | `AdminBanner.jsx` | Homepage banner content. |
| `/admin/videos` | `AdminVideos.jsx` | Customer video content. |
| `/admin/custom-lines` | `AdminCustomLines.jsx` | Custom line block below hero. |
| `/admin/subscribers` | `AdminSubscribers.jsx` | Newsletter subscribers. |
| `/admin/collections` | `AdminCollections.jsx` | Product categories/collections. |
| `/admin/site-settings` | `AdminSiteSettings.jsx` | Contact, social, payment, and global settings. |

## Context Providers

`CartContext.jsx` manages the shopping cart. It stores cart items in `localStorage` using the `gw_cart` key and exposes `addItem`, `removeItem`, `updateQty`, `clearCart`, `cartCount`, and `cartTotal`.

`AuthContext.jsx` manages optional customer login. The current implementation creates a demo customer object and stores it in `localStorage` using the `gw_user` key. It does not currently call Supabase Auth or the backend for customer auth.

`AdminAuthContext.jsx` manages admin login. It calls `POST /api/admin/login`, stores the JWT in `localStorage` using `gw_admin_token`, stores admin data in `gw_admin`, and sets the default Axios `Authorization` header.

## Assets

Product and brand imagery are stored in `frontend/public/`. A similar root-level `PUBLIC/` folder also exists with image copies. The Vite build copies public assets into `frontend/dist/`.

Static SEO files include:

- `frontend/public/robots.txt`
- `frontend/public/sitemap.xml`

## Customer Shopping Flow

1. Customer browses collections and product details.
2. Customer adds items to cart.
3. Cart state is saved locally in the browser.
4. Customer checks out as a guest or after optional local/demo login.
5. For JazzCash/Easypaisa/bank transfer style payments, the customer can upload a payment proof file.
6. Backend creates the order and order items.
7. Customer lands on the order success page and can track the order later.

