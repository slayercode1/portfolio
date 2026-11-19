import type { Metadata } from 'next'
import { LegalPage, LegalSection } from '@/components/legal/legal-page'
import { CONTACT_EMAIL } from '@/lib/constants'
import { CONTENT_UPDATED_ON, pageMetadata } from '@/lib/seo'

const TITLE = 'Politique de confidentialité'

export const metadata: Metadata = pageMetadata({
  path: '/politique-de-confidentialite',
  title: TITLE,
  description: 'Quelles données le portfolio yann-dev.fr traite, pourquoi, et comment exercer vos droits.',
})

export default function PolitiqueDeConfidentialitePage() {
  return (
    <LegalPage
      eyebrow="Vie privée"
      title={TITLE}
      description="Ce portfolio est conçu pour fonctionner avec un minimum de données et sans suivi publicitaire."
      updatedOn={CONTENT_UPDATED_ON.privacyPolicy}
    >
      <LegalSection title="1. Responsable du site">
        <p>
          Yann Clain est responsable du site <strong className="font-semibold text-foreground">yann-dev.fr</strong>.
          Pour toute question relative à la confidentialité, vous pouvez écrire à{' '}
          <a className="font-medium text-foreground underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>.
        </p>
      </LegalSection>

      <LegalSection title="2. Aucune collecte par formulaire">
        <p>
          Le site ne comporte aucun formulaire de contact, espace personnel ou compte utilisateur. Il
          n’enregistre donc ni nom, ni numéro de téléphone, ni message dans une base de données.
        </p>
        <p>
          L’adresse e-mail de Yann Clain est affichée sur le site : un clic l’ouvre dans votre messagerie
          et elle peut aussi être copiée. Le message que vous envoyez ensuite part de votre propre
          messagerie, en dehors du site, et ne contient que les informations que vous choisissez d’y mettre.
        </p>
      </LegalSection>

      <LegalSection title="3. Mesure d’audience et publicité">
        <p>
          Aucun outil de mesure d’audience, pixel publicitaire, profilage ou dispositif de suivi entre sites
          n’est intégré au portfolio.
        </p>
      </LegalSection>

      <LegalSection title="4. Stockage local et cookies">
        <p>
          Le site mémorise uniquement la préférence de thème clair ou sombre dans le stockage local du
          navigateur, sous la clé <code className="rounded bg-muted px-1.5 py-0.5 text-sm text-foreground">portfolio-theme</code>.
          Cette préférence reste sur votre appareil et peut être supprimée depuis les réglages du navigateur.
        </p>
        <p>Aucun cookie publicitaire ou de mesure d’audience n’est déposé par le site.</p>
        <p>
          Cloudflare, qui protège et accélère le site, peut ajouter à la page des scripts techniques selon
          sa configuration : optimisation du chargement des scripts, protection de l’adresse e-mail contre
          les robots, détection des robots. Il peut aussi déposer des cookies techniques strictement
          nécessaires à la sécurité, par exemple{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 text-sm text-foreground">__cf_bm</code> ou{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 text-sm text-foreground">cf_clearance</code>. Ces
          scripts et cookies ne servent ni à la publicité ni à la mesure d’audience.
        </p>
      </LegalSection>

      <LegalSection title="5. Données techniques nécessaires">
        <p>
          Comme tout service web, le serveur d’hébergement et le réseau de diffusion Cloudflare peuvent
          traiter temporairement des données techniques telles que l’adresse IP, la date de la requête, la
          page demandée et le type de navigateur. Elles servent à acheminer les pages, sécuriser le service et
          diagnostiquer les erreurs.
        </p>
        <p>
          Les journaux techniques sont conservés le temps nécessaire à la sécurité et au bon fonctionnement
          du site, au plus 12 mois.
        </p>
        <p>
          Ce traitement repose sur l’intérêt légitime de l’éditeur à assurer le fonctionnement et la sécurité
          du site (article 6, paragraphe 1, point f, du RGPD).
        </p>
        <p>
          Cloudflare, Inc. est établie aux États-Unis. Les transferts de données vers ce prestataire sont
          encadrés par le cadre de protection des données UE–États-Unis (Data Privacy Framework), auquel
          Cloudflare a adhéré, ainsi que par les clauses contractuelles types de la Commission européenne.
        </p>
        <p>
          Les vidéos de projets sont hébergées directement sur yann-dev.fr. Leur lecture ne déclenche pas de
          connexion à une plateforme vidéo tierce.
        </p>
      </LegalSection>

      <LegalSection title="6. Liens vers des services externes">
        <p>
          Les liens vers les projets et les réseaux sociaux ne transmettent d’informations à ces services
          qu’après votre clic. Une fois sur leur site, c’est leur propre politique de confidentialité qui
          s’applique.
        </p>
      </LegalSection>

      <LegalSection title="7. Vos droits">
        <p>
          Vous pouvez demander l’accès, la rectification, l’effacement, la limitation ou l’opposition pour les
          données personnelles qui seraient détenues à votre sujet, lorsque ces droits sont applicables. Les
          demandes peuvent être adressées à{' '}
          <a className="font-medium text-foreground underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>.
        </p>
        <p>
          Vous pouvez également introduire une réclamation auprès de la{' '}
          <a
            className="font-medium text-foreground underline underline-offset-4"
            href="https://www.cnil.fr"
            target="_blank"
            rel="noopener noreferrer"
          >
            CNIL
          </a>.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
