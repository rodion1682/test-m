/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: {
        wideDesktop: '1432px', // 1400 container + 32px padding
      },
    },
    extend: {
      backgroundImage: {
        'custom-gradient': 'linear-gradient(180deg, #EF8012 0%, #CB3F08 100%)',
      },
      gridTemplateColumns: {
        'auto-fill-225': 'repeat(auto-fill, minmax(225px, 1fr))',
        'auto-fill-100': 'repeat(auto-fill, minmax(100px, 1fr))',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
      },
      colors: {
        primary: '#fff',
        secondary: 'rgba(255,255,255,0.5)',
        accent: '#F0A010',
        border: 'rgba(255,255,255,0.1)',
        success: '#18A943',
        error: '#ff8a96',
        warning: '#F0A010',
        info: '#3857F4',
        placeholder: 'rgba(255,255,255,0.5)',
      },
      backgroundColor: theme => ({
        primary: theme('colors.primary'),
        secondary: theme('colors.secondary'),
        accent: theme('colors.accent'),
        success: theme('colors.success'),
        error: theme('colors.error'),
        warning: theme('colors.warning'),
        info: theme('colors.info'),
      }),
    },
  },
  plugins: [],
}
