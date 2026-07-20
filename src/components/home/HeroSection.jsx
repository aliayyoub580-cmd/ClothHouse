/**
 * HeroSection — Legacy component (not used on main homepage, which uses HeroSlider).
 * Kept as a reusable editorial hero block for landing/collection pages.
 * All Glow Weave / skincare content removed.
 */
import React from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight } from 'react-icons/fi'

export default function HeroSection({
  eyebrow = 'New Collection',
  title = 'Elegance',
  titleAccent = 'Redefined',
  description = 'Discover ClothHouse — where premium Pakistani women\'s clothing meets modern elegance.',
  btn1Text = 'Shop Collection',
  btn1Link = '/collection',
  btn2Text = 'New Arrivals',
  btn2Link = '/collection/new-arrivals',
  image = '/Hero img.png',
  imageAlt = 'ClothHouse premium Pakistani women\'s clothing',
}) {
  return (
    <section className="bg-cream border-t border-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <div className="lg:pr-8">
            <p className="font-sans text-[11px] sm:text-xs uppercase tracking-[0.26em] font-medium text-gold-dark mb-7">
              {eyebrow}
            </p>

            <h1 className="font-serif text-[52px] sm:text-6xl lg:text-[72px] xl:text-[82px] leading-[0.88] tracking-[-0.035em] text-dark-text mb-9">
              {title}<br />
              <span className="italic font-normal text-brown">{titleAccent}</span>
            </h1>

            <p className="max-w-[510px] font-sans text-[16px] sm:text-lg leading-[1.9] font-light text-dark-text/55 mb-10">
              {description}
            </p>

            <div className="flex flex-wrap items-center gap-5 sm:gap-7">
              <Link
                to={btn1Link}
                className="inline-flex min-h-14 min-w-[220px] items-center justify-center rounded-full bg-brown px-8 font-sans text-xs font-semibold uppercase tracking-[0.1em] text-cream shadow-luxury hover:bg-brown-dark transition-colors duration-300"
              >
                {btn1Text}
              </Link>
              <Link
                to={btn2Link}
                className="inline-flex min-h-14 items-center gap-4 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-brown group"
              >
                {btn2Text}
                <FiArrowRight size={20} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[18px] sm:rounded-[22px] bg-cream-dark">
            <img
              src={image}
              alt={imageAlt}
              className="w-full h-full object-cover"
              style={{ aspectRatio: '4/3' }}
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
