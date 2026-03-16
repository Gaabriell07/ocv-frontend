/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#c8f135',
        night: '#080810',
        surface: '#0f0f1a',
        surface2: '#161622',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      borderRadius: {
        lg: '14px',
        xl: '18px',
      },
    },
  },
  plugins: [],
}