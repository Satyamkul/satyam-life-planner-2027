/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        accent: {
          DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
          soft: 'rgb(var(--accent-rgb) / 0.16)',
          ring: 'rgb(var(--accent-rgb) / 0.45)',
        },
      },
      borderRadius: {
        glass: '1.25rem',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255,255,255,0.22)',
        'glass-dark': '0 10px 40px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255,255,255,0.09)',
        glow: '0 0 24px rgb(var(--accent-rgb) / 0.35)',
      },
      keyframes: {
        blobA: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(45px, -35px) scale(1.08)' },
          '66%': { transform: 'translate(-25px, 28px) scale(0.95)' },
        },
        blobB: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(-40px, 30px) scale(1.06)' },
          '66%': { transform: 'translate(30px, -20px) scale(0.93)' },
        },
        pop: {
          '0%': { transform: 'scale(0.82)' },
          '55%': { transform: 'scale(1.16)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        blobA: 'blobA 22s ease-in-out infinite',
        blobB: 'blobB 26s ease-in-out infinite',
        pop: 'pop 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
};
