import type { Metadata } from 'next'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import { ThemeProvider } from '@/components/layout/theme-provider'
import { NavigationWrapper } from '@/components/layout/navigation-wrapper'
import { Footer } from '@/components/layout/footer'
import { Toaster } from '@/components/ui/sonner'
import { SITE_URL } from '@/lib/constants'
import { DARK_THEME_COLORS, LIGHT_THEME_COLORS } from '@/lib/theme-colors'
import { DEFAULT_OPEN_GRAPH, DEFAULT_TWITTER, HOME_TITLE, SITE_DESCRIPTION, TITLE_TEMPLATE } from '@/lib/seo'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: TITLE_TEMPLATE,
  },
  description: SITE_DESCRIPTION,
  keywords: ['développeur web et mobile freelance', 'applications métier', 'développeur React Native', 'Expo', 'Tauri', 'Rust', 'React', 'Next.js', 'TypeScript', 'Node.js', 'mission à distance', 'France', 'Yann Clain'],
  authors: [{ name: 'Yann Clain', url: SITE_URL }],
  creator: 'Yann Clain',
  openGraph: DEFAULT_OPEN_GRAPH,
  twitter: DEFAULT_TWITTER,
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
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable} scroll-smooth`}>
      <head>
        <link rel="icon" type="image/png" sizes="32x32" href="/icon-32.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content={LIGHT_THEME_COLORS.background} media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content={DARK_THEME_COLORS.background} media="(prefers-color-scheme: dark)" />
      </head>
      <body className="min-h-screen bg-background antialiased">
        <ThemeProvider defaultTheme="dark" storageKey="portfolio-theme">
          <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md">
            Aller au contenu principal
          </a>
          <div className="relative flex min-h-screen flex-col">
            <NavigationWrapper />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
