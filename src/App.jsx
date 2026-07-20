import React from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { AdminAuthProvider } from './context/AdminAuthContext'

// Public Pages
import Home from './pages/Home'
import Collection from './pages/Collection'
import ProductDetails from './pages/ProductDetails'
import ReviewsGallery from './pages/ReviewsGallery'
import Blogs from './pages/Blogs'
import BlogDetails from './pages/BlogDetails'
import FAQs from './pages/FAQs'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import TrackOrder from './pages/TrackOrder'
import Login from './pages/Login'
import Profile from './pages/Profile'
import AboutUs from './pages/AboutUs'
import ContactUs from './pages/ContactUs'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsConditions from './pages/TermsConditions'
import ShippingPolicy from './pages/ShippingPolicy'
import ReturnRefund from './pages/ReturnRefund'
import NotFound from './pages/NotFound'

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProducts from './pages/admin/AdminProducts'
import AdminOrders from './pages/admin/AdminOrders'
import AdminPayments from './pages/admin/AdminPayments'
import AdminProfitAnalytics from './pages/admin/AdminProfitAnalytics'
import AdminReviews from './pages/admin/AdminReviews'
import AdminBlogs from './pages/admin/AdminBlogs'
import AdminFAQs from './pages/admin/AdminFAQs'
import AdminHero from './pages/admin/AdminHero'
import AdminHeader from './pages/admin/AdminHeader'
import AdminBanner from './pages/admin/AdminBanner'
import AdminVideos from './pages/admin/AdminVideos'
import AdminCustomLines from './pages/admin/AdminCustomLines'
import AdminSubscribers from './pages/admin/AdminSubscribers'
import AdminSiteSettings from './pages/admin/AdminSiteSettings'
import AdminCollections from './pages/admin/AdminCollections'
import AdminProtectedRoute from './components/admin/AdminProtectedRoute'
import AdminLayout from './components/admin/AdminLayout'
import ScrollToTop from './components/layout/ScrollToTop'

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <Routes location={location}>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/collection" element={<Collection />} />
      <Route path="/collection/:category" element={<Collection />} />
      <Route path="/product/:slug" element={<ProductDetails />} />
      <Route path="/reviews" element={<ReviewsGallery />} />
      <Route path="/blogs" element={<Blogs />} />
      <Route path="/blog/:slug" element={<BlogDetails />} />
      <Route path="/faqs" element={<FAQs />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-success" element={<OrderSuccess />} />
      <Route path="/track-order" element={<TrackOrder />} />
      <Route path="/login" element={<Login />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/contact" element={<ContactUs />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsConditions />} />
      <Route path="/shipping-policy" element={<ShippingPolicy />} />
      <Route path="/return-refund" element={<ReturnRefund />} />

      {/* Admin */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={
        <AdminProtectedRoute>
          <AdminLayout />
        </AdminProtectedRoute>
      }>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="profit-analytics" element={<AdminProfitAnalytics />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="blogs" element={<AdminBlogs />} />
        <Route path="faqs" element={<AdminFAQs />} />
        <Route path="hero" element={<AdminHero />} />
        <Route path="header" element={<AdminHeader />} />
        <Route path="banner" element={<AdminBanner />} />
        <Route path="videos" element={<AdminVideos />} />
        <Route path="custom-lines" element={<AdminCustomLines />} />
        <Route path="subscribers" element={<AdminSubscribers />} />
        <Route path="collections" element={<AdminCollections />} />
        <Route path="site-settings" element={<AdminSiteSettings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AdminAuthProvider>
        <AuthProvider>
          <CartProvider>
            <AnimatedRoutes />
          </CartProvider>
        </AuthProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  )
}



