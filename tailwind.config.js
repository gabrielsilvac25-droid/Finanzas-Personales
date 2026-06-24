/** @type {import('tailwindcss').Config} */
export default {
  // Estrategia 'class': el modo oscuro se activa con la clase .dark en <html>
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Los colores se leen desde variables CSS (design tokens) definidas en index.css.
      // Así un mismo nombre cambia de valor entre modo claro y oscuro.
      colors: {
        base: 'var(--c-base)',
        surface: 'var(--c-surface)',
        elevated: 'var(--c-elevated)',
        borde: 'var(--c-border)',
        principal: 'var(--c-text)',
        secundario: 'var(--c-text-2)',
        tenue: 'var(--c-text-3)',
        acento: 'var(--c-accent)',
        'acento-hover': 'var(--c-accent-hover)',
        'acento-bg': 'var(--c-accent-bg)',
        verde: '#22C55E',
        ambar: '#F59E0B',
        rojo: '#EF4444',
      },
      borderRadius: {
        '2xl': '16px',
        xl: '12px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      transitionDuration: {
        DEFAULT: '180ms',
      },
      // Escala z-index semántica (nada de 999 sueltos)
      zIndex: {
        nav: '40',
        sticky: '30',
        backdrop: '50',
        modal: '60',
        toast: '70',
      },
    },
  },
  plugins: [],
}
