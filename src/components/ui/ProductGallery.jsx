import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiZoomIn, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

export default function ProductGallery({ images = [], productName = 'Product' }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isImageLoading, setIsImageLoading] = useState(true)
  const [isDesktop, setIsDesktop] = useState(true)
  const [isZoomActive, setIsZoomActive] = useState(false) // For side zoom (desktop)
  const [isMobileZoomed, setIsMobileZoomed] = useState(false) // For inner zoom (mobile/tablet)

  // Refs for high performance DOM updates (60fps) without triggering state changes
  const containerRef = useRef(null)
  const lensRef = useRef(null)
  const zoomWindowRef = useRef(null)
  const zoomImageRef = useRef(null)
  const innerZoomImageRef = useRef(null)

  // Touch tracking for swipe and double tap
  const touchStartRef = useRef({ x: 0, y: 0, time: 0 })
  const lastTapRef = useRef(0)

  // Detect screen size for layout decisions
  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Switch image handler
  const handleSelectImage = useCallback((index) => {
    if (index >= 0 && index < images.length) {
      setCurrentIndex(index)
      setIsImageLoading(true)
      setIsMobileZoomed(false)
    }
  }, [images.length])

  // Key navigation
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      const prev = (currentIndex - 1 + images.length) % images.length
      handleSelectImage(prev)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      const next = (currentIndex + 1) % images.length
      handleSelectImage(next)
    } else if (e.key === 'Escape') {
      setIsMobileZoomed(false)
    }
  }, [currentIndex, images.length, handleSelectImage])

  // Mouse Move Magnifier Handler (60fps GPU accelerated updates)
  const handleMouseMove = (e) => {
    if (!containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const scale = 2.5

    if (isDesktop) {
      // 1. Desktop Side Zoom: Update lens and zoom image positions
      const lens = lensRef.current
      const zoomImg = zoomImageRef.current

      if (!lens || !zoomImg) return

      const lensW = 160
      const lensH = 160

      // Calculate lens position constrained within the main image container
      let lx = x - lensW / 2
      let ly = y - lensH / 2

      if (lx < 0) lx = 0
      if (ly < 0) ly = 0
      if (lx > rect.width - lensW) lx = rect.width - lensW
      if (ly > rect.height - lensH) ly = rect.height - lensH

      // Translate the lens using translate3d for GPU acceleration
      lens.style.transform = `translate3d(${lx}px, ${ly}px, 0)`

      // Calculate ratios for the zoom container offset
      const rx = lx / (rect.width - lensW)
      const ry = ly / (rect.height - lensH)

      // Calculate translation offset for scaled zoomed image
      const tx = -rx * (rect.width * scale - rect.width)
      const ty = -ry * (rect.height * scale - rect.height)

      zoomImg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`
    } else if (isMobileZoomed) {
      // 2. Mobile/Tablet Inner Zoom: Update inner zoom image translation based on mouse/touch drag
      const innerZoomImg = innerZoomImageRef.current
      if (!innerZoomImg) return

      const rx = x / rect.width
      const ry = y / rect.height

      const tx = -rx * (rect.width * scale - rect.width)
      const ty = -ry * (rect.height * scale - rect.height)

      innerZoomImg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`
    }
  }

  // Hover states for desktop side zoom
  const handleMouseEnter = () => {
    if (isDesktop && images.length > 0) {
      setIsZoomActive(true)
      if (lensRef.current) lensRef.current.style.opacity = '1'
      if (zoomWindowRef.current) {
        zoomWindowRef.current.style.opacity = '1'
        zoomWindowRef.current.style.transform = 'scale(1)'
      }
    }
  }

  const handleMouseLeave = () => {
    if (isDesktop) {
      setIsZoomActive(false)
      if (lensRef.current) lensRef.current.style.opacity = '0'
      if (zoomWindowRef.current) {
        zoomWindowRef.current.style.opacity = '0'
        zoomWindowRef.current.style.transform = 'scale(0.95)'
      }
    }
  }

  // Touch Events for Mobile (Swipe + Drag zoom + Double tap)
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0]
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now()
      }
    }
  }

  const handleTouchMove = (e) => {
    if (e.touches.length === 1) {
      if (isMobileZoomed && containerRef.current && innerZoomImageRef.current) {
        // Prevent default scrolling when zooming/dragging to avoid janky jumps
        e.preventDefault()

        const touch = e.touches[0]
        const rect = containerRef.current.getBoundingClientRect()
        const x = touch.clientX - rect.left
        const y = touch.clientY - rect.top

        const scale = 2.5
        const rx = Math.max(0, Math.min(1, x / rect.width))
        const ry = Math.max(0, Math.min(1, y / rect.height))

        const tx = -rx * (rect.width * scale - rect.width)
        const ty = -ry * (rect.height * scale - rect.height)

        innerZoomImageRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`
      }
    }
  }

  const handleTouchEnd = (e) => {
    if (e.changedTouches.length === 1) {
      const touch = e.changedTouches[0]
      const diffX = touch.clientX - touchStartRef.current.x
      const diffY = touch.clientY - touchStartRef.current.y
      const diffTime = Date.now() - touchStartRef.current.time

      // Double tap check
      const now = Date.now()
      const DOUBLE_TAP_DELAY = 300
      if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
        // Toggle mobile inner zoom
        e.preventDefault()
        setIsMobileZoomed(prev => !prev)
        return
      }
      lastTapRef.current = now

      // Swipe logic (only if not zoomed)
      if (!isMobileZoomed) {
        const threshold = 50
        const isHorizontalSwipe = Math.abs(diffX) > threshold && Math.abs(diffY) < 80
        if (isHorizontalSwipe && diffTime < 300) {
          if (diffX < 0) {
            // Swipe Left -> Next
            const next = (currentIndex + 1) % images.length
            handleSelectImage(next)
          } else {
            // Swipe Right -> Prev
            const prev = (currentIndex - 1 + images.length) % images.length
            handleSelectImage(prev)
          }
        }
      }
    }
  }

  const altText = `${productName} - Image ${currentIndex + 1} of ${images.length}`

  return (
    <div className="flex flex-col gap-5 w-full relative">
      {/* Preload hidden images to ensure lightning-fast switches */}
      <div className="hidden" aria-hidden="true">
        {images.map((img, i) => (
          <img key={i} src={img} alt="" loading="eager" />
        ))}
      </div>

      {/* Main Image Frame Container */}
      <div className="relative w-full aspect-square lg:aspect-[4/4] xl:aspect-[1/1] z-20">
        <div
          ref={containerRef}
          className="relative w-full h-full bg-white rounded-2xl border border-border overflow-hidden shadow-luxury cursor-zoom-in group focus-visible:ring-2 focus-visible:ring-brown/30 focus-visible:outline-none"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          aria-label="Product Image Viewport. Use left/right arrow keys to navigate images."
        >
          {/* Loading Skeleton */}
          <AnimatePresence>
            {isImageLoading && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 bg-cream/80 backdrop-blur-sm z-30 flex items-center justify-center rounded-2xl"
              >
                <div className="relative w-full h-full flex flex-col items-center justify-center p-8">
                  {/* Luxury soft-shimmer pulse skeleton */}
                  <div className="absolute inset-4 rounded-xl bg-gradient-to-r from-cream-dark/10 via-cream-dark/30 to-cream-dark/10 bg-[length:200%_100%] animate-pulse" />
                  <div className="w-10 h-10 border-2 border-brown/40 border-t-gold rounded-full animate-spin z-10" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Primary Main Image with Smooth Fade */}
          <motion.img
            key={currentIndex}
            src={images[currentIndex] || 'https://placehold.co/600x600/F0E8DC/4A3728?text=ClothHouse'}
            alt={altText}
            onLoad={() => setIsImageLoading(false)}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://placehold.co/600x600/F0E8DC/4A3728?text=ClothHouse';
            }}
            className={`w-full h-full object-contain p-8 select-none transition-opacity duration-300 ${
              isImageLoading ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Desktop Hover Zoom Lens */}
          {isDesktop && (
            <div
              ref={lensRef}
              className="absolute w-40 h-40 border-2 border-brown bg-brown/5 backdrop-blur-[0.5px] rounded-2xl shadow-card pointer-events-none opacity-0 transition-opacity duration-200"
              style={{
                boxShadow: '0 0 15px rgba(201,162,77,0.25), inset 0 0 15px rgba(201,162,77,0.1)'
              }}
            />
          )}

          {/* Mobile/Tablet Inner Zoom (Fades in when active) */}
          <div
            className="absolute inset-0 z-40 bg-white overflow-hidden pointer-events-none transition-opacity duration-300 rounded-2xl"
            style={{ opacity: !isDesktop && isMobileZoomed ? 1 : 0 }}
          >
            <img
              ref={innerZoomImageRef}
              src={images[currentIndex] || 'https://placehold.co/600x600/F0E8DC/4A3728?text=ClothHouse'}
              alt={`${altText} zoom view`}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://placehold.co/600x600/F0E8DC/4A3728?text=ClothHouse';
              }}
              className="w-full h-full object-contain p-8"
              style={{
                transformOrigin: 'top left',
                transition: 'none'
              }}
            />
          </div>

          {/* Zoom Instructions Overlay on hover / tap */}
          <div className="absolute bottom-4 right-4 bg-dark-text/75 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <FiZoomIn size={13} className="text-cream" />
            <span className="font-sans text-[10px] uppercase tracking-wider text-cream font-medium">
              {isDesktop ? 'Hover to Zoom' : 'Double Tap to Zoom'}
            </span>
          </div>

          {/* Mobile Left/Right Swiping Indicators */}
          {images.length > 1 && !isMobileZoomed && (
            <div className="lg:hidden">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  const prev = (currentIndex - 1 + images.length) % images.length
                  handleSelectImage(prev)
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-blush/40 backdrop-blur-sm flex items-center justify-center text-dark-text z-20 hover:bg-blush/40"
                aria-label="Previous image"
              >
                <FiChevronLeft size={16} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  const next = (currentIndex + 1) % images.length
                  handleSelectImage(next)
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-blush/40 backdrop-blur-sm flex items-center justify-center text-dark-text z-20 hover:bg-blush/40"
                aria-label="Next image"
              >
                <FiChevronRight size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Desktop Side Zoom Window (Side-by-side, no layout shifts) */}
        {isDesktop && (
          <div
            ref={zoomWindowRef}
            className="absolute left-[calc(100%+1.5rem)] top-0 w-full h-full border border-border bg-white rounded-2xl shadow-luxury overflow-hidden z-50 pointer-events-none opacity-0 scale-95 transition-all duration-300"
          >
            <img
              ref={zoomImageRef}
              src={images[currentIndex] || 'https://placehold.co/600x600/F0E8DC/4A3728?text=ClothHouse'}
              alt={`${altText} magnified`}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://placehold.co/600x600/F0E8DC/4A3728?text=ClothHouse';
              }}
              className="w-full h-full object-contain p-8 max-w-none"
              style={{
                transformOrigin: 'top left',
                transition: 'none'
              }}
            />
          </div>
        )}
      </div>

      {/* Thumbnails Gallery Strip */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto py-1 scrollbar-thin">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => handleSelectImage(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleSelectImage(i)
                }
              }}
              className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 bg-cream/20 ${
                currentIndex === i
                  ? 'border-brown scale-105 shadow-card'
                  : 'border-border opacity-70 hover:opacity-100 hover:border-brown/50'
              }`}
              role="button"
              tabIndex={0}
              aria-current={currentIndex === i ? 'true' : 'false'}
              aria-label={`Switch to image ${i + 1}`}
            >
              <img
                src={img}
                alt={`${productName} thumbnail ${i + 1}`}
                loading="lazy"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://placehold.co/100x100/F0E8DC/4A3728?text=ClothHouse';
                }}
                className="w-full h-full object-contain p-2 bg-blush/10"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}



