// Site copy. Facts come from serenaslens.com and the public Serena Knox Photography
// Facebook page. Items marked CONFIRM are placeholders Serena should verify before launch.

export const profile = {
  name: 'Serena Knox',
  studio: "Serena's Lens",
  location: 'Warner Robins, Georgia',
  region: 'Middle Georgia',
  tagline: "Preserving life's beautiful moments with heart.",
  // CONFIRM: no email is listed on the current site.
  email: 'hello@serenaslens.com',
  instagram: {
    handle: '@throughserenaslens',
    url: 'https://www.instagram.com/throughserenaslens',
  },
  facebook: {
    handle: 'Serena Knox Photography',
    url: 'https://www.facebook.com/p/Serena-Knox-Photography-61578218284915/',
  },
  strangerSessionUrl:
    'https://gformsapp.com/f/1uoKcRw14f60C9h-8MO3BTvJXTfNBODVmwNXJ3Vyydlk/en/',
  rating: { percent: 100, count: 10, source: 'Facebook' },
};

export const navLinks = [
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const bio = [
  "Serena's Lens is photography that speaks to the heart. Based in Warner Robins and working across Middle Georgia, Serena Knox photographs individuals, families and the people they love — senior milestones, engagements, growing families and the quiet in-between moments.",
  'Every session is built around your story. Whether it is a family reunion, a classic portrait or a styled editorial, the aim is the same: images that feel genuine and warm, and that hold the essence of how the day actually felt.',
];

export const milestones = [
  { year: '2026', title: 'Pay-what-you-can Christmas Minis', detail: 'Studio sessions · Bonaire, GA' },
  { year: '2026', title: 'Senior Sessions — Class of 2027', detail: 'Commitment & graduation portraits' },
  { year: 'Ongoing', title: 'Stranger Sessions', detail: 'Open application for styled creative portraits' },
  { year: 'Ongoing', title: '100% recommended', detail: '10 client reviews on Facebook' },
];

export const services = [
  {
    id: 'editorial',
    index: '01',
    title: 'Editorial & Fashion',
    lede: 'Styled, story-led sessions with a magazine sensibility — from Stranger Sessions to senior editorials.',
    deliverables: [
      'Creative direction & mood board',
      'Up to 2 looks / locations',
      '40+ hand-edited images',
      'Editorial collage layouts',
      'Private online gallery',
    ],
    shootType: 'Editorial / Stranger Session',
  },
  {
    id: 'commercial',
    index: '02',
    title: 'Brand & Commercial',
    lede: 'Headshots, small-business storytelling and product imagery that looks as considered as your brand.',
    deliverables: [
      'Pre-shoot brand consult',
      'Headshots & lifestyle scenes',
      'Web + print ready exports',
      'Commercial usage licence',
      '72-hour sneak peek',
    ],
    shootType: 'Brand & Commercial',
  },
  {
    id: 'portraits',
    index: '03',
    title: 'Private Portraits',
    lede: 'Families, couples, maternity, newborns and seniors — natural poses, candid moments, soft light.',
    deliverables: [
      'Location scouting in Middle Georgia',
      'Gentle, guided posing',
      '30–60 edited images',
      'Print release',
      'Heirloom print options',
    ],
    shootType: 'Portrait / Family',
  },
];

export const shootTypes = [
  'Senior Session',
  'Portrait / Family',
  'Couples & Engagement',
  'Maternity & Newborn',
  'Event',
  'Editorial / Stranger Session',
  'Brand & Commercial',
  'Custom Session',
];

// Gist of the reviews shown on serenaslens.com. CONFIRM: paste each client's exact wording.
export const testimonials = [
  {
    quote:
      'I was new to professional photography and Serena guided and supported me through every step. I am so grateful for her talent.',
    name: 'Robert Phillman',
    credit: 'Portrait session',
  },
  {
    quote:
      'Serena is kind, easy to talk to, and so natural and fun to work with. She has a real eye for lighting, focus and posing.',
    name: 'Kinsley Fulgham',
    credit: 'Senior session',
  },
  {
    quote: 'She listened to my vision and delivered stunning photos that I will treasure.',
    name: 'Lucas Evans',
    credit: 'Custom session',
  },
];
