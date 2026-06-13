/** @type {import('tailwindcss').Config} */

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,vue}'],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'brand-kfc': '#E4002B',
        'brand-mc': '#FFC72C',
        'brand-hls': '#FF6B00',
        'stage-order': '#38bdf8',
        'stage-prep': '#f59e0b',
        'stage-handoff': '#10b981',
        'bg-screen': '#0f172a',
        'bg-card': '#1e293b',
        'bg-glass': 'rgba(30, 41, 59, 0.7)',
        'border-subtle': 'rgba(148, 163, 184, 0.15)',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
        sans: ['Noto Sans SC', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-badge': 'pulse-badge 1.5s ease-in-out 3',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'fade-in': 'fade-in 0.2s ease-out',
        'float-up': 'float-up 0.4s ease-out',
      },
      keyframes: {
        'pulse-badge': {
          '0%, 100%': { transform: 'rotate(45deg) scale(1)' },
          '50%': { transform: 'rotate(45deg) scale(1.15)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'float-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
