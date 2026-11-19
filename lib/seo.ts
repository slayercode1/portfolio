import type { Metadata } from 'next'
import site from '@/content/site.json'

const TITLE_SUFFIX = ' | Yann Clain'

export const TITLE_TEMPLATE = `%s${TITLE_SUFFIX}`
export const HOME_TITLE = 'Yann Clain | Développeur web & mobile freelance'
// Description de référence du site : meta description, JSON-LD et manifest la partagent pour décrire la même entité.
export const SITE_DESCRIPTION = "Yann Clain, développeur web et mobile freelance en France, à distance : applications métier, apps mobiles et outils de bureau, du cadrage à la maintenance."
export const SHARE_DESCRIPTION = "Je développe des applications web et mobiles pour vos processus métier, du cadrage à la mise en production."

export const OG_IMAGE_ALT = `${site.fr.hero.name} — ${site.fr.hero.statement}`
export const OG_IMAGE_SIZE = { width: 1200, height: 630 }

const SHARED_OPEN_GRAPH = {
  siteName: 'Portfolio de Yann Clain',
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
// À mettre à jour à chaque modification du texte de la page, reformulation comprise, et seulement dans ce cas.
export const CONTENT_UPDATED_ON = {
  home: '2026-11-19',
  legalNotice: '2026-11-19',
  privacyPolicy: '2026-11-19',
} as const
