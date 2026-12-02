/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // ─── Color Palette ───────────────────────────────────────────────────────
      colors: {
        // Layout
        'soc-bg':      'rgb(var(--soc-bg) / <alpha-value>)',
        'soc-card':    'rgb(var(--soc-card) / <alpha-value>)',
        'soc-border':  'rgb(var(--soc-border) / <alpha-value>)',
        'soc-muted':   'rgb(var(--soc-muted) / <alpha-value>)',
        'soc-subtle':  'rgb(var(--soc-subtle) / <alpha-value>)',

        // Brand
        'soc-primary': 'rgb(var(--soc-primary) / <alpha-value>)',

        // Semantic
        'soc-success': 'rgb(var(--soc-success) / <alpha-value>)',
        'soc-warning': 'rgb(var(--soc-warning) / <alpha-value>)',
        'soc-danger':  'rgb(var(--soc-danger) / <alpha-value>)',
        'soc-orange':  'rgb(var(--soc-orange) / <alpha-value>)',

        // Surface hierarchy (for subtle differentiation)
        'soc-surface':  'rgb(var(--soc-surface) / <alpha-value>)',
        'soc-elevated': 'rgb(var(--soc-elevated) / <alpha-value>)',
      },

      // ─── Typography ──────────────────────────────────────────────────────────
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        // H1 32, H2 24, H3 20, Body 16, Caption 14
        'h1': ['32px', { lineHeight: '1.2', fontWeight: '700', letterSpacing: '-0.025em' }],
        'h2': ['24px', { lineHeight: '1.3', fontWeight: '600', letterSpacing: '-0.02em' }],
        'h3': ['20px', { lineHeight: '1.4', fontWeight: '600' }],
        'body': ['16px', { lineHeight: '1.5' }],
        'caption': ['14px', { lineHeight: '1.4' }],
        'xs': ['12px', { lineHeight: '1.4' }],
      },

      // ─── Spacing (8px system) ────────────────────────────────────────────────
      // Tailwind's default spacing is already 4px-based (1 = 4px, 2 = 8px)
      // We add semantic names to anchor the 8px grid
      spacing: {
        '1': '4px',   // quarter step
        '2': '8px',   // 1 unit
        '3': '12px',  // 1.5 units
        '4': '16px',  // 2 units
        '5': '20px',
        '6': '24px',  // 3 units
        '8': '32px',  // 4 units
        '10': '40px', // 5 units
        '12': '48px', // 6 units
        '16': '64px', // 8 units
        '20': '80px',
        '24': '96px',
      },

      // ─── Border Radius ────────────────────────────────────────────────────────
      borderRadius: {
        'none': '0',
        'sm': '4px',
        'DEFAULT': '8px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',  // Card border radius per spec
        '2xl': '20px',
        'full': '9999px',
      },

      // ─── Box Shadows ─────────────────────────────────────────────────────────
      boxShadow: {
        'card': '0 4px 6px -1px rgba(0,0,0,0.2), 0 2px 4px -2px rgba(0,0,0,0.2)',
        'card-md': '0 10px 15px -3px rgba(0,0,0,0.3), 0 4px 6px -4px rgba(0,0,0,0.2)',
        'focus': '0 0 0 2px #2563EB',
      },

      // ─── Transitions ─────────────────────────────────────────────────────────
      transitionDuration: {
        DEFAULT: '200ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'ease',
      },

      // ─── Sidebar dimensions ───────────────────────────────────────────────────
      width: {
        'sidebar-open': '260px',
        'sidebar-closed': '80px',
      },
    },
  },
  plugins: [],
}
