/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1677ff',
          foreground: '#ffffff',
        },
      },
      borderRadius: {
        lg: '14px',
        xl: '18px',
      },
      boxShadow: {
        card: '0 6px 24px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [require('tailwindcss-rtl')],
}
