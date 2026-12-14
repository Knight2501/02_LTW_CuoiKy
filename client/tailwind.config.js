/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff6eb',
          100: '#ffe7cc',
          200: '#ffcb96',
          300: '#ffa959',
          400: '#ff892b',
          500: '#f57216',
          600: '#de5b0a',
          700: '#b8450a',
          800: '#92370f',
          900: '#762f10',
        },
      },
      fontFamily: {
        sans: ['"Roboto Variable"', 'Roboto', 'Arial', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(120, 62, 18, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.75)',
        'glass-lg': '0 18px 48px rgba(120, 62, 18, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.85)',
        'glow-brand': '0 10px 28px -6px rgba(245, 114, 22, 0.45)',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.22, 1, 0.36, 1)',
        ios: 'var(--ease-ios)',
        spring: 'var(--ease-spring)',
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        DEFAULT: '280ms',
      },
      transitionProperty: {
        DEFAULT:
          'color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter, scale, translate',
        transform: 'transform, scale, translate, rotate',
        all: 'all',
      },
    },
  },
  plugins: [],
};
