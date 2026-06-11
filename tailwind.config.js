/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#FAF9F7',
        card: '#FFFFFF',
        primary: '#2D6A4F',
        'primary-light': '#52B788',
        ink: '#1C1917',
        muted: '#78716C',
        border: '#E7E5E4',
        low: '#10B981',
        moderate: '#3B82F6',
        high: '#F59E0B',
        critical: '#DC2626',
      },
      fontFamily: {
        mono: ['SpaceMono'],
      },
    },
  },
  plugins: [],
};
