/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: { 50: '#ecfdf5', 100: '#d1fae5', 600: '#15803d', 700: '#047857', 800: '#065f46', 900: '#064e3b' },
        stone: { 25: '#fcfcfa' }
      },
      fontFamily: { sans: ['DM Sans', 'Hind Siliguri', 'sans-serif'], bangla: ['Hind Siliguri', 'sans-serif'] },
      boxShadow: { soft: '0 8px 30px rgba(15, 73, 50, 0.06)', lift: '0 16px 44px rgba(15, 73, 50, 0.12)' }
    }
  },
  plugins: []
};
