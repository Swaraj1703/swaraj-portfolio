/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-soft': 'var(--bg-soft)',
        fg: 'var(--fg)',
        muted: 'var(--muted)',
        dim: 'var(--dim)',
        accent: 'var(--accent)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
      },
      fontFamily: {
        sans: ['Geist', '-apple-system', 'BlinkMacSystemFont', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', '"SF Mono"', 'Menlo', 'monospace'],
      },
      fontSize: {
        'hero-name': ['clamp(40px, 6.4vw, 64px)', { lineHeight: '1', letterSpacing: '-0.035em' }],
        'contact-line': ['clamp(38px, 5.5vw, 60px)', { lineHeight: '1.05', letterSpacing: '-0.035em' }],
        'section-h2': ['clamp(28px, 3.5vw, 42px)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
      },
      letterSpacing: {
        'tightest-3': '-0.035em',
        'tighter-2': '-0.025em',
        'tight-2': '-0.02em',
        'tight-1': '-0.01em',
        'wide-2': '0.02em',
        'wide-4': '0.04em',
        'wide-5': '0.05em',
        'wide-8': '0.08em',
        'wide-10': '0.1em',
        'wide-12': '0.12em',
      },
      borderRadius: { card: '8px', chip: '4px', pill: '999px' },
      maxWidth: { section: '980px', prose: '560px', contact: '820px', desc: '640px' },
      transitionTimingFunction: { default: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
      transitionDuration: {
        180: '180ms',
        220: '220ms',
        240: '240ms',
        280: '280ms',
        360: '360ms',
        800: '800ms',
        900: '900ms',
      },
      keyframes: {
        pulse: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.45', transform: 'scale(0.85)' },
        },
        blink: {
          '0%, 55%': { opacity: '1' },
          '56%, 100%': { opacity: '0' },
        },
        trickle: {
          '0%': { top: '-20px' },
          '100%': { top: '100%' },
        },
      },
      animation: {
        pulse: 'pulse 2.4s ease-in-out infinite',
        blink: 'blink 1.05s steps(1) infinite',
        trickle: 'trickle 2.6s ease-in-out infinite',
      },
    },
  },
};
