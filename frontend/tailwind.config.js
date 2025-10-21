
module.exports = {
  content: [
    "./src*.{js,jsx,ts,tsx}",
    "./public*.html"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f4f6fb',
          100: '#e8ecf7',
          200: '#d1daef',
          300: '#b0bfe1',
          400: '#8aa0d0',
          500: '#6b82c2',
          600: '#5469b2',
          700: '#4857a1',
          800: '#3f4985',
          900: '#19325c',
        },
        secondary: {
          50: '#f0fdff',
          100: '#ccf6fe',
          200: '#9eecfd',
          300: '#5ddcfa',
          400: '#1cbef1',
          500: '#0ba5d7',
          600: '#0c84b6',
          700: '#106993',
          800: '#155778',
          900: '#83cfe2',
        }
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'heading': ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}