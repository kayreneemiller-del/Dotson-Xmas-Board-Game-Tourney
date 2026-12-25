/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        felt: '#0B3D2E',
        surface: '#082A20',
        'surface-2': '#114B39',
        gold: '#FFD700',
        berry: '#C8193C',
        cream: '#F5E6C8',
      },
      fontFamily: {
        display: ['"Abril Fatface"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        burst: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '60%': { transform: 'scale(1.05)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        fall: {
          '0%': { transform: 'translateY(-10vh) rotate(0deg)' },
          '100%': { transform: 'translateY(110vh) rotate(360deg)' },
        },
      },
      animation: { burst: 'burst 0.4s ease-out both', fall: 'fall 3s linear infinite' },
    },
  },
  plugins: [],
}
