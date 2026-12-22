/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: { DEFAULT: 'rgb(var(--action-rgb) / <alpha-value>)', hover: 'rgb(var(--action-hover-rgb) / <alpha-value>)', soft: 'var(--section-soft)' },
        gray: {
          50: '#FAF6E8',
          100: '#E8EFDF',
          200: '#E5E2D8',
          300: '#C1C9B8',
          400: '#737B70',
          500: '#626B60',
          600: '#505A4D',
          700: '#3F493D',
          800: '#303A30',
          900: '#202820',
        },
      },
    },
  },
  plugins: [],
};
