// Fecha y hora: 2026-12-19 16:58:00-04:00
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.5rem',
        lg: '2rem',
      },
      screens: {
        '2xl': '1240px',
      },
    },
    extend: {
      colors: {
        ivory: 'rgb(var(--bg-ivory) / <alpha-value>)',
        cream: 'rgb(var(--bg-cream) / <alpha-value>)',
        surface: 'rgb(var(--surface-card) / <alpha-value>)',
        'surface-soft': 'rgb(var(--surface-soft) / <alpha-value>)',
        olive: {
          950: '#1E2B15',
          900: 'rgb(var(--olive-deep) / <alpha-value>)',
          800: '#374B27',
          700: 'rgb(var(--olive-mid) / <alpha-value>)',
          600: 'rgb(var(--olive-muted) / <alpha-value>)',
          500: '#647358',
          200: '#D4DCCB',
          100: '#E8ECE3',
          50: '#F4F6F0',
        },
        gold: {
          700: '#82611F',
          600: 'rgb(var(--gold-dark) / <alpha-value>)',
          500: 'rgb(var(--gold-accent) / <alpha-value>)',
          400: '#D4B05F',
          300: 'rgb(var(--gold-soft) / <alpha-value>)',
          200: '#EFE0B9',
          100: '#F7F0DC',
          50: '#FCF9F0',
        },
        whatsapp: {
          DEFAULT: 'rgb(var(--whatsapp) / <alpha-value>)',
          dark: '#1DAE54',
        },
        border: 'rgb(var(--gold-accent) / 0.45)',
        input: 'rgb(var(--gold-accent) / 0.45)',
        ring: 'rgb(var(--gold-accent) / <alpha-value>)',
        background: 'rgb(var(--bg-ivory) / <alpha-value>)',
        foreground: 'rgb(var(--olive-deep) / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(var(--gold-accent) / <alpha-value>)',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: 'rgb(var(--olive-deep) / <alpha-value>)',
          foreground: '#FBF6EB',
        },
        muted: {
          DEFAULT: 'rgb(var(--bg-cream) / <alpha-value>)',
          foreground: 'rgb(var(--olive-muted) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--gold-soft) / <alpha-value>)',
          foreground: 'rgb(var(--olive-deep) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: '#A94438',
          foreground: '#FFFFFF',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        script: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '14px',
        lg: '10px',
        md: '8px',
        sm: '6px',
      },
      boxShadow: {
        luxury: '0 8px 24px -14px rgba(44, 62, 31, 0.16)',
        'luxury-hover': '0 14px 32px -14px rgba(44, 62, 31, 0.22)',
        kpi: '0 4px 16px -10px rgba(44, 62, 31, 0.14)',
        fab: '0 10px 24px -6px rgba(44, 62, 31, 0.35)',
        bar: '0 -6px 20px -10px rgba(30, 43, 21, 0.35)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'editorial-rise': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'drawer-up': {
          from: { opacity: '0', transform: 'translateY(100%)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.22s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'editorial-rise': 'editorial-rise 0.52s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.3s ease-out both',
        'drawer-up': 'drawer-up 0.28s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};

export default config;
