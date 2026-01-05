window.tailwind = {
  config: {
    darkMode: 'class',
    theme: {
      extend: {
        fontFamily: {
          sans: ['Inter', 'sans-serif'],
        },
        colors: {
          primary: '#000000',
          secondary: '#86868b',
          accent: '#0066cc',
          glass: 'rgba(255, 255, 255, 0.7)',
          'glass-border': 'rgba(255, 255, 255, 0.5)',
        },
        animation: {
          'fade-in': 'fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          'slide-down': 'slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          'scale-up': 'scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
          'shimmer': 'shimmer 0.3s ease-in-out forwards',
        },
        keyframes: {
          fadeIn: {
            '0%': { opacity: '0' },
            '100%': { opacity: '1' },
          },
          slideDown: {
            '0%': { transform: 'translateY(-20px)', opacity: '0' },
            '100%': { transform: 'translateY(0)', opacity: '1' },
          },
          slideUp: {
            '0%': { transform: 'translateY(100%)', opacity: '0' },
            '100%': { transform: 'translateY(0)', opacity: '1' },
          },
          scaleUp: {
            '0%': { transform: 'scale(0.95)', opacity: '0' },
            '100%': { transform: 'scale(1)', opacity: '1' },
          },
          shimmer: {
            '0%': { left: '-100%' },
            '100%': { left: '200%' }
          }
        },
        backdropBlur: {
          xs: '2px',
        }
      },
    },
  }
};