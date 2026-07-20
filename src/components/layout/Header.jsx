import React, { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiSearch, FiShoppingCart, FiUser, FiMenu, FiX, FiChevronDown, FiHeart,
  FiGrid, FiScissors, FiTag, FiArrowRight, FiPackage,
} from 'react-icons/fi'
import axios from 'axios'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { demoSiteSettings } from '../../data/demoData'

const defaultAnnouncement = '🎉 Free Delivery on Orders Over PKR 3,000 | Cash on Delivery Available | New Arrivals Every Week 🎉'

const MEGA_MENU = {
  Collections: [
    { label: 'Lawn Collection', to: '/collection/lawn-collection' },
    { label: 'Cotton Collection', to: '/collection/cotton-collection' },
    { label: 'Chiffon Collection', to: '/collection/chiffon-collection' },
    { label: 'Formal Wear', to: '/collection/formal-wear' },
    { label: 'Festive Wear', to: '/collection/festive-wear' },
    { label: 'Casual Wear', to: '/collection/casual-wear' },
    { label: 'New Arrivals', to: '/collection/new-arrivals' },
    { label: 'Best Sellers', to: '/collection/best-sellers' },
  ],
  Fabric: [
    { label: 'Lawn', to: '/collection/lawn-collection' },
    { label: 'Cotton', to: '/collection/cotton-collection' },
    { label: 'Chiffon', to: '/collection/chiffon-collection' },
    { label: 'Linen', to: '/collection/linen-collection' },
    { label: 'Organza', to: '/collection/organza-collection' },
    { label: 'Khaddar', to: '/collection/khaddar-collection' },
    { label: 'Velvet', to: '/collection/velvet-collection' },
    { label: 'Silk', to: '/collection/silk' },
  ],
  'Shop by Type': [
    { label: 'Unstitched', to: '/collection/unstitched' },
    { label: 'Stitched', to: '/collection/stitched' },
    { label: '2 Piece', to: '/collection/2-piece' },
    { label: '3 Piece', to: '/collection/3-piece' },
    { label: 'Ready to Wear', to: '/collection/ready-to-wear' },
    { label: 'Luxury Pret', to: '/collection/luxury-pret' },
    { label: 'On Sale', to: '/collection/sale' },
    { label: 'New Arrivals', to: '/collection/new-arrivals' },
  ],
}

const MENU_ICONS = {
  Collections: FiGrid,
  Fabric: FiScissors,
  'Shop by Type': FiTag,
}

export default function Header() {
  const [headerSettings, setHeaderSettings] = useState({
    logo_text: 'ClothHouse',
    announcement_text: defaultAnnouncement,
    announcement_link: '',
    search_enabled: 'true',
  })
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMegaMenu, setOpenMegaMenu] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileExpandedSection, setMobileExpandedSection] = useState(null)
  const { cartCount } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const megaRef = useRef(null)
  const searchRef = useRef(null)

  useEffect(() => {
    const loadHeader = async () => {
      try {
        const { data } = await axios.get('/api/settings')
        if (data) {
          setHeaderSettings(prev => ({
            ...prev,
            logo_text: data.logo_text || prev.logo_text,
            announcement_text: data.announcement_text || prev.announcement_text,
            announcement_link: data.announcement_link || prev.announcement_link,
            search_enabled: data.search_enabled ?? prev.search_enabled,
          }))
        }
      } catch (err) {
        console.error(err)
      }
    }
    loadHeader()
  }, [])

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // Close mega menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) setOpenMegaMenu(null)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close search on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setMobileOpen(false)
        setOpenMegaMenu(null)
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/collection?search=${encodeURIComponent(searchQuery)}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  const desktopNavItems = [
    { label: 'Home', to: '/' },
    { label: 'New Arrivals', to: '/collection/new-arrivals' },
    { label: 'Sale', to: '/collection/sale', highlight: true },
    { label: 'Collection', to: '/collection', hasMega: true },
  ]

  return (
    <>
      {/* Announcement Bar */}
      {headerSettings.announcement_link ? (
        <a
          href={headerSettings.announcement_link}
          className="block bg-brown-dark text-cream text-center text-[11px] py-2 px-4 font-sans tracking-wider hover:bg-brown transition-colors"
        >
          {headerSettings.announcement_text}
        </a>
      ) : (
        <div className="bg-brown-dark text-cream text-center text-[11px] py-2 px-4 font-sans tracking-wider overflow-hidden">
          <span className="inline-block">{headerSettings.announcement_text}</span>
        </div>
      )}

      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-ivory/97 backdrop-blur-md shadow-luxury border-b border-border/50'
            : 'bg-ivory/95 backdrop-blur-sm border-b border-border/40'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-[72px] gap-4">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0" aria-label="ClothHouse — Home">
              <div className="w-9 h-9 bg-brown rounded-full flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105">
                <span className="text-cream font-serif font-semibold text-base leading-none">C</span>
              </div>
              <div className="whitespace-nowrap leading-none">
                <span className="font-serif text-xl font-semibold text-brown tracking-wide">
                  {headerSettings.logo_text || 'ClothHouse'}
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav
              className="hidden lg:flex items-center justify-center gap-0.5 flex-1 overflow-visible"
              aria-label="Main navigation"
              ref={megaRef}
            >
              {desktopNavItems.map((link) =>
                link.hasMega ? (
                  <div key={link.label}>
                    <button
                      onClick={() => setOpenMegaMenu(openMegaMenu === link.label ? null : link.label)}
                      onMouseEnter={() => setOpenMegaMenu(link.label)}
                      aria-expanded={openMegaMenu === link.label}
                      aria-haspopup="true"
                      className={`flex items-center gap-1 px-3 py-2 text-[13px] font-sans font-medium transition-colors ${
                        openMegaMenu === link.label ? 'text-brown' : 'text-dark-text hover:text-brown'
                      }`}
                    >
                      {link.label}
                      <FiChevronDown
                        size={13}
                        className={`transition-transform duration-200 ${openMegaMenu === link.label ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {openMegaMenu === link.label && (
                      <div
                        onMouseLeave={() => setOpenMegaMenu(null)}
                        className="absolute top-full left-0 right-0 w-full bg-white shadow-[0_18px_45px_rgba(62,43,31,0.10)] border-t border-border/70 z-50"
                        role="menu"
                        aria-label="Collection categories"
                      >
                        <div className="max-w-[1320px] mx-auto px-8 xl:px-10 py-10 xl:py-12 grid grid-cols-2 xl:grid-cols-4 gap-x-12 gap-y-10 xl:gap-x-14">
                          {Object.entries(MEGA_MENU).map(([section, items]) => {
                            const SectionIcon = MENU_ICONS[section]
                            return (
                              <section key={section} aria-labelledby={`mega-${section.replaceAll(' ', '-').toLowerCase()}`}>
                                <h2
                                  id={`mega-${section.replaceAll(' ', '-').toLowerCase()}`}
                                  className="flex items-center gap-2.5 mb-6 font-sans text-[13px] uppercase tracking-[0.18em] font-bold text-brown"
                                >
                                  <SectionIcon size={17} strokeWidth={1.6} aria-hidden="true" />
                                  {section}
                                </h2>
                                <ul className="space-y-3" role="none">
                                  {items.map((item) => (
                                    <li key={item.label} role="none">
                                      <Link
                                        to={item.to}
                                        onClick={() => setOpenMegaMenu(null)}
                                        role="menuitem"
                                        className="group relative flex w-fit items-center gap-2 py-0.5 font-sans text-[17px] leading-6 font-medium text-dark-text/75 hover:text-brown focus-visible:text-brown focus-visible:outline-none transition-colors duration-[250ms]"
                                      >
                                        <span className="relative after:absolute after:left-0 after:-bottom-1 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-brown after:transition-transform after:duration-[250ms] group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100">
                                          {item.label}
                                        </span>
                                        <FiArrowRight className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-[250ms]" size={14} aria-hidden="true" />
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </section>
                            )
                          })}

                          <Link
                            to="/collection"
                            onClick={() => setOpenMegaMenu(null)}
                            className="group relative min-h-[330px] overflow-hidden rounded-2xl shadow-[0_10px_28px_rgba(62,43,31,0.15)] hover:shadow-[0_18px_42px_rgba(62,43,31,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brown focus-visible:ring-offset-2 transition-shadow duration-[250ms]"
                            aria-label="Shop the Summer Luxury Collection"
                          >
                            <img
                              src="/images/mega-menu-summer-luxury.png"
                              alt="Model wearing an ivory embroidered Pakistani summer outfit"
                              width="1024"
                              height="1536"
                              loading="lazy"
                              className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-brown-dark/95 via-brown-dark/30 to-transparent" aria-hidden="true" />
                            <div className="absolute inset-x-0 bottom-0 p-6 text-cream">
                              <p className="font-serif text-2xl leading-tight">Summer Luxury Collection</p>
                              <p className="mt-2 max-w-xs font-sans text-sm leading-5 text-cream/85">
                                Discover timeless elegance crafted for every occasion.
                              </p>
                              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 font-sans text-sm font-semibold text-brown shadow-card transition-transform duration-[250ms] group-hover:-translate-y-0.5">
                                Shop Collection <FiArrowRight size={15} aria-hidden="true" />
                              </span>
                            </div>
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    onMouseEnter={() => setOpenMegaMenu(null)}
                    className={({ isActive }) =>
                      `px-3 py-2 text-[13px] font-sans font-medium transition-colors relative ${
                        link.highlight
                          ? isActive
                            ? 'text-red-600 font-semibold'
                            : 'text-red-500 hover:text-red-700 font-semibold'
                          : isActive
                          ? 'text-brown'
                          : 'text-dark-text hover:text-brown'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                )
              )}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1 lg:gap-2 flex-shrink-0">
              {/* Search */}
              {headerSettings.search_enabled !== 'false' && (
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="p-2 text-dark-text hover:text-brown transition-colors"
                  aria-label="Search products"
                  aria-expanded={searchOpen}
                >
                  <FiSearch size={19} strokeWidth={2} />
                </button>
              )}

              {/* Wishlist (links to profile for now) */}
              <Link
                to={user ? '/profile' : '/login'}
                className="hidden sm:flex p-2 text-dark-text hover:text-brown transition-colors"
                aria-label="Wishlist"
              >
                <FiHeart size={19} strokeWidth={2} />
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className="relative p-2 text-dark-text hover:text-brown transition-colors"
                aria-label={`Shopping cart, ${cartCount} item${cartCount !== 1 ? 's' : ''}`}
              >
                <FiShoppingCart size={20} strokeWidth={2} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brown text-cream text-[10px] w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded-full flex items-center justify-center font-sans font-semibold ring-2 ring-ivory">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>

              {/* Account – desktop */}
              <Link
                to="/track-order"
                className="hidden lg:flex items-center gap-1.5 border border-brown/40 text-brown px-4 py-2 rounded-full text-[13px] font-sans font-medium hover:bg-brown hover:text-cream hover:border-brown transition-colors"
                aria-label="Track your order"
              >
                <FiPackage size={14} />
                Track Order
              </Link>

              <Link
                to={user ? '/profile' : '/login'}
                className="hidden lg:flex items-center gap-1.5 bg-brown text-cream px-5 py-2 rounded-full text-[13px] font-sans font-medium hover:bg-brown-dark transition-colors shadow-card"
              >
                <FiUser size={14} />
                {user ? 'Account' : 'Login'}
              </Link>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 text-dark-text"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <FiX size={21} /> : <FiMenu size={21} />}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-border bg-ivory overflow-hidden"
            >
              <form onSubmit={handleSearch} className="max-w-2xl mx-auto px-4 py-3 flex gap-3" role="search">
                <label htmlFor="site-search" className="sr-only">Search for clothing</label>
                <input
                  id="site-search"
                  ref={searchRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search suits, collections, fabrics..."
                  className="luxury-input flex-1"
                  autoFocus
                  autoComplete="off"
                />
                <button type="submit" className="btn-gold px-6 py-2.5 text-sm">
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 lg:hidden"
            >
              {/* Backdrop */}
              <div
                className="absolute inset-0 bg-dark-text/40"
                onClick={() => setMobileOpen(false)}
                aria-hidden="true"
              />

              {/* Drawer */}
              <motion.nav
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'tween', duration: 0.28 }}
                className="absolute right-0 top-0 h-full w-[300px] bg-ivory shadow-luxury flex flex-col"
                aria-label="Mobile navigation"
              >
                {/* Drawer header */}
                <div className="flex items-center justify-between p-5 border-b border-border">
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2"
                  >
                    <div className="w-8 h-8 bg-brown rounded-full flex items-center justify-center">
                      <span className="text-cream font-serif font-semibold text-sm">C</span>
                    </div>
                    <span className="font-serif text-lg font-semibold text-brown">ClothHouse</span>
                  </Link>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-2 text-dark-text"
                    aria-label="Close mobile menu"
                  >
                    <FiX size={20} />
                  </button>
                </div>

                {/* Nav items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-1">
                  <Link to="/" onClick={() => setMobileOpen(false)} className="block px-4 py-3 font-sans text-sm text-dark-text hover:text-brown hover:bg-blush rounded-xl transition-colors">Home</Link>
                  <Link to="/collection/new-arrivals" onClick={() => setMobileOpen(false)} className="block px-4 py-3 font-sans text-sm text-dark-text hover:text-brown hover:bg-blush rounded-xl transition-colors">New Arrivals</Link>

                  <Link
                    to="/collection/sale"
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 font-sans text-sm font-semibold text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    Sale
                  </Link>
                  <Link
                    to="/collection"
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 pt-4 pb-2 font-sans text-xs uppercase tracking-[0.18em] font-bold text-brown"
                  >
                    Collection
                  </Link>
                  {Object.entries(MEGA_MENU).map(([section, items]) => {
                    const SectionIcon = MENU_ICONS[section]
                    const isExpanded = mobileExpandedSection === section
                    return (
                      <div key={section} className="border-b border-border/60 last:border-b-0">
                        <button
                          type="button"
                          onClick={() => setMobileExpandedSection(isExpanded ? null : section)}
                          aria-expanded={isExpanded}
                          aria-controls={`mobile-mega-${section.replaceAll(' ', '-').toLowerCase()}`}
                          className="w-full flex items-center gap-2.5 px-4 py-3.5 font-sans text-[13px] uppercase tracking-[0.12em] font-semibold text-dark-text hover:text-brown hover:bg-blush rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brown/40"
                        >
                          <SectionIcon size={16} strokeWidth={1.6} aria-hidden="true" />
                          <span>{section}</span>
                          <FiChevronDown
                            size={15}
                            className={`ml-auto transition-transform duration-[250ms] ${isExpanded ? 'rotate-180 text-brown' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              id={`mobile-mega-${section.replaceAll(' ', '-').toLowerCase()}`}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden px-3 pb-3"
                            >
                              {items.map((item) => (
                                <Link
                                  key={`${section}-${item.label}`}
                                  to={item.to}
                                  onClick={() => setMobileOpen(false)}
                                  className="block rounded-lg px-4 py-2.5 font-sans text-[15px] font-medium text-dark-text/70 hover:text-brown hover:bg-blush/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brown/40 transition-colors duration-[250ms]"
                                >
                                  {item.label}
                                </Link>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}

                  <div className="pt-4 border-t border-border space-y-2">
                    <Link
                      to="/track-order"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 font-sans text-sm font-semibold text-brown bg-blush/60 hover:bg-blush rounded-xl transition-colors"
                    >
                      <FiPackage size={15} />
                      Track Order
                    </Link>
                    <Link
                      to={user ? '/profile' : '/login'}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 font-sans text-sm text-dark-text hover:text-brown hover:bg-blush rounded-xl transition-colors"
                    >
                      <FiUser size={15} />
                      {user ? 'My Account' : 'Login / Register'}
                    </Link>
                    <Link
                      to="/cart"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 font-sans text-sm text-dark-text hover:text-brown hover:bg-blush rounded-xl transition-colors"
                    >
                      <FiShoppingCart size={15} />
                      Cart
                      {cartCount > 0 && (
                        <span className="ml-auto bg-brown text-cream text-xs px-2 py-0.5 rounded-full font-sans font-medium">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                  </div>
                </div>
              </motion.nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}
