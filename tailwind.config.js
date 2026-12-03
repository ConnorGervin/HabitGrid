/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class', // dark-only: index.html sets class="dark" on <html>
  theme: {
    extend: {
      colors: {
        kitt: {
          bg: '#0a0000',
          card: '#140505',
          surface: '#1a0a0a',
          raised: '#2a1212',
          line: 'rgba(255,34,34,0.3)',
          red: '#ff2222',
          btn: '#e0101a', // solid buttons: white text on this red passes 4.5:1
          amber: '#ffb020',
          text: '#f1edf4',
          muted: '#a99cb4',
          dim: 'rgba(255,34,34,0.25)',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'monospace'],
        body: ['Rajdhani', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
