/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff9eb',
          100: '#f9edc7',
          200: '#f2dc96',
          300: '#e9c66a',
          400: '#ddb045',
          500: '#c89b3c',
          600: '#b5862f',
          700: '#916822',
          800: '#6f511d',
          900: '#4b3717',
        },
        accent: {
          500: '#2954b7',
          600: '#1c429b',
        },
        night: {
          950: '#070b12',
          900: '#0d1522',
          850: '#111b2a',
          800: '#172235',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 22px 60px -28px rgba(15, 23, 42, 0.28)',
        luxury: '0 30px 80px -32px rgba(10, 15, 25, 0.34)',
      },
    },
  },
  plugins: [],
}
