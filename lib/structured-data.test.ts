import { describe, expect, test } from 'bun:test'
import site from '@/content/site.json'
import { buildStructuredData, serializeJsonLd, type StructuredDataContent } from '@/lib/structured-data'

const HOSTILE_TEXT = '</script><script>alert(1)</script>'

const hostileContent: StructuredDataContent = {
  fr: {
    hero: { name: `Nom ${HOSTILE_TEXT}` },
    about: { certifications: [{ title: `Titre ${HOSTILE_TEXT}` }] },
    services: { items: [{ title: 'Service', description: `Description ${HOSTILE_TEXT}` }] },
  },
  technologies: [HOSTILE_TEXT],
  socials: [{ url: `https://exemple.fr/${HOSTILE_TEXT}` }],
}

function graphTypes(content: StructuredDataContent) {
  return buildStructuredData(content)['@graph'].map((node) => node['@type'])
}

describe('buildStructuredData', () => {
  test('décrit Person, WebSite et ProfilePage dans le @graph', () => {
    expect(graphTypes(site)).toEqual(['Person', 'WebSite', 'ProfilePage'])
  })
})

describe('serializeJsonLd', () => {
  test('ne laisse jamais « </ » dans la sortie, même si une donnée en contient', () => {
    const json = serializeJsonLd(buildStructuredData(hostileContent))

    expect(json).not.toContain('</')
    expect(json).not.toContain('<')
  })

  test('reste un JSON qui restitue les données d’origine', () => {
    const data = buildStructuredData(hostileContent)

    expect(JSON.parse(serializeJsonLd(data))).toEqual(data)
  })

  test('ne contient pas « </ » avec le contenu réel du site', () => {
    expect(serializeJsonLd(buildStructuredData(site))).not.toContain('</')
  })
})
