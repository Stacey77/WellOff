import type { Metadata, Viewport } from 'next'
import PwaRegister from '@/components/pwa/PwaRegister'
import './globals.css'

export const metadata: Metadata = {
  title: 'WellOff — AI Real Estate Ops',
  description: 'The most powerful AI-driven real estate operations platform. Powered by TON, ARIA, DEVX, TERRA, CAPITA, and NOVA.',
  applicationName: 'WellOff',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'WellOff',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#080d1a' },
    { media: '(prefers-color-scheme: dark)', color: '#080d1a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="animated-bg min-h-screen">
        {children}
        <PwaRegister />
      </body>
    </html>
  )
}
