import React, { useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { FiFilter, FiX, FiChevronDown } from 'react-icons/fi'
import axios from 'axios'
import PageLayout from '../components/layout/PageLayout'
import ProductCard from '../components/ui/ProductCard'
import { demoCollections, demoProducts } from '../data/demoData'

const FABRICS = ['Lawn', 'Cotton', 'Chiffon', 'Linen', 'Organza', 'Khaddar', 'Velvet', 'Silk']
const TYPES = ['Unstitched', 'Stitched', '2 Piece', '3 Piece', 'Ready to Wear']
const SIZES = ['XS', 'S', 'Small', 'Medium', 'Large', 'XL', 'XXL']

export default function Collection() {
  const { category } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const searchQuery = searchParams.get('search') || ''

  const [sort, setSort] = useState('featured')
  const [products, setProducts] = useState([])
  const [collections, setCollections] = useState(demoCollections)
  const [loading, setLoading] = useState(true)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  // Filters
  const [selectedFabric, setSelectedFabric] = useState([])
  const [selectedType, setSelectedType] = useState([])
  const [selectedSize, setSelectedSize] = useState([])
  const [priceRange, setPriceRange] = useState([0, 50000])
  const [showNewOnly, setShowNewOnly] = useState(false)
  const [showSaleOnly, setShowSaleOnly] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [{ data: productsData }, { data: collectionsData }] = await Promise.all([
          axios.get('/api/products'),
          axios.get('/api/collections'),
        ])
        setProducts(productsData && productsData.length > 0 ? productsData : demoProducts)
        if (collectionsData && collectionsData.length > 0) setCollections(collectionsData)
      } catch {
        setProducts(demoProducts)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const activeCategory = category || 'all'

  const clearFilters = () => {
    setSelectedFabric([])
    setSelectedType([])
    setSelectedSize([])
    setPriceRange([0, 50000])
    setShowNewOnly(false)
    setShowSaleOnly(false)
  }

  const hasActiveFilters =
    selectedFabric.length > 0 ||
    selectedType.length > 0 ||
    selectedSize.length > 0 ||
    showNewOnly ||
    showSaleOnly

  const filtered = useMemo(() => {
    let items = [...products].filter(p => p.active !== false)

    // Category/collection filter
    if (activeCategory && activeCategory !== 'all') {
      items = items.filter((p) => {
        const cat = (p.category || '').toLowerCase()
        const colSlug = activeCategory.toLowerCase()
        const collectionName = colSlug.replace(/-collection$/, '').replace(/-/g, ' ')
        return (
          cat.includes(colSlug.replace(/-/g, ' ')) ||
          (p.fabric || '').toLowerCase().includes(collectionName) ||
          (p.product_type || '').toLowerCase().includes(colSlug.replace(/-/g, ' ')) ||
          (colSlug === 'new-arrivals' && Boolean(p.new_arrival)) ||
          (colSlug === 'sale' && Boolean(p.discount_price))
        )
      })
    }

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      items = items.filter((p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.short_description || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.fabric || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
      )
    }

    // Fabric filter
    if (selectedFabric.length > 0) {
      items = items.filter((p) => selectedFabric.some(f => (p.fabric || '').toLowerCase() === f.toLowerCase()))
    }

    // Type filter
    if (selectedType.length > 0) {
      items = items.filter((p) => selectedType.some(t => (p.product_type || '').toLowerCase().includes(t.toLowerCase())))
    }

    // Size filter
    if (selectedSize.length > 0) {
      items = items.filter((p) => {
        const sizes = p.sizes || []
        return selectedSize.some(s => sizes.map(x => x.toLowerCase()).includes(s.toLowerCase()))
      })
    }

    // Price range
    items = items.filter((p) => {
      const price = p.discount_price || p.price || 0
      return price >= priceRange[0] && price <= priceRange[1]
    })

    // New arrivals only
    if (showNewOnly) items = items.filter(p => p.new_arrival)

    // Sale only
    if (showSaleOnly) items = items.filter(p => p.discount_price && p.price > p.discount_price)

    // Sorting
    switch (sort) {
      case 'price-asc': return [...items].sort((a, b) => (a.discount_price || a.price) - (b.discount_price || b.price))
      case 'price-desc': return [...items].sort((a, b) => (b.discount_price || b.price) - (a.discount_price || a.price))
      case 'newest': return [...items].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      case 'best-selling': return [...items].sort((a, b) => (b.best_seller ? 1 : 0) - (a.best_seller ? 1 : 0))
      default: return [...items].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    }
  }, [activeCategory, products, searchQuery, selectedFabric, selectedType, selectedSize, priceRange, showNewOnly, showSaleOnly, sort])

  const pageTitle = searchQuery
    ? `Search: "${searchQuery}"`
    : activeCategory !== 'all'
    ? activeCategory.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    : 'All Collections'

  const FilterSidebar = () => (
    <aside className="lg:w-56 xl:w-60 flex-shrink-0" aria-label="Product filters">
      <div className="sticky top-24">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-sans font-semibold text-sm text-dark-text uppercase tracking-widest">Filters</h3>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="text-xs font-sans text-brown hover:underline">
              Clear all
            </button>
          )}
        </div>

        {/* Collections */}
        <div className="mb-6">
          <p className="font-sans text-[11px] uppercase tracking-widest text-dark-text/50 mb-2.5">Category</p>
          <div className="space-y-1">
            {collections.map((col) => (
              <button
                key={col.id}
                onClick={() => navigate(col.slug === 'all' ? '/collection' : `/collection/${col.slug}`)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-sans transition-all ${
                  activeCategory === col.slug
                    ? 'bg-brown text-cream font-medium'
                    : 'text-dark-text/70 hover:bg-blush hover:text-brown'
                }`}
              >
                {col.name}
              </button>
            ))}
          </div>
        </div>

        {/* Fabric */}
        <div className="mb-6">
          <p className="font-sans text-[11px] uppercase tracking-widest text-dark-text/50 mb-2.5">Fabric</p>
          <div className="space-y-1.5">
            {FABRICS.map(f => (
              <label key={f} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selectedFabric.includes(f)}
                  onChange={() => setSelectedFabric(prev =>
                    prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]
                  )}
                  className="rounded border-border accent-brown w-3.5 h-3.5"
                />
                <span className="text-xs font-sans text-dark-text/70 group-hover:text-brown">{f}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Type */}
        <div className="mb-6">
          <p className="font-sans text-[11px] uppercase tracking-widest text-dark-text/50 mb-2.5">Type</p>
          <div className="space-y-1.5">
            {TYPES.map(t => (
              <label key={t} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selectedType.includes(t)}
                  onChange={() => setSelectedType(prev =>
                    prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]
                  )}
                  className="rounded border-border accent-brown w-3.5 h-3.5"
                />
                <span className="text-xs font-sans text-dark-text/70 group-hover:text-brown">{t}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Quick toggles */}
        <div className="mb-6 space-y-2">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={showNewOnly} onChange={() => setShowNewOnly(v => !v)} className="rounded border-border accent-brown w-3.5 h-3.5" />
            <span className="text-xs font-sans text-dark-text/70">New Arrivals Only</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={showSaleOnly} onChange={() => setShowSaleOnly(v => !v)} className="rounded border-border accent-brown w-3.5 h-3.5" />
            <span className="text-xs font-sans text-dark-text/70">On Sale</span>
          </label>
        </div>
      </div>
    </aside>
  )

  return (
    <PageLayout>
      <Helmet>
        <title>{pageTitle} — ClothHouse | Pakistani Women's Clothing</title>
        <meta name="description" content={`Shop ${pageTitle} at ClothHouse. Premium Pakistani women's clothing with nationwide delivery.`} />
        <link rel="canonical" href={`/collection${category ? '/' + category : ''}`} />
      </Helmet>

      {/* Page Header */}
      <div className="bg-gradient-to-r from-ivory via-cream to-blush/40 py-12 text-center border-b border-border">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="section-subtitle mb-2">ClothHouse</p>
          <h1 className="section-title mb-3">{pageTitle}</h1>
          <div className="gold-divider" />
          {searchQuery && (
            <p className="font-sans text-sm text-dark-text/55 mt-4">
              Showing results for:{' '}
              <span className="text-brown font-medium">"{searchQuery}"</span>
            </p>
          )}
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-sans text-dark-text/45 mb-6">
          <Link to="/" className="hover:text-brown">Home</Link>
          <span>/</span>
          <Link to="/collection" className="hover:text-brown">Collection</Link>
          {category && (
            <>
              <span>/</span>
              <span className="text-brown capitalize">{category.replace(/-/g, ' ')}</span>
            </>
          )}
        </nav>

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 mb-5">
            {selectedFabric.map(f => (
              <span key={f} className="inline-flex items-center gap-1.5 bg-blush text-brown text-xs font-sans px-3 py-1 rounded-full">
                {f}
                <button onClick={() => setSelectedFabric(prev => prev.filter(x => x !== f))} aria-label={`Remove ${f} filter`}><FiX size={11} /></button>
              </span>
            ))}
            {selectedType.map(t => (
              <span key={t} className="inline-flex items-center gap-1.5 bg-blush text-brown text-xs font-sans px-3 py-1 rounded-full">
                {t}
                <button onClick={() => setSelectedType(prev => prev.filter(x => x !== t))} aria-label={`Remove ${t} filter`}><FiX size={11} /></button>
              </span>
            ))}
            {showNewOnly && (
              <span className="inline-flex items-center gap-1.5 bg-blush text-brown text-xs font-sans px-3 py-1 rounded-full">
                New Only <button onClick={() => setShowNewOnly(false)} aria-label="Remove new arrivals filter"><FiX size={11} /></button>
              </span>
            )}
            {showSaleOnly && (
              <span className="inline-flex items-center gap-1.5 bg-blush text-brown text-xs font-sans px-3 py-1 rounded-full">
                Sale <button onClick={() => setShowSaleOnly(false)} aria-label="Remove sale filter"><FiX size={11} /></button>
              </span>
            )}
            <button onClick={clearFilters} className="text-xs font-sans text-dark-text/50 hover:text-brown underline">Clear all</button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar — desktop */}
          <div className="hidden lg:block">
            <FilterSidebar />
          </div>

          {/* Products area */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
              <p className="font-sans text-sm text-dark-text/55">
                <span className="font-medium text-dark-text">{filtered.length}</span> products
              </p>
              <div className="flex items-center gap-3">
                {/* Mobile filter toggle */}
                <button
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden flex items-center gap-1.5 border border-border text-dark-text text-sm font-sans px-4 py-2 rounded-full hover:border-brown hover:text-brown transition-colors"
                >
                  <FiFilter size={14} />
                  Filters
                  {hasActiveFilters && (
                    <span className="bg-brown text-cream text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-medium">
                      {selectedFabric.length + selectedType.length + (showNewOnly ? 1 : 0) + (showSaleOnly ? 1 : 0)}
                    </span>
                  )}
                </button>

                <label htmlFor="sort-select" className="sr-only">Sort products</label>
                <select
                  id="sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="luxury-input w-auto py-2 text-xs pr-8 min-w-[160px]"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="best-selling">Best Selling</option>
                </select>
              </div>
            </div>

            {/* Product Grid */}
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="bg-white rounded-2xl border border-border animate-pulse" style={{ height: 400 }} />
                ))}
              </div>
            ) : filtered.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {filtered.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="font-serif text-2xl text-dark-text/35 mb-3">No products found</p>
                <p className="font-sans text-sm text-dark-text/25 mb-6">Try adjusting your filters or search terms</p>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="btn-gold px-6 py-2.5 text-sm">Clear Filters</button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div className="absolute inset-0 bg-dark-text/40" onClick={() => setMobileFilterOpen(false)} />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="absolute left-0 top-0 h-full w-[300px] bg-ivory overflow-y-auto"
            >
              <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-ivory z-10">
                <span className="font-serif text-lg text-dark-text">Filters</span>
                <button onClick={() => setMobileFilterOpen(false)} aria-label="Close filters"><FiX size={20} /></button>
              </div>
              <div className="p-5">
                <FilterSidebar />
              </div>
              <div className="p-5 sticky bottom-0 bg-ivory border-t border-border">
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full btn-gold py-3 text-sm"
                >
                  Show {filtered.length} Products
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageLayout>
  )
}
