import { describe, expect, test } from 'bun:test'
import { HOME_TITLE, OG_IMAGE_SIZE, SHARE_DESCRIPTION, pageMetadata } from '@/lib/seo'

describe('pageMetadata', () => {
  test('prend le chemin comme URL canonique et URL Open Graph', () => {
    const metadata = pageMetadata({ path: '/mentions-legales', title: 'Mentions légales' })

    expect(metadata.alternates?.canonical).toBe('/mentions-legales')
    expect(metadata.openGraph?.url).toBe('/mentions-legales')
  })

  test('reprend l’image /opengraph-image dans Open Graph', () => {
    const metadata = pageMetadata({ path: '/' })

    expect(metadata.openGraph?.images).toContainEqual(expect.objectContaining({ url: '/opengraph-image', ...OG_IMAGE_SIZE }))
  })

  test('suffixe le titre de partage quand la page a un titre', () => {
    const metadata = pageMetadata({ path: '/mentions-legales', title: 'Mentions légales', description: 'Éditeur du site' })

    expect(metadata.title).toBe('Mentions légales')
    expect(metadata.description).toBe('Éditeur du site')
    expect(metadata.openGraph?.title).toBe('Mentions légales | Yann Clain')
    expect(metadata.twitter?.title).toBe('Mentions légales | Yann Clain')
    expect(metadata.openGraph?.description).toBe('Éditeur du site')
  })

  test('reprend le titre de l’accueil quand la page n’a pas de titre', () => {
    const metadata = pageMetadata({ path: '/' })

    expect(metadata).not.toHaveProperty('title')
    expect(metadata).not.toHaveProperty('description')
    expect(metadata.openGraph?.title).toBe(HOME_TITLE)
    expect(metadata.twitter?.title).toBe(HOME_TITLE)
    expect(metadata.openGraph?.description).toBe(SHARE_DESCRIPTION)
  })
})
