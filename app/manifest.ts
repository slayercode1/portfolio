import type { MetadataRoute } from 'next'
import { HOME_TITLE, SITE_DESCRIPTION } from '@/lib/seo'
import { DARK_THEME_COLORS } from '@/lib/theme-colors'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: HOME_TITLE,
    short_name: 'Yann Clain',
    description: SITE_DESCRIPTION,
    start_url: '/',
    display: 'standalone',
    background_color: DARK_THEME_COLORS.background,
    theme_color: DARK_THEME_COLORS.background,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/favicon.png', sizes: '1024x1024', type: 'image/png' },
    ],
  }
}
