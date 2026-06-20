/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './src/**/*.{js,ts,jsx,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // WealthUp design system — matches web app
        primary: {
          DEFAULT: '#059669', // emerald
          50:  '#ECFDF5',
          100: '#D1FAE5',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
        },
        dark: '#0F172A',    // slate-900
        danger: '#DC2626',  // red
        warning: '#D97706', // amber
        info: '#2563EB',    // blue
        crypto: '#7C3AED',  // purple
        family: '#0D9488',  // teal
        avatar: '#4338CA',  // indigo
        community: '#DB2777', // pink
      },
    },
  },
  plugins: [],
};
