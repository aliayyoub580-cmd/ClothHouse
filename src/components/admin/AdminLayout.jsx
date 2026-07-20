import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiGrid, FiPackage, FiShoppingBag, FiStar, FiFileText, FiHelpCircle,
  FiImage, FiVideo, FiLayout, FiAlignLeft, FiUsers, FiSettings,
  FiLogOut, FiMenu, FiX, FiTag, FiHome, FiChevronLeft, FiCreditCard,
  FiTrendingUp,
} from 'react-icons/fi'
import { useAdminAuth } from '../../context/AdminAuthContext'

const navItems = [
  { to: '/admin/dashboard', icon: FiGrid, label: 'Dashboard' },
  { to: '/admin/products', icon: FiPackage, label: 'Products' },
  { to: '/admin/orders', icon: FiShoppingBag, label: 'Orders' },
  { to: '/admin/payments', icon: FiCreditCard, label: 'Payments' },
  { to: '/admin/profit-analytics', icon: FiTrendingUp, label: 'Profit Analytics' },
  { to: '/admin/collections', icon: FiTag, label: 'Collections' },
  { to: '/admin/reviews', icon: FiStar, label: 'Reviews' },
  { to: '/admin/blogs', icon: FiFileText, label: 'Blogs' },
  { to: '/admin/faqs', icon: FiHelpCircle, label: 'FAQs' },
  { to: '/admin/hero', icon: FiHome, label: 'Hero / Slider' },
  { to: '/admin/header', icon: FiLayout, label: 'Header' },
  { to: '/admin/banner', icon: FiImage, label: 'Banner' },
  { to: '/admin/videos', icon: FiVideo, label: 'Videos' },
  { to: '/admin/custom-lines', icon: FiAlignLeft, label: 'Marquee Text' },
  { to: '/admin/subscribers', icon: FiUsers, label: 'Subscribers' },
  { to: '/admin/site-settings', icon: FiSettings, label: 'Site Settings' },
]

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const { admin, adminLogout } = useAdminAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    adminLogout()
    navigate('/admin/login')
  }

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="w-64 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col h-full z-30"
          >
            {/* Logo */}
            <div className="p-5 border-b border-gray-800 flex items-center gap-3">
              <div className="w-9 h-9 bg-amber-700 rounded-full flex items-center justify-center">
                <span className="text-amber-100 font-bold font-serif text-base">C</span>
              </div>
              <div>
                <p className="font-serif text-lg text-white font-semibold">ClothHouse</p>
                <p className="font-sans text-xs text-gray-500">Admin Panel</p>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label="Admin navigation">
              {navItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => `admin-sidebar-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span className="text-sm">{label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Admin Info */}
            <div className="p-4 border-t border-gray-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-amber-900/30 rounded-full flex items-center justify-center">
                  <span className="text-amber-400 text-xs font-bold uppercase">
                    {admin?.email?.[0] || 'A'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-xs text-white font-medium truncate">
                    {admin?.email || 'admin@clothhouse.pk'}
                  </p>
                  <p className="font-sans text-xs text-gray-500">Administrator</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-sans text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-all"
              >
                <FiLogOut size={13} /> Sign Out
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-5">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 text-gray-400 hover:text-white transition-colors"
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? <FiChevronLeft size={18} /> : <FiMenu size={18} />}
          </button>
          <div className="flex items-center gap-4">
            <span className="font-sans text-xs text-gray-500">ClothHouse Admin</span>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-sans text-gray-400 hover:text-amber-400 flex items-center gap-1.5 transition-colors"
            >
              View Store →
            </a>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5 lg:p-6 bg-gray-950">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
