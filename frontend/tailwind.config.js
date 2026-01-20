/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // University/Campus themed colors - modern and vibrant
        campus: {
          primary: '#4F46E5', // Indigo - representing knowledge and growth
          secondary: '#EC4899', // Pink - representing social connections
          accent: '#10B981', // Emerald - representing fresh starts
          dark: '#1E1B4B', // Deep indigo
          light: '#F5F3FF', // Light lavender
        },
        uni: {
          blue: '#2563EB',
          purple: '#7C3AED',
          pink: '#DB2777',
          teal: '#14B8A6',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}