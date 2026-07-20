import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { FiShoppingCart, FiCheckCircle, FiTruck, FiRefreshCw, FiShield, FiHeart, FiMinus, FiPlus, FiInfo } from 'react-icons/fi'
import PageLayout from '../components/layout/PageLayout'
import StarRating from '../components/ui/StarRating'
import ProductCard from '../components/ui/ProductCard'
import ProductGallery from '../components/ui/ProductGallery'
import { useCart } from '../context/CartContext'
import { demoProducts } from '../data/demoData'
import toast from 'react-hot-toast'

const CLOTHING_TABS = [
  { key: 'description', label: 'Description' },
  { key: 'fabric', label: 'Fabric & Care' },
  { key: 'size-guide', label: 'Size Guide' },
  { key: 'shipping', label: 'Shipping & Returns' },
]

export default function ProductDetails() {
  const { slug } = useParams()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [products, setProducts] = useState([])
  const [qty, setQty] = useState(1)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [activeTab, setActiveTab] = useState('description')
  const [wishlist, setWishlist] = useState(false)
  const [sizeError, setSizeError] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      const [productResult, productsResult] = await Promise.allSettled([
          axios.get(`/api/products/${slug}`),
          axios.get('/api/products'),
      ])

      const apiProduct = productResult.status === 'fulfilled'
        ? productResult.value.data
        : null
      const demoProduct = demoProducts.find((item) => item.slug === slug)
      const productData = apiProduct || demoProduct || null
      const apiProducts = productsResult.status === 'fulfilled'
        ? productsResult.value.data
        : []

      setProduct(productData)
      setProducts(apiProducts?.length > 0 ? apiProducts : demoProducts)
      setSelectedColor(productData?.colors?.[0] || '')
      setSelectedSize('')
      setQty(1)
      setLoading(false)
    }
    loadData()
  }, [slug])

  const related = useMemo(() => {
    if (!product) return []
    const same = products.filter((p) => p.id !== product.id && p.category === product.category)
    const fallback = products.filter((p) => p.id !== product.id)
    return [...same, ...fallback].slice(0, 4)
  }, [product, products])

  const isStitched =
    product?.clothing_type === 'stitched' ||
    (product?.product_type || '').toLowerCase().includes('stitched') ||
    ['stitched', '2 piece', '3 piece', 'ready to wear'].includes(
      (product?.product_type || '').toLowerCase()
    )

  const sizesRequired = isStitched && product?.sizes?.length > 0

  const handleAddToCart = () => {
    if (sizesRequired && !selectedSize) {
      setSizeError(true)
      toast.error('Please select a size before adding to cart.')
      document.getElementById('size-selector')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setSizeError(false)
    addItem({
      ...product,
      selectedSize: selectedSize || undefined,
      selectedColor: selectedColor || undefined,
    }, qty)
  }

  const discountPercent =
    product?.price && product?.discount_price
      ? Math.round(((product.price - product.discount_price) / product.price) * 100)
      : null

  // Build gallery images
  const galleryImages = useMemo(() => {
    if (!product) return []
    const imgs = []
    if (product.image) imgs.push(product.image)
    if (product.hover_image && product.hover_image !== product.image) imgs.push(product.hover_image)
    if (product.gallery && Array.isArray(product.gallery)) {
      product.gallery.forEach(g => { if (g.url && !imgs.includes(g.url)) imgs.push(g.url) })
    }
    return imgs
  }, [product])

  if (loading) {
    return (
      <PageLayout>
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="bg-cream-dark rounded-2xl animate-pulse" style={{ height: 500 }} />
            <div className="space-y-4">
              {[1, 2, 3, 4].map(i => <div key={i} className="bg-cream-dark rounded-lg animate-pulse h-10" />)}
            </div>
          </div>
        </div>
      </PageLayout>
    )
  }

  if (!product) {
    return (
      <PageLayout>
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <p className="font-serif text-2xl text-dark-text/40 mb-4">Product not found</p>
          <Link to="/collection" className="btn-gold px-8 py-3">Browse Collections</Link>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <Helmet>
        <title>{product.name} — ClothHouse</title>
        <meta name="description" content={product.short_description || product.description?.slice(0, 155)} />
        <link rel="canonical" href={`/product/${product.slug}`} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org/',
          '@type': 'Product',
          name: product.name,
          description: product.short_description,
          image: product.image,
          sku: product.sku,
          offers: {
            '@type': 'Offer',
            price: product.discount_price || product.price,
            priceCurrency: 'PKR',
            availability: product.stock > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        })}</script>
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-sans text-dark-text/45 mb-8">
          <Link to="/" className="hover:text-brown">Home</Link>
          <span>/</span>
          <Link to="/collection" className="hover:text-brown">Collection</Link>
          {product.category && (
            <>
              <span>/</span>
              <Link
                to={`/collection/${(product.category || '').toLowerCase().replace(/\s+/g, '-')}`}
                className="hover:text-brown"
              >
                {product.category}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-brown line-clamp-1">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 mb-20">
          {/* Gallery */}
          <div className="w-full">
            <ProductGallery images={galleryImages} productName={product.name} />
          </div>

          {/* Product Info */}
          <div>
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-3">
              {product.new_arrival && <span className="badge-gold">New Arrival</span>}
              {product.best_seller && <span className="text-xs font-sans font-medium px-3 py-1 rounded-full bg-gold text-brown-dark">Best Seller</span>}
              {product.badge && product.badge !== 'None' && !product.new_arrival && !product.best_seller && (
                <span className="badge-gold">{product.badge}</span>
              )}
            </div>

            {/* Category */}
            {product.category && (
              <p className="section-subtitle mb-2">{product.category}</p>
            )}

            {/* Name */}
            <h1 className="font-serif text-2xl md:text-3xl lg:text-4xl font-medium text-dark-text mb-3 leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            {product.rating && (
              <div className="flex items-center gap-2 mb-4">
                <StarRating rating={product.rating} size={15} />
                <span className="font-sans text-xs text-dark-text/45">({product.rating}) rating</span>
              </div>
            )}

            {/* Short description */}
            {product.short_description && (
              <p className="font-sans text-sm text-dark-text/60 leading-relaxed mb-5">
                {product.short_description}
              </p>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="font-serif text-3xl font-semibold text-brown">
                PKR {(product.discount_price || product.price).toLocaleString()}
              </span>
              {product.discount_price && product.price > product.discount_price && (
                <>
                  <span className="font-sans text-lg text-dark-text/30 line-through">
                    PKR {product.price.toLocaleString()}
                  </span>
                  <span className="badge-gold">Save {discountPercent}%</span>
                </>
              )}
            </div>

            {/* Color selector */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-5">
                <p className="font-sans text-xs font-medium text-dark-text/60 mb-2 uppercase tracking-wider">
                  Color: <span className="text-dark-text">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      aria-pressed={selectedColor === color}
                      className={`px-4 py-1.5 rounded-full text-xs font-sans border-2 transition-all ${
                        selectedColor === color
                          ? 'border-brown bg-blush text-brown font-medium'
                          : 'border-border text-dark-text/60 hover:border-brown/50'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div id="size-selector" className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <p className={`font-sans text-xs font-medium uppercase tracking-wider ${sizeError ? 'text-red-500' : 'text-dark-text/60'}`}>
                    Size{sizesRequired ? ' *' : ''}: {selectedSize && <span className="text-dark-text">{selectedSize}</span>}
                  </p>
                  <button
                    onClick={() => setActiveTab('size-guide')}
                    className="text-xs font-sans text-brown hover:underline flex items-center gap-1"
                  >
                    <FiInfo size={11} />
                    Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => { setSelectedSize(size); setSizeError(false) }}
                      aria-pressed={selectedSize === size}
                      className={`min-w-[48px] px-3 py-2 rounded-lg text-xs font-sans border-2 transition-all ${
                        selectedSize === size
                          ? 'border-brown bg-brown text-cream font-medium'
                          : 'border-border text-dark-text/70 hover:border-brown/50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {sizeError && sizesRequired && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-red-500 font-sans mt-2 flex items-center gap-1"
                    role="alert"
                  >
                    <FiInfo size={11} />
                    Please select a size to continue.
                  </motion.p>
                )}
              </div>
            )}

            {/* Qty + Add to cart */}
            <div className="flex items-center gap-3 mb-5 flex-wrap">
              <div className="flex items-center border-2 border-border rounded-full overflow-hidden" aria-label="Quantity selector">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-11 flex items-center justify-center text-dark-text hover:bg-blush transition-colors"
                >
                  <FiMinus size={14} />
                </button>
                <span className="w-10 text-center font-sans font-semibold text-dark-text text-sm" aria-live="polite">{qty}</span>
                <button
                  onClick={() => setQty(q => q + 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-11 flex items-center justify-center text-dark-text hover:bg-blush transition-colors"
                >
                  <FiPlus size={14} />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 btn-gold flex items-center justify-center gap-2 py-3.5 text-sm"
                aria-label="Add to cart"
              >
                <FiShoppingCart size={15} />
                Add to Cart
              </button>

              <button
                onClick={() => setWishlist(w => !w)}
                aria-label={wishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-pressed={wishlist}
                className={`w-11 h-11 border-2 rounded-full flex items-center justify-center transition-all ${
                  wishlist ? 'border-red-400 text-red-400 bg-red-50' : 'border-border text-dark-text/40 hover:border-brown/50'
                }`}
              >
                <FiHeart size={16} fill={wishlist ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Buy Now */}
            <Link
              to="/checkout"
              onClick={handleAddToCart}
              className="w-full btn-outline-gold flex items-center justify-center gap-2 py-3.5 mb-6 text-sm"
            >
              Buy Now
            </Link>

            {/* Product details chips */}
            <div className="flex flex-wrap gap-2 mb-5 text-xs font-sans">
              {product.fabric && (
                <span className="px-3 py-1.5 bg-blush text-brown-dark rounded-full">Fabric: {product.fabric}</span>
              )}
              {product.product_type && (
                <span className="px-3 py-1.5 bg-blush text-brown-dark rounded-full">{product.product_type}</span>
              )}
              {product.pieces && (
                <span className="px-3 py-1.5 bg-blush text-brown-dark rounded-full">{product.pieces}-Piece</span>
              )}
              {product.sku && (
                <span className="px-3 py-1.5 bg-cream-dark text-dark-text/50 rounded-full">SKU: {product.sku}</span>
              )}
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 py-5 border-t border-border">
              {[
                { icon: FiTruck, label: 'Nationwide Delivery', sub: 'All over Pakistan' },
                { icon: FiRefreshCw, label: '7-Day Exchange', sub: 'Easy exchanges' },
                { icon: FiShield, label: '100% Authentic', sub: 'Premium fabrics' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="text-center">
                  <Icon size={18} className="text-brown mx-auto mb-1.5" aria-hidden="true" />
                  <p className="font-sans text-[10px] font-medium text-dark-text leading-tight">{label}</p>
                  <p className="font-sans text-[10px] text-dark-text/35 mt-0.5">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-20">
          <div className="flex gap-0.5 border-b border-border mb-8 overflow-x-auto" role="tablist" aria-label="Product details">
            {CLOTHING_TABS.map((tab) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-3 text-sm font-sans whitespace-nowrap transition-all ${
                  activeTab === tab.key
                    ? 'border-b-2 border-brown text-brown font-medium'
                    : 'text-dark-text/50 hover:text-dark-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="max-w-3xl"
              role="tabpanel"
            >
              {activeTab === 'description' && (
                <div className="space-y-4">
                  <p className="font-sans text-sm text-dark-text/65 leading-loose">{product.description}</p>
                  {product.benefits && product.benefits.length > 0 && (
                    <ul className="space-y-2 mt-4">
                      {product.benefits.map((b, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <FiCheckCircle size={14} className="text-brown flex-shrink-0 mt-0.5" aria-hidden="true" />
                          <span className="font-sans text-sm text-dark-text/65">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {product.package_contents && (
                    <div className="bg-blush/40 rounded-2xl p-5 mt-4">
                      <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brown mb-2">What's Included</p>
                      <p className="font-sans text-sm text-dark-text/65">{product.package_contents}</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'fabric' && (
                <div className="space-y-4">
                  {product.fabric && (
                    <div>
                      <p className="font-sans text-xs font-semibold uppercase tracking-wider text-brown mb-1.5">Fabric</p>
                      <p className="font-sans text-sm text-dark-text/65">{product.fabric}</p>
                    </div>
                  )}
                  {product.shirt_details && (
                    <div>
                      <p className="font-sans text-xs font-semibold uppercase tracking-wider text-brown mb-1.5">Shirt</p>
                      <p className="font-sans text-sm text-dark-text/65">{product.shirt_details}</p>
                    </div>
                  )}
                  {product.trouser_details && (
                    <div>
                      <p className="font-sans text-xs font-semibold uppercase tracking-wider text-brown mb-1.5">Trouser</p>
                      <p className="font-sans text-sm text-dark-text/65">{product.trouser_details}</p>
                    </div>
                  )}
                  {product.dupatta_details && (
                    <div>
                      <p className="font-sans text-xs font-semibold uppercase tracking-wider text-brown mb-1.5">Dupatta</p>
                      <p className="font-sans text-sm text-dark-text/65">{product.dupatta_details}</p>
                    </div>
                  )}
                  {product.embroidery_details && (
                    <div>
                      <p className="font-sans text-xs font-semibold uppercase tracking-wider text-brown mb-1.5">Embroidery</p>
                      <p className="font-sans text-sm text-dark-text/65">{product.embroidery_details}</p>
                    </div>
                  )}
                  {product.care_instructions && (
                    <div className="bg-blush/40 rounded-2xl p-5">
                      <p className="font-sans text-xs font-semibold uppercase tracking-wider text-brown mb-2">Care Instructions</p>
                      <p className="font-sans text-sm text-dark-text/65">{product.care_instructions}</p>
                    </div>
                  )}
                  {product.product_disclaimer && (
                    <p className="font-sans text-xs text-dark-text/40 italic">{product.product_disclaimer}</p>
                  )}
                </div>
              )}

              {activeTab === 'size-guide' && (
                <div className="space-y-4">
                  <p className="font-sans text-sm text-dark-text/65 leading-relaxed">
                    All measurements are in inches. If you are between sizes, we recommend sizing up for a comfortable fit.
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-sans border-collapse">
                      <thead>
                        <tr className="bg-blush">
                          <th className="text-left px-4 py-2.5 text-dark-text/70 font-semibold border border-border">Size</th>
                          <th className="text-left px-4 py-2.5 text-dark-text/70 font-semibold border border-border">Chest</th>
                          <th className="text-left px-4 py-2.5 text-dark-text/70 font-semibold border border-border">Waist</th>
                          <th className="text-left px-4 py-2.5 text-dark-text/70 font-semibold border border-border">Shirt Length</th>
                          <th className="text-left px-4 py-2.5 text-dark-text/70 font-semibold border border-border">Trouser</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['XS', '32"', '26"', '38"', '38"'],
                          ['Small', '34"', '28"', '40"', '39"'],
                          ['Medium', '36"', '30"', '42"', '40"'],
                          ['Large', '38"', '32"', '43"', '41"'],
                          ['XL', '40"', '34"', '44"', '42"'],
                          ['XXL', '42"', '36"', '45"', '43"'],
                        ].map(([size, ...vals]) => (
                          <tr key={size} className={`border border-border ${selectedSize === size ? 'bg-blush/60' : 'hover:bg-cream-dark/50'}`}>
                            <td className="px-4 py-2.5 font-medium text-brown">{size}</td>
                            {vals.map((v, i) => <td key={i} className="px-4 py-2.5 text-dark-text/60">{v}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {product.model_height && (
                    <p className="font-sans text-xs text-dark-text/45">
                      Model is {product.model_height} tall and wearing size {product.model_wearing_size || 'Small'}.
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-4">
                  <div className="grid gap-4">
                    {[
                      { carrier: 'PostEx', price: 'Rs. 220', time: '5–7 Business Days', badge: 'Economy' },
                      { carrier: 'M&P Courier', price: 'Rs. 280', time: '4–5 Business Days', badge: 'Standard' },
                      { carrier: 'TCS Express', price: 'Rs. 350', time: '3–4 Business Days', badge: 'Express' },
                    ].map(s => (
                      <div key={s.carrier} className="flex items-center justify-between p-4 bg-white border border-border rounded-xl">
                        <div>
                          <p className="font-sans text-sm font-medium text-dark-text">{s.carrier}</p>
                          <p className="font-sans text-xs text-dark-text/45 mt-0.5">{s.time}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-sans text-sm font-semibold text-brown">{s.price}</span>
                          <p className="font-sans text-[10px] text-dark-text/40">{s.badge}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-blush/40 rounded-2xl p-5">
                    <p className="font-sans text-xs font-semibold uppercase tracking-wider text-brown mb-2">Return & Exchange Policy</p>
                    <p className="font-sans text-sm text-dark-text/65 leading-relaxed">
                      We accept exchanges within 7 days of delivery for unstitched items in original condition. 
                      Stitched suits may be exchanged for sizing issues within 48 hours of delivery. 
                      Please contact us on WhatsApp to initiate an exchange.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mb-16">
            <h2 className="font-serif text-2xl text-dark-text mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  )
}
