import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'DJ Buddy - AI Music Creation Companion',
    template: '%s | DJ Buddy',
  },
  description: 'Learn to create electronic music with your AI-powered teaching assistant. Step-by-step guidance through drums, bass, melody, and more.',
  keywords: ['music', 'AI', 'education', 'electronic music', 'DJ', 'production', 'beats', 'synthesizer'],
  authors: [{ name: 'DJ Buddy Team' }],
  creator: 'DJ Buddy',
  publisher: 'DJ Buddy',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://djbuddy.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://djbuddy.app',
    title: 'DJ Buddy - AI Music Creation Companion',
    description: 'Learn to create electronic music with your AI-powered teaching assistant.',
    siteName: 'DJ Buddy',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DJ Buddy - AI Music Creation Companion',
    description: 'Learn to create electronic music with your AI-powered teaching assistant.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1a1a' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} antialiased bg-gray-50 text-gray-900 min-h-screen`}>
        <div id="root">
          {children}
        </div>
      </body>
    </html>
  );
}