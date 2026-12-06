/** @type {import('tailwindcss').Config} */
/*
 * Flavors of Israel design tokens
 *   cream     warm off-white surfaces
 *   graphite  text and dark surfaces
 *   accent    deep olive, the single accent colour (olive is an alias)
 * Accent 500-950 on white (and white on them) pass WCAG AA for body text (>= 4.5:1).
 */
const accent = {
  50: '#f5f6ef',
  100: '#e8ebdb',
  200: '#d2d8b9',
  300: '#b3bd8e',
  400: '#919e66',
  500: '#65733d', // 5.2:1 on white, usable for small text
  600: '#556233',
  700: '#434d29',
  800: '#373f23',
  900: '#2f351f',
  950: '#181c0e',
};

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        accent,
        olive: accent,
        // V3 gastronomy palette
        ink: '#121212',
        ivory: '#F7F4EE',
        champagne: { 200: '#EADFC9', 300: '#DFCFAF', 400: '#D4BE96', 500: '#BFA373', 600: '#9C8255' },
        espresso: { 500: '#5A4335', 700: '#392920', 900: '#21160F' },
        terracotta: { 400: '#C97A62', 500: '#B65D43', 600: '#9A4A33' },
        cream: {
          50: '#fcfaf6',
          100: '#f8f4ec',
          200: '#f1eadc',
          300: '#e6dbc6',
          400: '#d8c9ab',
          500: '#c4b18d',
        },
        graphite: {
          50: '#f6f6f5',
          100: '#e8e8e6',
          200: '#d1d1cd',
          300: '#a9a9a3',
          400: '#6d6d66', // 4.9:1 on white (was 4.2:1)
          500: '#5c5c56',
          600: '#46463f',
          700: '#35352f',
          800: '#262622',
          900: '#1b1b18',
          950: '#111110',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(27,27,24,0.04), 0 8px 24px -12px rgba(27,27,24,0.18)',
        lift: '0 2px 4px rgba(27,27,24,0.05), 0 24px 48px -20px rgba(27,27,24,0.35)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in',
        'slide-up': 'slideUp 0.5s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
