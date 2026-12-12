/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5EFE6',
        surface: '#FFFFFF',
        espresso: '#341E12',
        roast: '#5C4335',
        caramel: '#8C4A1E',
        borderWarm: '#7A6252',
        okBg: '#F1F8F3',
        okInk: '#1E5631',
        warnBg: '#FFF8EE',
        warnInk: '#78440C',
        errBg: '#FDF3F2',
        errInk: '#8D1F1F',
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', 'sans-serif'],
        mono: ['Consolas', '"Courier New"', 'monospace'],
      },
    },
  },
  plugins: [],
};
