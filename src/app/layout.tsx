import * as React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Sales OS Lean - Lava-a-Vapor Eco',
    template: '%s | Sales OS Lean',
  },
  description: 'Sistema de vendas enxuto para lava-a-vapor ecológico - WhatsApp, Pipeline, IA e Call Intelligence',
  keywords: ['vendas', 'whatsapp', 'pipeline', 'crm', 'lava-a-vapor', 'chapeco'],
  authors: [{ name: 'Sales OS Lean' }],
  creator: 'Sales OS Lean',
  publisher: 'Sales OS Lean',
  robots: 'noindex, nofollow',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://sales-os-lean.vercel.app',
    title: 'Sales OS Lean',
    description: 'Sistema de vendas enxuto para lava-a-vapor ecológico',
    siteName: 'Sales OS Lean',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sales OS Lean',
    description: 'Sistema de vendas enxuto para lava-a-vapor ecológico',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
