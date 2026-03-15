/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'learning-blue': {
          50: '#e6f2ff',
          100: '#b3d9ff',
          200: '#80bfff',
          300: '#4da6ff',
          400: '#1a8cff',
          500: '#0073e6',
          600: '#005bb3',
          700: '#004280',
        },
        'learning-green': {
          50: '#e6f5e6',
          100: '#b3e0b3',
          200: '#80cc80',
          300: '#4db84d',
          400: '#1aa41a',
          500: '#008000',
          600: '#006600',
          700: '#004d00',
        },
      },
    },
  },
  plugins: [],
}
