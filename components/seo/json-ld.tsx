import site from '@/content/site.json'
import { buildStructuredData, serializeJsonLd } from '@/lib/structured-data'

export function JsonLd() {
  const json = serializeJsonLd(buildStructuredData(site))

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
