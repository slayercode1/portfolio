import type { Metadata } from 'next'
import { LegalPage, LegalSection } from '@/components/legal/legal-page'
import { CONTACT_EMAIL, LEGAL_PUBLISHER } from '@/lib/constants'
import { CONTENT_UPDATED_ON, pageMetadata } from '@/lib/seo'

const TITLE = 'Mentions légales'

export const metadata: Metadata = pageMetadata({
  path: '/mentions-legales',
  title: TITLE,
  description: 'Éditeur, hébergement, propriété intellectuelle et responsabilité du site yann-dev.fr.',
})

export default function MentionsLegalesPage() {
  return (
    <LegalPage
      eyebrow="Informations légales"
      title={TITLE}
      description="Qui édite ce portfolio, où il est hébergé et dans quelles conditions vous pouvez l’utiliser."
      updatedOn={CONTENT_UPDATED_ON.legalNotice}
    >
      <LegalSection title="1. Éditeur du site">
        <p>
          Le site <strong className="font-semibold text-foreground">yann-dev.fr</strong> est un portfolio
          professionnel édité par Yann Clain, {LEGAL_PUBLISHER.legalForm.toLowerCase()}.
        </p>
        <p>SIRET : {LEGAL_PUBLISHER.siret}</p>
        <p>Adresse : {LEGAL_PUBLISHER.address}</p>
        <p>
          Téléphone :{' '}
          <a className="font-medium text-foreground underline underline-offset-4" href={LEGAL_PUBLISHER.phoneHref}>
            {LEGAL_PUBLISHER.phone}
          </a>
        </p>
        <p>
          E-mail :{' '}
          <a className="font-medium text-foreground underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
      </LegalSection>

      <LegalSection title="2. Responsable de la publication">
        <p>
          Yann Clain est responsable de la publication et peut être contacté à l’adresse indiquée ci-dessus.
        </p>
      </LegalSection>

      <LegalSection title="3. Hébergement et diffusion">
        <p>
          Le site est déployé sur un serveur privé virtuel chez OVH SAS, 2 rue Kellermann,
          59100 Roubaix, France — téléphone : +33 9 72 10 10 07.
        </p>
        <p>
          Le trafic public transite par le réseau Cloudflare afin d’améliorer la disponibilité, les
          performances et la protection du site.
        </p>
      </LegalSection>

      <LegalSection title="4. Propriété intellectuelle">
        <p>
          Sauf mention contraire, les textes, la présentation, les créations graphiques et le code propres
          à ce portfolio sont réalisés par Yann Clain. Les marques, interfaces et contenus relatifs aux
          projets présentés restent la propriété de leurs titulaires respectifs.
        </p>
        <p>
          Toute reproduction ou adaptation substantielle nécessite une autorisation préalable, sous réserve
          des exceptions prévues par la loi et des licences éventuellement associées aux ressources tierces.
        </p>
      </LegalSection>

      <LegalSection title="5. Liens externes et responsabilité">
        <p>
          Ce portfolio renvoie vers des sites et des dépôts externes. Yann Clain ne contrôle ni leur
          disponibilité ni leur contenu. Les informations publiées sur ce site sont fournies à titre de
          présentation et peuvent évoluer.
        </p>
      </LegalSection>

      <LegalSection title="6. Droit applicable">
        <p>Les présentes mentions légales sont soumises au droit français.</p>
      </LegalSection>
    </LegalPage>
  )
}
