/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        lavender: {
          100: '#E6E6FA',
          500: '#967BB6',
          900: '#512888',
        },
        skyblue: {
          100: '#87CEEB',
          500: '#00BFFF',
          900: '#00688B',
        },
        mintgreen: {
          100: '#98FF98',
          500: '#3EB489',
          900: '#006400',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
