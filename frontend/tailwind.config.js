/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vfo: {
          black: '#0A0E17',
          navy: '#0D1B2A',
          darkNavy: '#112240',
          cyan: '#00D4FF',
          cyanDark: '#0099CC',
          cyanLight: '#66E0FF',
          gold: '#FFD700',
          goldDark: '#CCAA00',
          red: '#FF4757',
          green: '#2ED573',
          gray: '#8892B0',
          lightGray: '#CCD6F6',
          white: '#E6F1FF',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px #00D4FF, 0 0 10px #00D4FF' },
          '100%': { boxShadow: '0 0 10px #00D4FF, 0 0 20px #00D4FF, 0 0 30px #00D4FF' },
        },
      },
    },
  },
  plugins: [],
}