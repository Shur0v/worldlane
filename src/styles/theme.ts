/**
 * Worldlane Magazine Design Tokens & Theme Constants
 */

export const THEME = {
  container: {
    maxWidth: '1300px',
    className: 'max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8',
  },
  colors: {
    cream: '#F6F8FA',
    paper: '#F6F8FA',
    ink: '#102942',
    charcoal: '#102942',
    muted: '#506478',
    border: '#D6E0E8',
    accent: '#006B5C',
    accentHover: '#005448',
    gold: '#F6CB29',
  },
  typography: {
    display: 'var(--font-display)',
    body: 'var(--font-serif)',
  },
} as const;
