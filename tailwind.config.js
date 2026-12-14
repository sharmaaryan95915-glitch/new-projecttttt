/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Archivo Variable"', 'Archivo', '"Inter Variable"', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#F2F6FC',
          100: '#E3EBF7',
          200: '#C5D4EC',
          300: '#94ADD6',
          400: '#5E7EB5',
          500: '#3B5A92',
          600: '#284476',
          700: '#1B335E',
          800: '#122548',
          900: '#0A1A3A',
          950: '#06112A',
        },
        brand: {
          cyan: '#2EC6EE',
          blue: '#2F6EF6',
          sky: '#E8F4FD',
        },
      },
      maxWidth: {
        page: '1200px',
      },
      letterSpacing: {
        tightest: '-0.045em',
      },
    },
  },
  plugins: [],
};
