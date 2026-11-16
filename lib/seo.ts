import type { Metadata } from 'next'
import site from '@/content/site.json'

const TITLE_SUFFIX = ' | Yann Clain'

export const TITLE_TEMPLATE = `%s${TITLE_SUFFIX}`
export const HOME_TITLE = 'Yann Clain | Développeur web & mobile freelance'
// Description de référence du site : meta description, JSON-LD et manifest la partagent pour décrire la même entité.
export const SITE_DESCRIPTION = "Yann Clain, développeur web et mobile freelance en France : applications métier, mobiles et outils de bureau sur mesure, du cadrage à la mise en production."
export const SHARE_DESCRIPTION = "Je transforme les processus complexes en applications web et mobile simples, rapides et faciles à maintenir."

export const OG_IMAGE_ALT = `${site.fr.hero.name} — ${site.fr.hero.statement}`
export const OG_IMAGE_SIZE = { width: 1200, height: 630 }

const SHARED_OPEN_GRAPH = {
  siteName: 'Yann Clain Portfolio',
  type: 'website',
  locale: 'fr_FR',
  // Image générée par app/opengraph-image.tsx ; à répéter car une page qui définit openGraph perd celle du segment racine.
  images: [{ url: '/opengraph-image', ...OG_IMAGE_SIZE, alt: OG_IMAGE_ALT }],
} satisfies Metadata['openGraph']

const SHARED_TWITTER = {
  card: 'summary_large_image',
  creator: '@YannLeDev',
  site: '@YannLeDev',
} satisfies Metadata['twitter']

export const DEFAULT_OPEN_GRAPH: Metadata['openGraph'] = { ...SHARED_OPEN_GRAPH, title: HOME_TITLE, description: SHARE_DESCRIPTION }
export const DEFAULT_TWITTER: Metadata['twitter'] = { ...SHARED_TWITTER, title: HOME_TITLE, description: SHARE_DESCRIPTION }

interface PageMetadataOptions {
  path: string
  // Titre court, suffixé comme le template du layout ; absent, la page reprend le titre de l'accueil.
  title?: string
  description?: string
}

// Next remplace les objets openGraph et twitter entiers d'un segment à l'autre : chaque page repart de la base commune.
export function pageMetadata({ path, title, description }: PageMetadataOptions): Metadata {
  const shareTitle = title ? `${title}${TITLE_SUFFIX}` : HOME_TITLE
  const shareDescription = description ?? SHARE_DESCRIPTION

  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    openGraph: { ...SHARED_OPEN_GRAPH, title: shareTitle, description: shareDescription, url: path },
    twitter: { ...SHARED_TWITTER, title: shareTitle, description: shareDescription },
  }
}

// Dates de dernière modification réelle du contenu, partagées par le sitemap et les pages légales.
// À mettre à jour uniquement quand le texte de la page change.
export const CONTENT_UPDATED_ON = {
  home: '2026-11-16',
  legalNotice: '2026-08-08',
  privacyPolicy: '2026-10-28',
} as const
