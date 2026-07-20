import React, { useCallback, useEffect, useRef, useState } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

/**
 * ClothHouse Hero Slider
 * - 4 images from /public folder
 * - Right-to-left sliding transition (new slide enters from right, current exits left)
 * - 5-second autoplay, pauses on hover
 * - Touch/swipe support for mobile
 * - Keyboard navigation + ARIA accessibility
 * - Respects prefers-reduced-motion
 */

const HERO_SLIDES = [
  {
    image: '/Image 1.png',
    alt: 'ClothHouse new Pakistani women\'s clothing collection — elegant formal and casual wear',
    objectPosition: 'center 20%',
    order: 1,
  },
  {
    image: '/Image 2.png',
    alt: 'Premium Pakistani lawn suits and festive wear at ClothHouse',
    objectPosition: 'center top',
    order: 2,
  },
  {
    image: '/image 3.png',
    alt: 'ClothHouse stitched and unstitched collections for every occasion',
    objectPosition: 'center center',
    order: 3,
  },
  {
    image: '/image 4.png',
    alt: 'ClothHouse festive and formal Pakistani women\'s wear — new season collection',
    objectPosition: 'center 30%',
    order: 4,
  },
]

const AUTOPLAY_INTERVAL = 5000
const TRANSITION_DURATION = 800

export default function HeroSlider() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [nextIndex, setNextIndex] = useState(null)
  const [transitioning, setTransitioning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const autoplayRef = useRef(null)
  const touchStartX = useRef(null)
  const containerRef = useRef(null)
  const reducedMotion = useRef(
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const goTo = useCallback(
    (targetIndex) => {
      if (transitioning || targetIndex === currentIndex) return
      setNextIndex(targetIndex)
      setTransitioning(true)

      const dur = reducedMotion.current ? 0 : TRANSITION_DURATION
      setTimeout(() => {
        setCurrentIndex(targetIndex)
        setNextIndex(null)
        setTransitioning(false)
      }, dur)
    },
    [currentIndex, transitioning]
  )

  const next = useCallback(() => {
    goTo((currentIndex + 1) % HERO_SLIDES.length)
  }, [currentIndex, goTo])

  const prev = useCallback(() => {
    goTo((currentIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
  }, [currentIndex, goTo])

  // Autoplay
  useEffect(() => {
    if (isPaused) return
    autoplayRef.current = setInterval(next, AUTOPLAY_INTERVAL)
    return () => clearInterval(autoplayRef.current)
  }, [isPaused, next])

  const resetAutoplay = () => {
    clearInterval(autoplayRef.current)
    if (!isPaused) {
      autoplayRef.current = setInterval(next, AUTOPLAY_INTERVAL)
    }
  }

  const handleNext = () => { next(); resetAutoplay() }
  const handlePrev = () => { prev(); resetAutoplay() }
  const handleDotClick = (i) => { goTo(i); resetAutoplay() }

  // Touch swipe
  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const diff = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 40) {
      diff > 0 ? handleNext() : handlePrev()
    }
    touchStartX.current = null
  }

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') handlePrev()
    if (e.key === 'ArrowRight') handleNext()
  }

  const transitionStyle = reducedMotion.current
    ? {}
    : { transition: `transform ${TRANSITION_DURATION}ms cubic-bezier(0.25,0.46,0.45,0.94), opacity ${TRANSITION_DURATION}ms ease` }

  return (
    <section
      ref={containerRef}
      className="relative w-full overflow-hidden bg-cream-dark select-none"
      style={{ height: 'clamp(420px, 80vh, 780px)' }}
      aria-label="ClothHouse featured collection slider"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Slides */}
      {HERO_SLIDES.map((slide, i) => {
        const isCurrent = i === currentIndex
        const isNext = i === nextIndex

        // Only render current and transitioning-in slide
        if (!isCurrent && !isNext) return null

        let translateX = '0%'
        let opacity = 1
        if (isCurrent && transitioning) {
          translateX = '-100%'
        }
        if (isNext) {
          translateX = transitioning ? '0%' : '100%'
        }

        return (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`Slide ${i + 1} of ${HERO_SLIDES.length}`}
            aria-hidden={!isCurrent && !isNext}
            className="absolute inset-0"
            style={{
              transform: `translateX(${translateX})`,
              opacity,
              zIndex: isNext ? 2 : 1,
              ...transitionStyle,
            }}
          >
            {/* Preload next image */}
            {isNext && (
              <link rel="preload" as="image" href={slide.image} />
            )}
            <img
              src={slide.image}
              alt={slide.alt}
              className="w-full h-full object-cover"
              style={{ objectPosition: slide.objectPosition }}
              loading={i === 0 ? 'eager' : 'lazy'}
              width={1920}
              height={1080}
              decoding={i === 0 ? 'sync' : 'async'}
            />
            {/* Subtle gradient overlay at bottom for any future text */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(to bottom, transparent 60%, rgba(44,31,20,0.15) 100%)',
              }}
            />
          </div>
        )
      })}

      {/* Previous arrow */}
      <button
        onClick={handlePrev}
        aria-label="Previous slide"
        className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-10 w-11 h-11 lg:w-13 lg:h-13 bg-white/80 hover:bg-white text-dark-text rounded-full flex items-center justify-center shadow-card backdrop-blur-sm transition-all duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brown"
      >
        <FiChevronLeft size={22} strokeWidth={2} />
      </button>

      {/* Next arrow */}
      <button
        onClick={handleNext}
        aria-label="Next slide"
        className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-10 w-11 h-11 lg:w-13 lg:h-13 bg-white/80 hover:bg-white text-dark-text rounded-full flex items-center justify-center shadow-card backdrop-blur-sm transition-all duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brown"
      >
        <FiChevronRight size={22} strokeWidth={2} />
      </button>

      {/* Pagination dots */}
      <div
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2.5"
        role="tablist"
        aria-label="Slide indicators"
      >
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === currentIndex}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => handleDotClick(i)}
            className={`transition-all duration-300 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
              i === currentIndex
                ? 'w-8 h-2.5 bg-white shadow-sm'
                : 'w-2.5 h-2.5 bg-white/50 hover:bg-white/75'
            }`}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute bottom-5 right-6 z-10">
        <span className="font-sans text-xs text-white/70 tracking-widest">
          {String(currentIndex + 1).padStart(2, '0')} / {String(HERO_SLIDES.length).padStart(2, '0')}
        </span>
      </div>
    </section>
  )
}
