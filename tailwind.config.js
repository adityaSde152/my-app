/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // ---- Brand palette --------------------------------------------
      // Light theme built from #F97315 (orange), black, white, and
      // neutral grays only — no unrelated accent colors.
      colors: {
        brand: {
          50: '#FFF4ED',
          100: '#FFE6D5',
          200: '#FECAA1',
          300: '#FDA968',
          400: '#FB8332',
          500: '#F97315', // primary brand color
          600: '#EA5A0C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
          950: '#431407',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        sans: ['"Inter"', '"Manrope"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'brand-glow': '0 0 0 1px rgba(249,115,21,0.35), 0 8px 24px rgba(249,115,21,0.18)',
        soft: '0 1px 2px rgba(15,15,15,0.04), 0 8px 24px rgba(15,15,15,0.06)',
      },
      keyframes: {
        'pulse-live': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.4 },
        },
        'rise-in': {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'pulse-live': 'pulse-live 1.6s ease-in-out infinite',
        'rise-in': 'rise-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
};
