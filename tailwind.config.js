/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        zepto: {
          50: '#fcf4ff',
          100: '#f7e7fe',
          200: '#f0cffe',
          300: '#e5a8fc',
          400: '#d572fa',
          500: '#bf3cf4',
          600: '#a51bdc',
          700: '#8913b8',
          800: '#721397',
          900: '#5e1579',
          950: '#3d0354',
          accent: '#7e22ce',
          darkBg: '#0b0f19',
          cardBg: '#111827',
          borderDark: '#1f2937',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
