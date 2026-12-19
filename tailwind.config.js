/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#10182E',
          deep: '#0B1122',
          soft: '#1A2440',
        },
        primary: {
          DEFAULT: '#5145CD',
          light: '#6E64DA',
          dark: '#3E35A8',
        },
        turquoise: {
          DEFAULT: '#35B9A5',
          light: '#5FCDBB',
          dark: '#2A967F',
          deep: '#1F7363',
        },
      },
      fontFamily: {
        cairo: ['Cairo', 'Tajawal', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
