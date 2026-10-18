/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          500: '#22C55E',
          700: '#15803D',
          800: '#166534', // Primary brand green
          900: '#14532D',
        },
        accent: {
          DEFAULT: '#22C55E',
          hover: '#16A34A',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F8FAF7', // Off-white canvas
          card: '#FFFFFF',
          border: '#E2E8F0',
        },
        slate: {
          850: '#1F2937', // Dark slate typography & headers
          900: '#111827',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
