/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        body:    ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        gold: { 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706' },
        ink:  {
          900: '#0a0c14',
          800: '#0f1221',
          700: '#161929',
          600: '#1e2336',
          500: '#252b40',
          400: '#2e3650',
        },
      },
      backgroundImage: {
        'mesh-dark':  'radial-gradient(at 20% 20%, #1e1b4b 0%, transparent 50%), radial-gradient(at 80% 80%, #0f172a 0%, transparent 50%)',
        'mesh-light': 'radial-gradient(at 20% 20%, #ede9fe 0%, transparent 50%), radial-gradient(at 80% 80%, #e0f2fe 0%, transparent 50%)',
      },
      animation: {
        'fade-in':   'fadeIn 0.4s ease both',
        'slide-up':  'slideUp 0.4s ease both',
        'slide-in':  'slideIn 0.3s ease both',
        'pulse-glow':'pulseGlow 2s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: 0 },                     to: { opacity: 1 } },
        slideUp:   { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'none' } },
        slideIn:   { from: { opacity: 0, transform: 'translateX(-12px)' }, to: { opacity: 1, transform: 'none' } },
        pulseGlow: { '0%,100%': { boxShadow: '0 0 0 0 rgba(99,102,241,0.4)' }, '50%': { boxShadow: '0 0 0 12px rgba(99,102,241,0)' } },
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0,0,0,0.3)',
        glow:  '0 0 20px rgba(99,102,241,0.4)',
        card:  '0 4px 24px rgba(0,0,0,0.2)',
      },
    },
  },
  plugins: [],
};
