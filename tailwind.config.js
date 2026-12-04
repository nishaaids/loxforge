/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#060d1f',
          900: '#0a1428',
          800: '#101d38',
          700: '#16274a',
          600: '#1e3460',
        },
      },
    },
  },
  plugins: [],
};
