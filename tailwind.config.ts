import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        bugle: {
          navy: '#102A43',
          'navy-deep': '#0B1F33',
          blue: '#2563EB',
          'blue-dark': '#1D4ED8',
          bg: '#F8FAFC',
          card: '#FFFFFF',
          ink: '#172B4D',
          muted: '#64748B',
          border: '#E2E8F0',
          'border-strong': '#CBD5E1',
          breaking: '#991B1B'
        }
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-newsreader)', 'Georgia', 'Cambria', 'serif'],
        mono: ['var(--font-ibm-plex-mono)', 'ui-monospace', 'monospace']
      },
      maxWidth: {
        editorial: '1280px',
        article: '740px'
      },
      transitionDuration: {
        editorial: '180ms'
      }
    }
  },
  plugins: []
};

export default config;
