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

export const metadata: Metadata = {
  title: 'Elysium — Literary Club',
  description:
    'Atmospheric WebGL and GSAP scroll experience for the Literary Club featuring the Alohomora portal and Elysium reveal.',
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
    title: 'Elysium — Literary Club',
    description:
      'Atmospheric WebGL and GSAP scroll experience for the Literary Club featuring the Alohomora portal and Elysium reveal.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Elysium — Literary Club',
    description:
      'Atmospheric WebGL and GSAP scroll experience for the Literary Club featuring the Alohomora portal and Elysium reveal.',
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
      <body
        suppressHydrationWarning
        className="min-h-dvh bg-[#040d0e] text-[#e2eceb] antialiased selection:bg-[#2a5c5c]/60 selection:text-[#f0f7f6] overflow-x-clip font-[family-name:var(--font-literary)]"
      >
        {children}
      </body>
    </html>
  );
}
