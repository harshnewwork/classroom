import { EDUCATOR_TYPES, PACKAGES } from '../data/pricing';

/**
 * Mentors Studio — Centralised Site & SEO Configuration
 *
 * All domain, phone, WhatsApp, email, and address tokens are managed here as a
 * single source of truth. When real credentials/domains are finalised, changing
 * them here will automatically propagate across all meta tags, schema markup,
 * canonical links, sitemaps, and contact UI.
 */

export const siteConfig = {
  domain: 'www.mentorsstudio.co.in',
  siteUrl: 'https://www.mentorsstudio.co.in',
  name: 'Mentors Studio',
  alternateName: 'Mentors Studio by The Vensej',
  brandLine: 'by The Vensej',
  tagline: 'You Bring the Knowledge. We Provide the Space.',
  brandTagline: 'Learn · Create · Grow',
  description:
    'Furnished, managed classroom and teaching space rental for educators in Gurugram. 6 air-conditioned cabins and 4 open areas from 4 to 26 seats at Vensej Mall, Sector 57, Golf Course Extension Road, Gurugram. Pay per seat, flexible monthly packages.',

  // NAP (Name, Address, Phone) & Contact
  contact: {
    phone: '+91 99900 35859',
    phoneDisplay: '+91 99900 35859',
    whatsapp: '919990035859',
    whatsappDisplay: '+91 99900 35859',
    email: 'info@mentorsstudio.co.in',
    address: {
      floorUnit: 'Unit 204, Second Floor',
      mallName: 'Vensej Mall',
      display: 'Vensej Mall, Sector 57, Golf Course Extension Road, Gurugram',
      street: 'Unit 204, Second Floor, Vensej Mall, Sector 57, Golf Course Extension Road, Gurugram',
      locality: 'Sector 57, Golf Course Extension Road',
      city: 'Gurugram',
      region: 'Haryana',
      postalCode: '122003',
      country: 'IN',
      countryName: 'India',
    },
    geo: {
      latitude: '28.4239',
      longitude: '77.0827',
    },
    mapsUrl: 'https://maps.google.com/?q=Vensej+Mall+Sector+57+Golf+Course+Extension+Road+Gurugram',
    operatingHours: 'Monday–Saturday, 10:00 am – 8:45 pm',
    sundayHours: 'Three Sundays a month by prior manager arrangement',
  },

  // Social & GBP Links
  social: {
    googleBusinessProfile: '[GOOGLE_BUSINESS_PROFILE_URL]',
    instagram: 'https://www.instagram.com/mentorsstudioofficial/',
    facebook: 'https://www.facebook.com/people/Mentors-Studio/61594246713097/',
    youtube: 'https://www.youtube.com/@Mentors_Studio_by_the_vensej',
  },

  // Default sharing assets
  ogImage: '/images/spaces/office-corridor.webp',

  // Programmatic pricing references
  rates: {
    adultPerSession: EDUCATOR_TYPES.find((e) => e.id === 'adult')?.baseRate ?? 250,
    schoolPerSession: EDUCATOR_TYPES.find((e) => e.id === 'school')?.baseRate ?? 200,
  },
  packages: PACKAGES,
};

