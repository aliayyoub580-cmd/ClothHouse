import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiShoppingCart, FiStar, FiEye, FiHeart } from 'react-icons/fi'
import { useCart } from '../../context/CartContext'

export default function ProductCard({ product, index = 0 }) {
  const [hovered, setHovered] = useState(false)
  const [wishlist, setWishlist] = useState(false)
  const { addItem } = useCart()

  const discountPercent =
    product.price && product.discount_price
      ? Math.round(((product.price - product.discount_price) / product.price) * 100)
      : null

  const hasHoverImage = Boolean(product.hover_image && product.hover_image !== product.image)

  // Determine badge
  const badgeText = product.new_arrival
    ? 'New'
    : product.best_seller || product.badge === 'Best Seller'
    ? 'Best Seller'
    : product.badge && product.badge !== 'None'
    ? product.badge
    : null

  const fabricLabel = product.fabric || product.product_type || null
  const piecesLabel = product.pieces ? `${product.pieces} Piece` : null

  const handleAddToCart = (e) => {
    e.preventDefault()
    // For stitched items that require a size, navigate to product page
    if (product.clothing_type === 'stitched' || product.product_type === 'Stitched') {
      window.location.href = `/product/${product.slug}`
      return
    }
    addItem(product)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.4) }}
      className="product-card group bg-white"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden bg-cream-dark" style={{ aspectRatio: '3/4' }}>
        <Link to={`/product/${product.slug}`} aria-label={`View ${product.name}`} tabIndex={0}>
          {/* Primary image */}
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            width={400}
            height={533}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
              hasHoverImage && hovered ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
            }`}
            onError={(e) => {
              e.target.onerror = null
              e.target.src = 'https://placehold.co/400x533/F0E8DC/4A3728?text=ClothHouse'
            }}
          />
          {/* Hover image */}
          {hasHoverImage && (
            <img
              src={product.hover_image}
              alt={`${product.name} — alternate view`}
              loading="lazy"
              width={400}
              height={533}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                hovered ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
              onError={(e) => {
                e.target.onerror = null
                e.target.src = 'https://placehold.co/400x533/F0E8DC/4A3728?text=ClothHouse'
              }}
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {badgeText && (
            <span className={`text-[10px] font-sans font-semibold px-2.5 py-1 rounded-full ${
              badgeText === 'Best Seller' || badgeText === 'Sale'
                ? 'bg-brown text-cream'
                : 'bg-gold text-brown-dark'
            }`}>
              {badgeText}
            </span>
          )}
          {discountPercent && (
            <span className="text-[10px] font-sans font-semibold px-2.5 py-1 rounded-full bg-red-600 text-white">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Wishlist button — always visible on mobile, hover on desktop */}
        <button
          onClick={(e) => { e.preventDefault(); setWishlist(w => !w) }}
          aria-label={wishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wishlist}
          className={`absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm transition-all duration-200 hover:scale-110 sm:opacity-0 sm:translate-x-2 ${
            hovered ? 'sm:opacity-100 sm:translate-x-0' : ''
          } ${wishlist ? 'text-red-500' : 'text-dark-text/40'}`}
        >
          <FiHeart size={14} fill={wishlist ? 'currentColor' : 'none'} />
        </button>

        {/* Quick view — desktop only */}
        <div
          className={`absolute bottom-0 left-0 right-0 p-3 transition-all duration-300 ${
            hovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          } hidden sm:block`}
        >
          <Link
            to={`/product/${product.slug}`}
            className="w-full flex items-center justify-center gap-1.5 bg-white/92 backdrop-blur-sm text-dark-text text-xs font-sans font-medium py-2.5 rounded-xl hover:bg-brown hover:text-cream transition-all duration-200"
          >
            <FiEye size={13} />
            Quick View
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="p-3.5">
        {/* Category & fabric chips */}
        <div className="flex flex-wrap gap-1 mb-2">
          {product.category && (
            <span className="text-[10px] font-sans text-gold-dark bg-blush/60 px-2 py-0.5 rounded-full">
              {product.category}
            </span>
          )}
          {fabricLabel && (
            <span className="text-[10px] font-sans text-dark-text/50 bg-cream-dark px-2 py-0.5 rounded-full">
              {fabricLabel}
            </span>
          )}
          {piecesLabel && (
            <span className="text-[10px] font-sans text-dark-text/50 bg-cream-dark px-2 py-0.5 rounded-full">
              {piecesLabel}
            </span>
          )}
        </div>

        {/* Product name */}
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-serif text-sm font-medium text-dark-text mb-2 leading-snug hover:text-brown transition-colors line-clamp-2 min-h-[40px]">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1 mb-2" aria-label={`Rating: ${product.rating} out of 5`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <FiStar
                key={star}
                size={11}
                className={star <= Math.round(product.rating) ? 'text-gold fill-gold' : 'text-border'}
                fill={star <= Math.round(product.rating) ? '#B8864E' : 'none'}
                aria-hidden="true"
              />
            ))}
            <span className="text-[10px] text-dark-text/40 font-sans ml-0.5">({product.rating})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mb-3.5">
          <span className="font-sans font-bold text-brown text-base">
            PKR {(product.discount_price || product.price).toLocaleString()}
          </span>
          {product.discount_price && product.price > product.discount_price && (
            <span className="font-sans text-xs text-dark-text/35 line-through">
              PKR {product.price.toLocaleString()}
            </span>
          )}
        </div>

        {/* Size chips */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {product.sizes.slice(0, 4).map((size) => (
              <span key={size} className="text-[10px] font-sans border border-border text-dark-text/50 px-2 py-0.5 rounded-md">
                {size}
              </span>
            ))}
            {product.sizes.length > 4 && (
              <span className="text-[10px] font-sans text-dark-text/35">+{product.sizes.length - 4}</span>
            )}
          </div>
        )}

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          className="w-full flex items-center justify-center gap-1.5 bg-brown text-cream py-2.5 rounded-full text-xs font-sans font-medium hover:bg-brown-dark transition-all duration-200 active:scale-95"
          aria-label={`Add ${product.name} to cart`}
        >
          <FiShoppingCart size={13} aria-hidden="true" />
          {product.product_type === 'Stitched' || product.clothing_type === 'stitched'
            ? 'Select Size'
            : 'Add to Cart'}
        </button>
      </div>
    </motion.article>
  )
}
