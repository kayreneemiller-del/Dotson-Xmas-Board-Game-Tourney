/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { berry: '#B5122B', pine: '#0F4A33', ink: '#17352A', frost: '#EEF5F1', gold: '#F6C445' },
      fontFamily: {
        display: ['"Mountains of Christmas"', '"Comic Sans MS"', 'cursive'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        burst: {
          '0%': { transform: 'scale(0.6) rotate(-6deg)', opacity: '0' },
          '60%': { transform: 'scale(1.06) rotate(2deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0)', opacity: '1' },
        },
        fall: {
          '0%': { transform: 'translate(0,-12vh) rotate(0deg)' },
          '100%': { transform: 'translate(24px,110vh) rotate(360deg)' },
        },
        twinkle: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.35' } },
        sway: { '0%, 100%': { transform: 'rotate(-2deg)' }, '50%': { transform: 'rotate(2deg)' } },
      },
      animation: {
        burst: 'burst 0.5s ease-out both',
        fall: 'fall 9s linear infinite',
        twinkle: 'twinkle 2s ease-in-out infinite',
        sway: 'sway 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
