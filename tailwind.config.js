export default {
  content: { relative: true, files: ['./frontend/index.html', './frontend/src/**/*.js'] },
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter Variable', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans Variable', 'Inter Variable', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
        },
        accent: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        obsidian: {
          950: '#07080D',
          900: '#0B0D14',
          850: '#11131D',
          800: '#171A27',
          700: '#23283B',
          600: '#30364F',
        }
      },
      backdropBlur: { xs: '2px' },
      opacity: { 15: '0.15', 55: '0.55', 65: '0.65' },
      boxShadow: {
        xs: '0 1px 2px rgba(15, 23, 42, 0.04)',
        'shell': '0 25px 70px -15px rgba(15, 23, 42, 0.22)',
        'card': '0 8px 30px rgba(15, 23, 42, 0.04)',
        'card-hover': '0 14px 36px rgba(79, 70, 229, 0.10)',
        'nav-glow': '0 0 22px rgba(79, 70, 229, 0.55)',
      }
    }
  },
};
