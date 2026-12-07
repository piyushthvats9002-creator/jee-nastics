/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
    './src/app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#040712',
          900: '#070B19',
          800: '#0D142B',
          700: '#141F3D',
        },
        brand: {
          cyan: '#06B6D4',
          blue: '#3B82F6',
          violet: '#8B5CF6',
        },
      },
      backgroundImage: {
        'hero-glow': 'radial-gradient(ellipse at top, rgba(6,182,212,0.18), rgba(139,92,246,0.08) 45%, transparent 75%)',
      },
    },
  },
  plugins: [],
};
