export const SITE = {
  name: 'Savflux',
  tagline: 'Technology that makes business work better.',
  descriptor: 'The personal technology lab of Freedom Evbakoe Amenaghawon',
  url: 'https://savflux.com',
  locale: 'en',
  language: 'en',
  author: {
    name: 'Freedom Evbakoe Amenaghawon',
    givenName: 'Freedom',
    additionalName: 'Evbakoe',
    familyName: 'Amenaghawon',
    role: 'Technology Entrepreneur, Founder & Systems Builder',
    email: 'f.e.amenaghawon@gmail.com',
    orcid: '0009-0003-1457-809X',
    github: 'https://github.com/famenaghawon',
    linkedin: 'https://www.linkedin.com/in/freedom-amenaghawon-720456414',
    x: 'https://x.com/freedomamena',
    youtube: 'https://youtube.com/@freedomamenaghawon',
    instagram: 'https://www.instagram.com/freedomamenaghawon',
    tiktok: 'https://www.tiktok.com/@freedomamenaghawon',
  },
  organization: {
    name: 'PrimeShieldHub',
    url: 'https://primeshieldhub.com',
    buildmartUrl: 'https://primeshieldhub.com/buildmart',
  },
  nav: {
    primary: [
      { label: 'Work', href: '/work' },
      { label: 'Lab', href: '/lab' },
      { label: 'Writing', href: '/writing' },
      { label: 'About', href: '/about' },
      { label: 'Now', href: '/now' },
    ],
  },
  defaults: {
    title: 'Freedom Evbakoe Amenaghawon — Founder & Systems Builder | Savflux',
    description:
      'Savflux is the technology lab of Freedom Evbakoe Amenaghawon. Explore his work across digital commerce, software, cloud systems, data and research.',
    ogImage: '/og/index.png',
  },
} as const;
