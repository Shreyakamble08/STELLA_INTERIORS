/* Design tokens for the Tailwind Play CDN. Loaded right after the CDN script on every page. */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        ivory: '#F6EDE3',
        cream: '#FBF6EF',
        beige: '#EDE3D2',
        champagne: '#D9C6A5',
        olive: { DEFAULT: '#4C4A27', dark: '#35341B', soft: '#7A7750' },
        mocha: '#6E5C49',
        ink: '#1E1A14'
      },
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['"Hanken Grotesk"', 'system-ui', 'sans-serif']
      }
    }
  }
};
