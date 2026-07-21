/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f2f1ff',
          100: '#e6e4ff',
          200: '#c2bcff',
          300: '#9d93ff',
          400: '#7a6bff',
          500: '#6c4bff',
          600: '#5732e0',
          700: '#4526b0',
          800: '#331d80',
          900: '#221452',
          950: '#140b33',
        },
      },
      boxShadow: {
        premium: '0 8px 30px -8px rgba(108, 75, 255, 0.35)',
        card: '0 2px 10px -2px rgba(15, 15, 25, 0.08)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'slide-up': {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
        'slide-up': 'slide-up 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
