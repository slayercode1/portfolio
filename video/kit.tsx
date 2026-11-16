// Boîte à outils partagée des vidéos de projets, inspirée du film de lancement Notion AI :
// fonds pastel unis, titres noirs révélés mot par mot, interface isolée en grand, curseur, zoom arrière final.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import {
  AbsoluteFill,
  Easing,
  continueRender,
  delayRender,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'
import geistSansUrl from '../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2'
import geistMonoUrl from '../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2'
import caveatUrl from '../node_modules/@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2'

export const FPS = 30
export const VIDEO_WIDTH = 1440
export const VIDEO_HEIGHT = 900

export const SANS = 'Geist, ui-sans-serif, system-ui, sans-serif'
export const MONO = 'Geist Mono, ui-monospace, monospace'
// Écriture manuscrite des annotations, embarquée localement pour que le rendu ne dépende pas du réseau.
export const HAND = 'Caveat, cursive'
export const INK = '#111111'

// Fonds de scène : même famille de pastels que la référence.
export const BACKDROPS = {
  paper: '#FBFBFA',
  sky: '#CFE3F5',
  peach: '#F8E6DC',
  butter: '#F7E3A9',
  mint: '#D6EBDF',
  lilac: '#E6E1F5',
  mist: '#F3F3F1',
} as const

const ease = Easing.bezier(0.22, 1, 0.36, 1)

let fontsReady: Promise<void> | null = null

function loadFonts() {
  if (!fontsReady) {
    const faces = [
      new FontFace('Geist', `url(${geistSansUrl}) format('woff2')`, { weight: '100 900' }),
      new FontFace('Geist Mono', `url(${geistMonoUrl}) format('woff2')`, { weight: '100 900' }),
      new FontFace('Caveat', `url(${caveatUrl}) format('woff2')`, { weight: '400 700' }),
    ]
    fontsReady = Promise.all(faces.map((face) => face.load())).then((loaded) => {
      loaded.forEach((face) => document.fonts.add(face))
    })
  }
  return fontsReady
}

// Bloque le rendu tant que Geist et Caveat ne sont pas chargées, pour que chaque image utilise la bonne police.
export function FontGate({ children }: { children: ReactNode }) {
  const [handle] = useState(() => delayRender('Chargement de Geist'))
  useEffect(() => {
    loadFonts().then(() => continueRender(handle))
  }, [handle])
  return <>{children}</>
}

// Progression 0 → 1 entre deux frames, avec l'easing doux de la référence.
export function progress(frame: number, from: number, to: number) {
  return interpolate(frame, [from, to], [0, 1], { easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
}

export function useSpring(delay: number, config: { damping?: number; mass?: number; stiffness?: number } = {}) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - delay, fps, config: { damping: 200, ...config } })
}

export function Backdrop({ color, children }: { color: string; children?: ReactNode }) {
  return <AbsoluteFill style={{ background: color, fontFamily: SANS, color: INK }}>{children}</AbsoluteFill>
}

// Titre révélé mot par mot : chaque mot monte légèrement et sort d'un flou.
export function WordReveal({
  text,
  start,
  perWord = 4,
  style,
}: {
  text: string
  start: number
  perWord?: number
  style?: CSSProperties
}) {
  const frame = useCurrentFrame()
  const words = text.split(' ')
  return (
    <span style={{ display: 'inline', ...style }}>
      {words.map((word, index) => {
        const p = progress(frame, start + index * perWord, start + index * perWord + 10)
        return (
          <span
            key={`${word}-${index}`}
            style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${(1 - p) * 14}px)`,
              filter: `blur(${(1 - p) * 6}px)`,
              marginRight: index < words.length - 1 ? '0.26em' : 0,
            }}
          >
            {word}
          </span>
        )
      })}
    </span>
  )
}

export function Headline({ children, size = 84, style }: { children: ReactNode; size?: number; style?: CSSProperties }) {
  return (
    <div
      style={{
        fontSize: size,
        fontWeight: 700,
        letterSpacing: '-0.035em',
        lineHeight: 1.08,
        textAlign: 'center',
        color: INK,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// Texte tapé lettre par lettre, avec un caret qui clignote tant que la frappe n'est pas finie.
export function Typed({
  text,
  start,
  cps = 22,
  caret = true,
  style,
}: {
  text: string
  start: number
  cps?: number
  caret?: boolean
  style?: CSSProperties
}) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const count = Math.max(0, Math.min(text.length, Math.floor(((frame - start) / fps) * cps)))
  const typing = count < text.length && frame >= start
  const blink = Math.floor(frame / 8) % 2 === 0
  return (
    <span style={style}>
      {text.slice(0, count)}
      {caret && (typing || blink) && frame >= start - 6 ? (
        <span style={{ display: 'inline-block', width: 2, height: '1.05em', background: 'currentColor', marginLeft: 2, verticalAlign: '-0.15em' }} />
      ) : null}
    </span>
  )
}

export function typedDone(text: string, start: number, cps = 22, fps = FPS) {
  return start + Math.ceil((text.length / cps) * fps)
}

// Trait manuscrit tracé sous un mot (stroke-dashoffset).
export function HandUnderline({ start, width, color = INK, style }: { start: number; width: number; color?: string; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const p = progress(frame, start, start + 14)
  const length = width * 1.15
  return (
    <svg width={width} height={18} viewBox={`0 0 ${width} 18`} style={{ overflow: 'visible', ...style }}>
      <path
        d={`M 4 12 C ${width * 0.3} 6, ${width * 0.65} 15, ${width - 4} 8`}
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - p)}
      />
    </svg>
  )
}

// Annotation manuscrite inclinée, comme les notes à la main de la référence.
export function Scribble({ lines, start, style }: { lines: string[]; start: number; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const p = progress(frame, start, start + 12)
  return (
    <div
      style={{
        position: 'absolute',
        fontFamily: HAND,
        fontWeight: 600,
        fontSize: 34,
        lineHeight: 1,
        transform: `rotate(-5deg) translateY(${(1 - p) * 8}px)`,
        opacity: p,
        ...style,
      }}
    >
      {lines.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </div>
  )
}

// Curseur macOS noir bordé de blanc ; `press` (0 → 1) le rétrécit pour simuler un clic.
export function Cursor({ x, y, press = 0, scale = 1.6 }: { x: number; y: number; press?: number; scale?: number }) {
  const s = scale * (1 - press * 0.12)
  return (
    <svg
      width={28}
      height={36}
      viewBox="0 0 28 36"
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `scale(${s})`,
        transformOrigin: '2px 2px',
        filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.25))',
        zIndex: 50,
      }}
    >
      <path d="M2 2 L2 28 L9 21.5 L13.5 32 L18 30 L13.6 19.8 L23 19.8 Z" fill="#000" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  )
}

// Position du curseur interpolée le long d'une liste d'étapes [frame, x, y].
export function cursorPath(frame: number, keys: Array<[number, number, number]>) {
  const frames = keys.map((k) => k[0])
  const opts = { easing: ease, extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const }
  return {
    x: interpolate(frame, frames, keys.map((k) => k[1]), opts),
    y: interpolate(frame, frames, keys.map((k) => k[2]), opts),
  }
}

// Clic : renvoie 0 → 1 → 0 autour de la frame donnée.
export function clickAt(frame: number, at: number) {
  return interpolate(frame, [at - 3, at, at + 5], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
}

// Carte blanche arrondie à ombre douce, brique de base des interfaces isolées.
export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        background: '#FFFFFF',
        borderRadius: 22,
        boxShadow: '0 1px 2px rgba(0,0,0,0.06), 0 18px 50px rgba(0,0,0,0.10)',
        border: '1px solid rgba(0,0,0,0.06)',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// Entrée d'un élément : fondu + légère montée, pilotée par un ressort.
export function Rise({ delay, children, distance = 24, style }: { delay: number; children: ReactNode; distance?: number; style?: CSSProperties }) {
  const p = useSpring(delay)
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * distance}px)`, ...style }}>{children}</div>
}

// Caméra : zoome et recadre son contenu (scale autour d'un point focal).
export function Camera({ scale, x = 0, y = 0, children }: { scale: number; x?: number; y?: number; children: ReactNode }) {
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${scale})`, transformOrigin: '50% 50%' }}>
      {children}
    </AbsoluteFill>
  )
}

// Liste verticale qui défile avec un fondu en haut et en bas (liste de modèles de la référence).
export function FadeMask({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// Fin commune : logo du projet seul sur fond gris clair, puis fondu.
export function EndCard({ start, logo, name }: { start: number; logo: ReactNode; name: string }) {
  const frame = useCurrentFrame()
  const p = progress(frame, start, start + 12)
  return (
    <Backdrop color={BACKDROPS.mist}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: p, transform: `scale(${0.96 + p * 0.04})` }}>
          {logo}
          <span style={{ fontSize: 64, fontWeight: 700, letterSpacing: '-0.035em' }}>{name}</span>
        </div>
      </AbsoluteFill>
    </Backdrop>
  )
}
