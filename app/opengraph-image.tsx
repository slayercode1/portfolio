import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import site from '@/content/site.json'
import { OG_IMAGE_ALT, OG_IMAGE_SIZE } from '@/lib/seo'
import { DARK_THEME_COLORS } from '@/lib/theme-colors'

export const alt = OG_IMAGE_ALT
export const size = OG_IMAGE_SIZE
export const contentType = 'image/png'

// Valeurs du thème sombre de app/globals.css (Satori ne lit pas les variables CSS).
const colors = {
  background: DARK_THEME_COLORS.background,
  foreground: DARK_THEME_COLORS.foreground,
  muted: DARK_THEME_COLORS.mutedForeground,
  border: DARK_THEME_COLORS.border,
  highlight: DARK_THEME_COLORS.highlight,
}

const fontsDirectory = join(process.cwd(), 'node_modules/geist/dist/fonts')
const [geistSemiBold, geistMonoSemiBold] = await Promise.all([
  readFile(join(fontsDirectory, 'geist-sans/Geist-SemiBold.ttf')),
  readFile(join(fontsDirectory, 'geist-mono/GeistMono-SemiBold.ttf')),
])

// Satori mesure les mots de Geist plus larges qu'il ne les dessine, d'où des espaces irréguliers :
// une lettre seule est mesurée telle qu'elle est dessinée, et l'écart entre mots devient fixe.
function EvenlySpacedText({ text, wordGap }: { text: string; wordGap: string }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: wordGap }}>
      {text.split(' ').map((word, wordIndex) => (
        <div key={wordIndex} style={{ display: 'flex' }}>
          {[...word].map((letter, letterIndex) => (
            <span key={letterIndex}>{letter}</span>
          ))}
        </div>
      ))}
    </div>
  )
}

export default function OpenGraphImage() {
  const { hero } = site.fr

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: colors.background,
          fontFamily: 'Geist',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: colors.foreground,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
            }}
          >
            <span style={{ fontFamily: 'Geist Mono', fontSize: 25, color: colors.background, letterSpacing: -1 }}>yc</span>
            <span style={{ width: 10, height: 5, borderRadius: 1, background: colors.highlight, marginTop: 12 }} />
          </div>
          <div style={{ display: 'flex', fontSize: 30, color: colors.foreground }}>
            <EvenlySpacedText text={hero.name} wordGap="0.25em" />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div style={{ display: 'flex', fontSize: 72, lineHeight: 1.02, color: colors.foreground, maxWidth: 1000 }}>
            <EvenlySpacedText text={hero.statement} wordGap="0.22em" />
          </div>
          <div style={{ display: 'flex', fontSize: 30, color: colors.muted }}>
            <EvenlySpacedText text={hero.title} wordGap="0.25em" />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: `1px solid ${colors.border}`,
            paddingTop: 28,
            fontFamily: 'Geist Mono',
            fontSize: 22,
            color: colors.muted,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ width: 10, height: 10, borderRadius: 5, background: colors.highlight }} />
            {hero.availability}
          </span>
          <span>yann-dev.fr</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Geist', data: geistSemiBold, style: 'normal', weight: 600 },
        { name: 'Geist Mono', data: geistMonoSemiBold, style: 'normal', weight: 600 },
      ],
    }
  )
}
