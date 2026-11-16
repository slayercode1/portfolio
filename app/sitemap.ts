import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/constants'
import { CONTENT_UPDATED_ON } from '@/lib/seo'

// Dates réelles de modification du contenu : la date du build ferait croire à des mises à jour qui n'existent pas.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified: CONTENT_UPDATED_ON.home },
    { url: `${SITE_URL}/mentions-legales`, lastModified: CONTENT_UPDATED_ON.legalNotice },
    { url: `${SITE_URL}/politique-de-confidentialite`, lastModified: CONTENT_UPDATED_ON.privacyPolicy },
  ]
}
