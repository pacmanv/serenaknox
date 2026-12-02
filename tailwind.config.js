/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Bright, airy gallery: warm off-white ground, green-black ink, fern-green accent.
      colors: {
        paper: '#FAF8F3', // page background (warm off-white)
        surface: '#FFFFFF', // cards and panels
        mist: '#EEEBE4', // image placeholders, quiet fills
        mint: '#EEF4EA', // soft green band
        ink: '#1C1F1A', // primary text
        muted: '#5E645B', // secondary text (5.7:1 on paper)
        faint: '#6E736A', // labels and captions (4.6:1 on paper)
        fern: {
          DEFAULT: '#3F7A32', // buttons, links, small accent text (5.3:1 with white)
          dark: '#33662A', // hover
        },
        leaf: '#5C9A47', // bright accent: large display type, dots, highlights
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        luxe: '0.32em',
      },
      transitionTimingFunction: {
        gallery: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(28,31,26,0.04), 0 18px 40px -24px rgba(28,31,26,0.22)',
        lift: '0 2px 4px rgba(28,31,26,0.05), 0 30px 60px -28px rgba(28,31,26,0.32)',
      },
    },
  },
  plugins: [],
};
