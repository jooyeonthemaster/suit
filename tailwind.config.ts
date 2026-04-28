import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#000000',
          soft: '#1a1a1a',
          mid: '#333333',
          muted: '#888888',
          faint: '#b7bcc3',
          accent: '#9aa3ad'
        },
        paper: {
          DEFAULT: '#ffffff',
          warm: '#faf9f7',
          cool: '#f5f5f4',
          line: 'rgba(0,0,0,0.08)'
        },
        signal: {
          ok: '#1a3d2e',
          warn: '#7a5a14',
          err: '#5c1a1a'
        }
      },
      fontFamily: {
        sans: ['"Noto Sans KR"', 'system-ui', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        display: ['"Outfit"', '"Noto Sans KR"', 'sans-serif']
      },
      fontSize: {
        '2xs': 'clamp(10px, 0.125vw + 9.6px, 12px)',
        xs: 'clamp(11px, 0.1875vw + 10.4px, 14px)',
        sm: 'clamp(12px, 0.1875vw + 11.4px, 15px)',
        base: 'clamp(13px, 0.25vw + 12.2px, 17px)',
        md: 'clamp(14px, 0.375vw + 12.8px, 20px)',
        lg: 'clamp(16px, 0.5vw + 14.4px, 22px)',
        xl: 'clamp(18px, 0.875vw + 15.2px, 23px)',
        '2xl': 'clamp(22px, 1.375vw + 17.6px, 44px)',
        '3xl': 'clamp(26px, 2.125vw + 19.2px, 60px)',
        '4xl': 'clamp(32px, 3.5vw + 20.8px, 88px)'
      },
      letterSpacing: {
        wider: '0.08em',
        widest: '0.18em',
        track: '0.32em'
      },
      lineHeight: {
        tight: '1.2',
        snug: '1.35',
        normal: '1.55',
        relaxed: '1.75'
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }
    }
  },
  plugins: []
};

export default config;
