/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        head: ['"Be Vietnam Pro"', 'Nunito', 'system-ui', 'sans-serif'],
        body: ['"Lexend"', '"Plus Jakarta Sans"', 'Nunito', 'system-ui', 'sans-serif'],
        reading: ['"Lexend"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        ui: ['"Be Vietnam Pro"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
