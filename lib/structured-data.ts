import { CONTACT_EMAIL, SITE_URL } from '@/lib/constants'
import { HOME_TITLE, SITE_DESCRIPTION } from '@/lib/seo'

const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`

// Sous-ensemble de site.json utilisé par les données structurées.
export interface StructuredDataContent {
  fr: {
    hero: { name: string }
    about: { certifications: ReadonlyArray<{ title: string }> }
    services: { items: ReadonlyArray<{ title: string; description: string }> }
  }
  technologies: ReadonlyArray<string>
  socials: ReadonlyArray<{ url: string }>
}

// Généré depuis site.json pour rester identique au contenu visible de la page.
export function buildStructuredData(content: StructuredDataContent) {
  const { hero, about, services } = content.fr

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: hero.name,
        url: SITE_URL,
        jobTitle: 'Développeur web et mobile freelance',
        description: SITE_DESCRIPTION,
        email: `mailto:${CONTACT_EMAIL}`,
        knowsAbout: content.technologies,
        hasCredential: about.certifications.map((certification) => ({
          '@type': 'EducationalOccupationalCredential',
          name: certification.title,
        })),
        makesOffer: services.items.map((service) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: service.title,
            description: service.description,
            areaServed: { '@type': 'Country', name: 'France' },
          },
        })),
        sameAs: content.socials.map((social) => social.url),
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: SITE_URL,
        name: hero.name,
        description: SITE_DESCRIPTION,
        inLanguage: 'fr-FR',
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#profile`,
        url: SITE_URL,
        name: HOME_TITLE,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: { '@id': PERSON_ID },
      },
    ],
  }
}

// Échappe « < » pour qu'aucun texte du contenu ne puisse fermer la balise script.
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
