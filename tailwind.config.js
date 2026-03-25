/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        panel: '#0f172a',
        panelEdge: '#1e293b',
        wire: '#facc15',
      },
    },
  },
  plugins: [],
}
