import Link from 'next/link'
import { AmbientScene } from '@/components/visuals/ambient-scene'
import { Logo } from '@/components/ui/logo'

// Années couvertes par le copyright, de la création du site (2024) à aujourd'hui. À mettre à jour chaque année.
const COPYRIGHT_YEARS = '2024–2026'

export function Footer() {
  return (
    <footer className="relative mx-4 mb-4 mt-20 overflow-hidden rounded-2xl bg-surface sm:mx-6 sm:mb-6 sm:mt-28">
      <AmbientScene
        variant="footer"
        className="absolute -bottom-20 right-[8%] hidden h-56 w-56 opacity-30 sm:h-64 sm:w-64 md:block"
      />
      <div className="section-shell relative z-10 flex flex-col gap-10 py-14 sm:flex-row sm:items-end sm:justify-between sm:py-16">
        <div>
          <Link href="/" className="pressable inline-flex" aria-label="Yann Clain, accueil">
            <Logo />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
            Des interfaces claires, pensées pour durer.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            © {COPYRIGHT_YEARS} Yann Clain. Tous droits réservés.
          </p>
        </div>

        <div className="flex max-w-lg flex-wrap gap-x-5 gap-y-3 text-sm text-muted-foreground sm:justify-end">
          <Link href="/mentions-legales" className="pressable hover:text-primary">
            Mentions légales
          </Link>
          <Link href="/politique-de-confidentialite" className="pressable hover:text-primary">
            Politique de confidentialité
          </Link>
        </div>
      </div>
    </footer>
  )
}
