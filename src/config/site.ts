export const SITE_CONFIG = {
  name: 'THE DAILY BUGLE',
  shortName: 'The Daily Bugle',
  tagline: 'The World, Without the Noise.',
  description:
    'A modern, minimalist global news platform delivering verified journalism, historical archives from 2000 to the present, and distraction-free reading.',
  archiveStartDate: '2000-01-01',
  archiveStartYear: 2000,
  contactEmail: 'editorial@thedailybugle.example',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  userAgent:
    process.env.WIKI_USER_AGENT ||
    'TheDailyBugle/1.0 (https://thedailybugle.example; editorial@thedailybugle.example)'
} as const;

export const MAIN_NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Latest News', href: '/latest' },
  { label: 'Archive', href: '/archive' },
  { label: 'Search', href: '/search' },
  { label: 'About', href: '/about' }
] as const;

export const FOOTER_LEGAL_LINKS = [
  { label: 'About The Daily Bugle', href: '/about' },
  { label: 'Editorial Policy', href: '/legal/editorial-policy' },
  { label: 'Sources & Attribution', href: '/legal/sources-and-attribution' },
  { label: 'Contact', href: '/legal/contact' },
  { label: 'Privacy Policy', href: '/legal/privacy-policy' },
  { label: 'Terms of Service', href: '/legal/terms-of-service' }
] as const;
