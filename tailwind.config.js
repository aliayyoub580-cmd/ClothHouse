/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary backgrounds
        cream: '#FAF6F1',
        'cream-dark': '#F0E8DC',
        ivory: '#FFFDF9',
        // Accent – warm gold/brown
        gold: '#B8864E',
        'gold-light': '#D4A96A',
        'gold-dark': '#8B6232',
        // Brand primary – deep brown
        brown: '#4A3728',
        'brown-light': '#6B4C35',
        'brown-dark': '#2E2118',
        // Soft accents
        blush: '#F2E4D8',
        rose: '#E8D0C0',
        'warm-gray': '#8C7B6E',
        // Legacy aliases (keep for admin panel compatibility)
        plum: '#6B4C35',
        'plum-light': '#9B7355',
        'plum-dark': '#4A3728',
        lavender: '#F2E4D8',
        'soft-pink': '#F0DDD0',
        // Text
        'dark-text': '#2C1F14',
        // Border
        border: '#E0CFC0',
        'glass-bg': 'rgba(255,253,249,0.80)',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Jost', 'Inter', 'system-ui', 'sans-serif'],
        script: ['Dancing Script', 'cursive'],
      },
      boxShadow: {
        luxury: '0 18px 45px rgba(107,76,53,0.12)',
        card: '0 4px 20px rgba(74,55,40,0.08)',
        glow: '0 0 24px rgba(184,134,78,0.28)',
        'inner-warm': 'inset 0 1px 0 rgba(255,255,255,0.6)',
      },
      animation: {
        'slide-right': 'slideInRight 0.8s cubic-bezier(0.25,0.46,0.45,0.94) forwards',
        'slide-left': 'slideOutLeft 0.8s cubic-bezier(0.25,0.46,0.45,0.94) forwards',
        'fade-up': 'fadeUp 0.6s ease-out forwards',
        'slide-in': 'slideIn 0.3s ease-out forwards',
        float: 'float 3s ease-in-out infinite',
        'marquee': 'marquee 25s linear infinite',
      },
      keyframes: {
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideOutLeft: {
          '0%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(-100%)', opacity: '0' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}
