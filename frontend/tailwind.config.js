/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}', './app/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: { bg: '#0f0f12', card: '#16161a', border: '#2a2a2e', accent: '#7c3aed', gold: '#f59e0b' },
      },
      animation: { 'progress': 'progress 1s ease-out forwards' },
      keyframes: { progress: { from: { width: '0%' }, to: { width: 'var(--w)' } } },
    },
  },
  plugins: [],
};
