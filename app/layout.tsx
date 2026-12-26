import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import { MedievalSharp, Cormorant_Garamond, La_Belle_Aurore } from 'next/font/google';
import './globals.css';

const medievalSharp = MedievalSharp({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-medieval',
  display: 'swap',
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-literary',
  display: 'swap',
});

const laBelleAurore = La_Belle_Aurore({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-riddle-cursive',
  display: 'swap',
});

const siteUrl = 'https://www.elysium2k27.tech/';
const siteTitle = 'Elysium 2027 | CGU Literary Festival';
const siteDescription =
  'Elysium 2027 is the literary festival organized by CGU Literary Club at C. V. Raman Global University, Odisha, on 15–16 January 2027.';

const siteIdentity = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': siteUrl + '#website',
      url: siteUrl,
      name: 'Elysium 2027',
      alternateName: 'Elysium',
      description: siteDescription,
      publisher: { '@id': siteUrl + '#organizer' },
    },
    {
      '@type': 'Organization',
      '@id': siteUrl + '#organizer',
      name: 'CGU Literary Club',
      parentOrganization: {
        '@type': 'CollegeOrUniversity',
        name: 'C. V. Raman Global University',
      },
    },
    {
      '@type': 'WebPage',
      '@id': siteUrl + '#webpage',
      url: siteUrl,
      name: siteTitle,
      description: siteDescription,
      isPartOf: { '@id': siteUrl + '#website' },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: '/' },
  title: siteTitle,
  description: siteDescription,
  icons: {
    icon: [
      {
        url: '/assets/webp/literary-club-crest.webp',
        type: 'image/webp',
      },
    ],
    shortcut: '/assets/webp/literary-club-crest.webp',
    apple: '/assets/webp/literary-club-crest.webp',
  },
  openGraph: {
    url: siteUrl,
    siteName: 'Elysium 2027',
    title: siteTitle,
    description: siteDescription,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#040d0e',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${medievalSharp.variable} ${cormorantGaramond.variable} ${laBelleAurore.variable} bg-[#040d0e] text-[#e2eceb]`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteIdentity).replace(/</g, '\\u003c') }}
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=La+Belle+Aurore&family=MedievalSharp&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-dvh bg-[#040d0e] text-[#e2eceb] antialiased selection:bg-[#2a5c5c]/60 selection:text-[#f0f7f6] overflow-x-clip font-[family-name:var(--font-literary)]"
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
