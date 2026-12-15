import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { Providers } from '@/components/Providers';

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://memida.xyz';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'Glitch Atlas',
    template: '%s | Glitch Atlas',
  },
  description: 'Discover, document and verify game glitches on Solana.',
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png' }],
    apple: [{ url: '/icon.png', type: 'image/png' }],
    shortcut: ['/icon.png'],
  },
  openGraph: {
    title: 'Glitch Atlas',
    description: 'Discover, document and verify game glitches on Solana.',
    url: appUrl,
    siteName: 'Glitch Atlas',
    images: [
      {
        url: `${appUrl}/og.png`,
        width: 1200,
        height: 630,
        alt: 'Glitch Atlas',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Glitch Atlas',
    description: 'Discover, document and verify game glitches on Solana.',
    images: [`${appUrl}/og.png`],
  },
  verification: {
    google: '-OYHm4HHiEAQivWnfq5fF1Shm_Lks1Do7JyNgbMsNV8',
  },
  other: {
    'base:app_id': '693b320ce6be54f5ed71d6a6',
    'fc:miniapp': JSON.stringify({
      version: 'next',
      imageUrl: `${appUrl}/og.png`,
      button: {
        title: 'Launch Glitch Atlas',
        action: {
          type: 'launch_miniapp',
          name: 'Glitch Atlas',
          url: appUrl,
          splashImageUrl: `${appUrl}/splash.png`,
          splashBackgroundColor: '#121212',
        },
      },
    }),
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Script async src="https://www.googletagmanager.com/gtag/js?id=G-MVRPXCL3EN" />
        <Script id="ga-setup" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-MVRPXCL3EN');
          `}
        </Script>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
