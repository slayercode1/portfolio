// Vidéo du projet Kodl : un espace unique, une carte qui passe en revue, le portail client sans compte.
import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion'
import {
  BACKDROPS,
  Backdrop,
  Camera,
  Card,
  Cursor,
  EndCard,
  FontGate,
  HandUnderline,
  Headline,
  MONO,
  Scribble,
  Typed,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  WordReveal,
  clickAt,
  cursorPath,
  progress,
  typedDone,
} from '../kit'

// Couleurs reprises du visuel premium de Kodl.
const BRAND = '#DF5200'
const BRAND_SOFT = '#E9773A'
const BRAND_STRONG = '#B12C00'
const BRAND_TINT = '#FCE6DA'
const FG = '#161310'
const MUTED = '#6E6862'
const FAINT = '#9C958E'
const LINE = 'rgba(40,30,20,0.09)'
const HOVER = '#F2EFEB'

const END_CROSSFADE = 10

const DEZOOM = { start: 90, end: 112 }
// Plan produit final tenu environ 2,4 s (fondu vers le logo compris).
const WIDE_HOLD = 72

const SCENES = {
  intro: { from: 0, duration: 48 },
  board: { from: 48, duration: 72 },
  portal: { from: 120, duration: DEZOOM.end + WIDE_HOLD },
  end: { from: 120 + DEZOOM.end + WIDE_HOLD - END_CROSSFADE, duration: 40 + END_CROSSFADE },
}

export const KODL_DURATION = SCENES.end.from + SCENES.end.duration

const ICON = { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

// Tuiles d'icônes qui dérivent autour du titre, comme les grosses icônes d'apps colorées de la référence.
// Une seule teinte d'accent (l'orange Kodl) déclinée en plein, en teinté et en contour, plus l'encre et le blanc.
type TileTone = 'brand' | 'tint' | 'ink' | 'white'
const TILE_TONES: Record<TileTone, { background: string; color: string }> = {
  brand: { background: BRAND, color: '#FFFFFF' },
  tint: { background: BRAND_TINT, color: BRAND_STRONG },
  ink: { background: '#1E1A17', color: '#FFFFFF' },
  white: { background: '#FFFFFF', color: BRAND },
}

const TILES: Array<{ x: number; y: number; size: number; phase: number; depth: number; tone: TileTone; icon: ReactNode }> = [
  { x: 120, y: 86, size: 138, phase: 0, depth: 0.55, tone: 'brand', icon: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M9 4v16M15 4v10" /></> },
  { x: 1170, y: 66, size: 128, phase: 1.3, depth: 0.35, tone: 'tint', icon: <><path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1-1" /></> },
  { x: 70, y: 616, size: 124, phase: 2.1, depth: 0.3, tone: 'ink', icon: <><circle cx="12" cy="12" r="9" /><path d="M8.5 12l2.5 2.5 4.5-5" /></> },
  { x: 1236, y: 604, size: 132, phase: 0.7, depth: 0.6, tone: 'white', icon: <><path d="M4 7h9M4 12h14M4 17h6" /></> },
  { x: 450, y: 712, size: 116, phase: 1.8, depth: 0.45, tone: 'white', icon: <path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" /> },
  { x: 880, y: 700, size: 124, phase: 2.6, depth: 0.25, tone: 'tint', icon: <><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" /><path d="M14 3v5h5" /></> },
]

function FloatingTiles() {
  const frame = useCurrentFrame()
  return (
    <>
      {TILES.map((tile) => {
        // Flottement lent + parallaxe : chaque tuile remonte à sa propre vitesse.
        const dy = Math.sin(frame / 16 + tile.phase) * 9 - frame * tile.depth
        const dx = Math.cos(frame / 22 + tile.phase) * 6
        const tilt = Math.sin(frame / 26 + tile.phase) * 3
        const tone = TILE_TONES[tile.tone]
        return (
          <div
            key={`${tile.x}-${tile.y}`}
            style={{
              position: 'absolute',
              left: tile.x + dx,
              top: tile.y + dy,
              width: tile.size,
              height: tile.size,
              borderRadius: tile.size * 0.28,
              background: tone.background,
              color: tone.color,
              transform: `rotate(${tilt}deg)`,
              boxShadow: '0 2px 4px rgba(0,0,0,0.06), 0 16px 34px rgba(60,30,10,0.12)',
              border: tile.tone === 'white' ? '1px solid rgba(0,0,0,0.06)' : 'none',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <svg {...ICON} width={tile.size * 0.5} height={tile.size * 0.5} strokeWidth={2.1}>
              {tile.icon}
            </svg>
          </div>
        )
      })}
    </>
  )
}

// 1. Titre : « Vos projets. Vos clients. Un seul espace. »
function IntroScene() {
  const gap: CSSProperties = { marginRight: '0.26em' }
  return (
    <Backdrop color={BACKDROPS.paper}>
      <FloatingTiles />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Headline size={92}>
          <div>
            <WordReveal text="Vos projets. Vos clients." start={-12} perWord={4} />
          </div>
          <div>
            <WordReveal text="Un" start={8} style={gap} />
            <span style={{ position: 'relative', display: 'inline-block', ...gap }}>
              <WordReveal text="seul" start={12} />
              <HandUnderline start={20} width={176} style={{ position: 'absolute', left: -2, bottom: -10 }} />
            </span>
            <WordReveal text="espace." start={16} />
          </div>
        </Headline>
      </AbsoluteFill>
    </Backdrop>
  )
}

const AVATARS: Record<string, string> = { SL: '#F1DFD2', TM: '#DFE3E6', AR: '#E6E0EA', JB: '#E1E8DC' }

function Avatar({ who, size = 48 }: { who: string; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: AVATARS[who],
        display: 'grid',
        placeItems: 'center',
        fontSize: size * 0.36,
        fontWeight: 600,
        color: '#4A433D',
        marginLeft: 'auto',
      }}
    >
      {who}
    </div>
  )
}

type Task = { title: string; tag: string; who: string }

const CARD_W = 440
const CARD_H = 142
const CARD_GAP = 20
// Deux colonnes centrées sur l'axe vertical du cadre (250 + 940 + 250 = 1440).
const COL_X = [250, 750]
const CARDS_TOP = 170

function TaskCard({ task, lift = 0, style }: { task: Task; lift?: number; style?: CSSProperties }) {
  return (
    <Card
      style={{
        position: 'absolute',
        width: CARD_W,
        height: CARD_H,
        borderRadius: 22,
        padding: '28px 28px 0',
        boxShadow: `0 1px 2px rgba(0,0,0,0.06), 0 ${12 + lift * 22}px ${36 + lift * 34}px rgba(60,35,15,${0.1 + lift * 0.08})`,
        transform: `scale(${1 + lift * 0.04})`,
        ...style,
      }}
    >
      <div style={{ fontSize: 33, fontWeight: 550, letterSpacing: '-0.015em', whiteSpace: 'nowrap' }}>{task.title}</div>
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 16 }}>
        <span style={{ fontSize: 25, fontWeight: 500, padding: '4px 14px', borderRadius: 10, background: '#F3F0EC', color: '#5A534C' }}>
          {task.tag}
        </span>
        <Avatar who={task.who} />
      </div>
    </Card>
  )
}

function ColumnHeader({ x, dot, label, count }: { x: number; dot: string; label: string; count: ReactNode }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: x + 6,
        top: CARDS_TOP - 66,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        fontSize: 26,
        fontWeight: 600,
        letterSpacing: '0.07em',
        color: '#4A433D',
      }}
    >
      <i style={{ width: 13, height: 13, borderRadius: '50%', background: dot, display: 'block' }} />
      {label}
      {count}
    </div>
  )
}

// Compteur de colonne qui bascule d'une valeur à l'autre, à l'instant du dépôt.
function Count({ from, to, at }: { from: number; to: number; at: number }) {
  const frame = useCurrentFrame()
  const p = progress(frame, at, at + 6)
  const digit: CSSProperties = { position: 'absolute', left: 0, top: 0 }
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: 20, height: 30, overflow: 'hidden', fontFamily: MONO, fontWeight: 400, color: FAINT, letterSpacing: 0 }}>
      <span style={{ ...digit, opacity: 1 - p, transform: `translateY(${-p * 14}px)` }}>{from}</span>
      <span style={{ ...digit, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>{to}</span>
    </span>
  )
}

// Entrée rapide et décalée : l'élément est déjà en partie visible dès la première image de la scène.
function Enter({ delay, children, style }: { delay: number; children: ReactNode; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const p = progress(frame, delay, delay + 9)
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, ...style }}>{children}</div>
}

const slotY = (index: number) => CARDS_TOP + index * (CARD_H + CARD_GAP)

// 2. Kanban : « Correctif upload » glisse de « En cours » à « En revue ».
function BoardScene() {
  const frame = useCurrentFrame()
  const moving: Task = { title: 'Correctif upload', tag: 'Back', who: 'JB' }
  const inProgress: Task[] = [
    { title: 'Valider la maquette', tag: 'Design', who: 'SL' },
    { title: 'Refonte du header', tag: 'Front', who: 'TM' },
    { title: 'Emails de relance', tag: 'Back', who: 'JB' },
  ]
  const inReview: Task = { title: 'Page « Nos ateliers »', tag: 'Contenu', who: 'AR' }

  const grab = 16
  const drop = 42
  const drag = progress(frame, grab + 4, drop)
  const lift = interpolate(frame, [grab, grab + 5, drop - 2, drop + 6], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const closeGap = progress(frame, grab + 6, grab + 20)
  // La carte « Page « Nos ateliers » » descend avant que la carte déplacée n'arrive sur sa colonne.
  const makeRoom = progress(frame, grab + 3, grab + 14)

  const cardX = interpolate(drag, [0, 1], [COL_X[0], COL_X[1]])
  const cardY = slotY(0) - Math.sin(drag * Math.PI) * 26
  // Prise et dépôt sur le titre de la carte, loin de l'avatar ; après le dépôt, le curseur reste posé sur la carte.
  const grabOffset = { x: 150, y: 44 }
  const dropped = { x: COL_X[1] + grabOffset.x, y: slotY(0) + grabOffset.y }
  const cursor = frame < grab
    ? cursorPath(frame, [[0, 900, 960], [grab - 4, COL_X[0] + grabOffset.x, slotY(0) + grabOffset.y]])
    : frame <= drop
      ? { x: cardX + grabOffset.x, y: cardY + grabOffset.y }
      : cursorPath(frame, [[drop + 4, dropped.x, dropped.y], [drop + 22, dropped.x + 26, dropped.y + 14]])
  const press = Math.max(clickAt(frame, grab), clickAt(frame, drop))
  const camera = interpolate(frame, [0, 72], [1.1, 1.13])

  return (
    <Backdrop color={BACKDROPS.peach}>
      <Camera scale={camera}>
        <Enter delay={-6}>
          <ColumnHeader x={COL_X[0]} dot={BRAND} label="EN COURS" count={<Count from={4} to={3} at={drop} />} />
          <ColumnHeader x={COL_X[1]} dot="#5F5953" label="EN REVUE" count={<Count from={1} to={2} at={drop} />} />
        </Enter>
        {inProgress.map((task, index) => (
          <Enter key={task.title} delay={-4 + index * 2}>
            <TaskCard task={task} style={{ left: COL_X[0], top: slotY(index + 1 - closeGap) }} />
          </Enter>
        ))}
        <Enter delay={-2}>
          <TaskCard task={inReview} style={{ left: COL_X[1], top: slotY(makeRoom) }} />
        </Enter>
        <Enter delay={-6} style={{ zIndex: 5 }}>
          <TaskCard task={moving} lift={lift} style={{ left: cardX, top: cardY }} />
        </Enter>
        <Cursor x={cursor.x} y={cursor.y} press={press} />
      </Camera>
    </Backdrop>
  )
}

// ——— Portail client, reconstruit à l'échelle exacte de l'image premium (coordonnées en pixels de l'image 1920 x 1200).

const IMG = { w: 1920, h: 1200 }
const WORLD_TO_SCREEN = VIDEO_WIDTH / IMG.w
const POP = { left: 1300, top: 228, width: 540 }
const POP_CENTER = { x: POP.left + POP.width / 2, y: 586 }
const ROW_CY = (index: number) => 489 + index * 68
const TOGGLE_CX = POP.left + POP.width - 12 - 14 - 28
const COPY_C = { x: 1748, y: 371 }
const LINK_RIGHT = POP.left + POP.width

function Toggle({ on, press }: { on: number; press: number }) {
  return (
    <div
      style={{
        marginLeft: 'auto',
        width: 56,
        height: 32,
        borderRadius: 16,
        position: 'relative',
        flex: 'none',
        background: on > 0.5 ? BRAND_SOFT : '#E2DDD7',
        transform: `scale(${1 - press * 0.07})`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 3,
          left: 3 + on * 24,
          width: 26 + press * 4,
          height: 26,
          borderRadius: 13,
          background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
        }}
      />
    </div>
  )
}

type Row = { label: string; count?: string; icon: ReactNode }

const ROWS: Row[] = [
  { label: 'Progression', icon: <path d="M4 19h16M7 15l4-4 3 3 5-6" /> },
  { label: 'Tâches terminées', count: '8', icon: <><circle cx="12" cy="12" r="9" /><path d="M8.5 12l2.5 2.5 4.5-5" /></> },
  { label: 'Documents', count: '4', icon: <><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" /><path d="M14 3v5h5" /></> },
  { label: 'Chat interne', icon: <path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" /> },
  { label: 'Temps passé', icon: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M10 2h4" /></> },
  { label: 'Prochaines étapes', count: '3 sur 4', icon: <path d="M5 12h14M13 6l6 6-6 6" /> },
]

function PortalRow({ row, on, press, hover, chevron }: { row: Row; on: number; press: number; hover: number; chevron?: boolean }) {
  const lit = on > 0.5
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '0 14px',
        margin: '0 12px',
        height: 68,
        borderRadius: 12,
        fontSize: 25,
        background: hover > 0 ? HOVER : 'transparent',
        color: lit ? FG : '#8F8881',
      }}
    >
      <svg {...ICON} width={24} height={24} style={{ color: '#857E77', flex: 'none', opacity: lit ? 1 : 0.7 }}>
        {row.icon}
      </svg>
      {row.label}
      {row.count ? <span style={{ color: FAINT, fontSize: 22 }}>{row.count}</span> : null}
      <Toggle on={on} press={press} />
      {chevron ? (
        <svg {...ICON} width={20} height={20} strokeWidth={2.2} style={{ color: '#8F8881', flex: 'none', marginLeft: -4 }}>
          <path d="M9 6l6 6-6 6" />
        </svg>
      ) : null}
    </div>
  )
}

// Ordre : copier le lien, puis activer les bascules, et finir sur « Prochaines étapes » comme sur l'image premium.
const CLICKS = { copy: 26, progression: 48, done: 60, next: 76 }
const TOGGLE_CLICKS = [CLICKS.progression, CLICKS.done, null, null, null, CLICKS.next]
const SLUG = { prefix: 'kodl.fr/p/', typed: 'maison-arlo', start: 3, cps: 26 }

// Le popover « Portail client » de l'image premium, mêmes cotes et mêmes libellés.
function PortalPopover({ cursorWorld }: { cursorWorld: { x: number; y: number } }) {
  const frame = useCurrentFrame()
  const copied = frame >= CLICKS.copy
  const copyPress = clickAt(frame, CLICKS.copy)
  const slugDone = typedDone(SLUG.typed, SLUG.start, SLUG.cps)
  const insidePopover = cursorWorld.x > POP.left + 12 && cursorWorld.x < POP.left + POP.width - 12

  return (
    <div
      style={{
        position: 'absolute',
        left: POP.left,
        top: POP.top,
        width: POP.width,
        background: '#fff',
        borderRadius: 22,
        zIndex: 5,
        padding: '26px 0 0',
        lineHeight: 'normal',
        color: FG,
        boxShadow: '0 0 0 1px rgba(40,30,20,.08), 0 28px 70px -14px rgba(50,30,10,.28), 0 8px 20px -6px rgba(50,30,10,.12)',
      }}
    >
      <i
        style={{
          position: 'absolute',
          top: -9,
          left: 540 - 112,
          width: 18,
          height: 18,
          background: '#fff',
          transform: 'rotate(45deg)',
          borderRadius: '4px 0 0 0',
          boxShadow: '-1px -1px 0 rgba(40,30,20,.08)',
        }}
      />
      <div style={{ padding: '0 26px', display: 'flex', gap: 16, alignItems: 'center' }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: BRAND_TINT, color: BRAND_STRONG, display: 'grid', placeItems: 'center', flex: 'none' }}>
          <svg {...ICON} width={26} height={26} strokeWidth={2}>
            <path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1 1" />
            <path d="M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1-1" />
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em' }}>Portail client</div>
          <div style={{ fontSize: 21, color: MUTED, marginTop: 2 }}>Sans compte pour Maison Arlo</div>
        </div>
      </div>

      <div
        style={{
          margin: '22px 26px 0',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          height: 60,
          borderRadius: 14,
          boxShadow: `inset 0 0 0 1px ${LINE}`,
          background: '#FAF9F7',
          padding: '0 8px 0 18px',
        }}
      >
        <svg {...ICON} width={20} height={20} stroke={FAINT} strokeWidth={2}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 018 0v3" />
        </svg>
        <span style={{ fontFamily: MONO, fontSize: 22, color: '#3D3732', flex: 1, whiteSpace: 'pre' }}>
          {SLUG.prefix}
          <Typed text={SLUG.typed} start={SLUG.start} cps={SLUG.cps} caret={frame < slugDone + 8} style={{ color: '#3D3732' }} />
        </span>
        <div
          style={{
            height: 44,
            padding: '0 16px',
            borderRadius: 10,
            background: copied ? BRAND_TINT : '#fff',
            color: copied ? BRAND_STRONG : FG,
            boxShadow: copied ? 'none' : `0 0 0 1px ${LINE}, 0 1px 2px rgba(0,0,0,0.05)`,
            fontSize: 20,
            fontWeight: 550,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            transform: `scale(${1 - copyPress * 0.06})`,
          }}
        >
          {copied ? (
            <svg {...ICON} width={18} height={18} strokeWidth={2.8}>
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          ) : (
            <svg {...ICON} width={18} height={18} strokeWidth={2.2}>
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" />
            </svg>
          )}
          {copied ? 'Copié' : 'Copier'}
        </div>
      </div>

      <div style={{ fontSize: 17, letterSpacing: '0.08em', color: FAINT, fontWeight: 550, padding: '24px 26px 8px' }}>VISIBLE PAR LE CLIENT</div>

      {ROWS.map((row, index) => {
        const at = TOGGLE_CLICKS[index]
        const on = at === null ? 0 : progress(frame, at, at + 6)
        const press = at === null ? 0 : clickAt(frame, at)
        const cy = ROW_CY(index)
        const hovered = insidePopover && Math.abs(cursorWorld.y - cy) < 34 ? 1 : 0
        // La ligne « Prochaines étapes » reste en surbrillance une fois ouverte, comme sur l'image premium.
        const sticky = index === ROWS.length - 1 && frame >= CLICKS.next ? 1 : 0
        return <PortalRow key={row.label} row={row} on={on} press={press} hover={Math.max(hovered, sticky)} chevron={index === ROWS.length - 1} />
      })}

      <div style={{ marginTop: 14, borderTop: `1px solid ${LINE}`, display: 'flex', alignItems: 'center', padding: '20px 26px', fontSize: 22, color: MUTED, gap: 12 }}>
        <i style={{ width: 10, height: 10, borderRadius: '50%', background: '#3E9A5B', boxShadow: '0 0 0 3px rgba(62,154,91,.15)', display: 'block' }} />
        Lien actif
        <b style={{ marginLeft: 'auto', color: FG, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>44 % terminé</b>
      </div>
    </div>
  )
}

// Caméra en coordonnées de l'image : `scale` = taille d'écran de l'image / 1440, `focus` = point de l'image placé en `at`.
function worldCamera(scale: number, focus: { x: number; y: number }, at: { x: number; y: number }) {
  return {
    scale,
    x: at.x - VIDEO_WIDTH / 2 - scale * (focus.x * WORLD_TO_SCREEN - VIDEO_WIDTH / 2),
    y: at.y - VIDEO_HEIGHT / 2 - scale * (focus.y * WORLD_TO_SCREEN - VIDEO_HEIGHT / 2),
  }
}

function toScreen(camera: { scale: number; x: number; y: number }, point: { x: number; y: number }) {
  return {
    x: VIDEO_WIDTH / 2 + camera.x + camera.scale * (point.x * WORLD_TO_SCREEN - VIDEO_WIDTH / 2),
    y: VIDEO_HEIGHT / 2 + camera.y + camera.scale * (point.y * WORLD_TO_SCREEN - VIDEO_HEIGHT / 2),
  }
}

// Le popover entre centré, puis glisse à gauche pour laisser la place à l'annotation.
const PORTAL_ANCHOR = { centered: 720, aside: 590, y: 450 }
const SLIDE = { start: 24, end: 42 }
const WIDE_SCALE = { from: 0.88, to: 0.92 }
// Pointe du curseur de l'image premium, posée sur la bascule « Prochaines étapes » (coordonnées de l'image).
const FINAL_TIP = { x: 1748, y: 828 }

// 3. Portail client, puis zoom arrière continu jusqu'à l'écran complet.
function PortalScene({ duration }: { duration: number }) {
  const frame = useCurrentFrame()

  // Plan serré : léger travelling avant, le popover glisse du centre vers la gauche quand l'annotation arrive.
  const push = interpolate(frame, [0, DEZOOM.start], [1.42, 1.47], { extrapolateRight: 'clamp' })
  const tightAnchor = {
    x: interpolate(progress(frame, SLIDE.start, SLIDE.end), [0, 1], [PORTAL_ANCHOR.centered, PORTAL_ANCHOR.aside]),
    y: PORTAL_ANCHOR.y,
  }
  // Zoom arrière continu depuis le popover jusqu'à sa place dans l'écran complet, centré à marges égales.
  // Ensuite, seule l'échelle bouge (léger zoom avant), sans translation.
  const p = progress(frame, DEZOOM.start, DEZOOM.end)
  const wideScale = interpolate(frame, [DEZOOM.end, duration], [WIDE_SCALE.from, WIDE_SCALE.to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const scale = push * Math.pow(wideScale / push, p)
  const wideAnchor = toScreen(worldCamera(wideScale, { x: IMG.w / 2, y: IMG.h / 2 }, { x: VIDEO_WIDTH / 2, y: VIDEO_HEIGHT / 2 }), POP_CENTER)
  const anchor = {
    x: interpolate(p, [0, 1], [tightAnchor.x, wideAnchor.x]),
    y: interpolate(p, [0, 1], [tightAnchor.y, wideAnchor.y]),
  }
  const camera = worldCamera(scale, POP_CENTER, anchor)
  const imageOpacity = progress(frame, DEZOOM.start, DEZOOM.start + 6)
  const enter = progress(frame, -4, 6)

  // Curseur en coordonnées de l'image : il marque un arrêt sur chaque cible avant de cliquer,
  // puis reste sur « Prochaines étapes », là où l'image premium le montre.
  const copyAt = { x: COPY_C.x + 4, y: COPY_C.y + 6 }
  const toggleAt = (index: number) => ({ x: TOGGLE_CX + 4, y: ROW_CY(index) - 2 })
  // Entrée par la droite, à hauteur du lien : le curseur ne survole aucune bascule avant de copier.
  const world = cursorPath(frame, [
    [0, 2360, 300],
    [CLICKS.copy - 5, copyAt.x, copyAt.y],
    [CLICKS.copy + 8, copyAt.x, copyAt.y],
    [CLICKS.progression - 5, toggleAt(0).x, toggleAt(0).y],
    [CLICKS.progression + 3, toggleAt(0).x, toggleAt(0).y],
    [CLICKS.done - 5, toggleAt(1).x, toggleAt(1).y],
    [CLICKS.done + 3, toggleAt(1).x, toggleAt(1).y],
    [CLICKS.next - 6, FINAL_TIP.x, FINAL_TIP.y],
  ])
  const tip = toScreen(camera, world)
  const press = Math.max(...Object.values(CLICKS).map((at) => clickAt(frame, at)))

  // Annotation manuscrite, en coordonnées d'écran du plan serré.
  const link = toScreen(camera, { x: LINK_RIGHT, y: COPY_C.y })
  const arrow = progress(frame, 30, 44)
  const notesOpacity = 1 - progress(frame, DEZOOM.start - 6, DEZOOM.start + 2)

  return (
    <Backdrop color={BACKDROPS.sky}>
      <Camera scale={camera.scale} x={camera.x} y={camera.y}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: IMG.w, height: IMG.h, transform: `scale(${WORLD_TO_SCREEN})`, transformOrigin: '0 0' }}>
          <Img
            src={staticFile('images/projects/kodl.jpg')}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: IMG.w,
              height: IMG.h,
              borderRadius: 30,
              opacity: imageOpacity,
              boxShadow: '0 40px 100px rgba(40,60,90,0.22)',
            }}
          />
          <div style={{ opacity: enter, transform: `translateY(${(1 - enter) * 24}px)` }}>
            <PortalPopover cursorWorld={world} />
          </div>
        </div>
      </Camera>

      <div style={{ opacity: notesOpacity }}>
        <svg width={140} height={120} viewBox="0 0 140 120" style={{ position: 'absolute', left: link.x + 8, top: link.y - 8, overflow: 'visible' }}>
          <path
            d="M 120 96 C 80 96, 30 80, 12 14"
            fill="none"
            stroke={FG}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={150}
            strokeDashoffset={150 * (1 - arrow)}
          />
          <path
            d="M 0 32 L 11 12 L 30 26"
            fill="none"
            stroke={FG}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={progress(frame, 40, 44)}
          />
        </svg>
        <Scribble lines={['Sans compte', 'pour votre client']} start={36} style={{ left: link.x + 136, top: link.y + 62, fontSize: 32 }} />
      </div>

      {/* La taille du curseur suit la caméra pour rejoindre celle du curseur de l'image premium. */}
      <Cursor x={tip.x - 2} y={tip.y - 2} press={press} scale={1.25 * camera.scale} />
    </Backdrop>
  )
}

// Logo Kodl complet, identique à l'en-tête de l'image premium : chevron, barre, « kodl » en mono et sourire sous « dl ».
function KodlLogo({ size = 1 }: { size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 * size, position: 'relative', paddingRight: 30 * size }}>
      <svg width={40 * size} height={36 * size} viewBox="0 0 34 30" fill="none">
        <path d="M4 4l11 11L4 26" stroke="#2E3D52" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M26 7v16" stroke="#93A1B8" strokeWidth={3.4} strokeLinecap="round" />
      </svg>
      <span style={{ fontFamily: MONO, fontSize: 34 * size, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em', lineHeight: 1.2 }}>kodl</span>
      <svg width={36 * size} height={14 * size} viewBox="0 0 30 12" style={{ position: 'absolute', right: -6 * size, bottom: -10 * size }}>
        <path
          d="M0 4.6C3.8 1 8 .6 11.4 3.6L15 6.2l3.6-2.6C22 .6 26.2 1 30 4.6c-3.6-.6-6.8.4-9.4 3.2-2 2.2-4.4 2.4-5.6.6-1.2 1.8-3.6 1.6-5.6-.6C6.8 5 3.6 4 0 4.6z"
          fill="#0F172A"
        />
      </svg>
    </div>
  )
}

function EndScene() {
  const frame = useCurrentFrame()
  const fade = progress(frame, 0, END_CROSSFADE)
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      {/* Le nom fait partie du logo : la marge négative compense l'écart prévu par EndCard pour un nom séparé. */}
      <EndCard start={6} logo={<div style={{ marginRight: -22 }}><KodlLogo size={2} /></div>} name="" />
    </AbsoluteFill>
  )
}

export function KodlVideo() {
  return (
    <FontGate>
      <AbsoluteFill style={{ background: BACKDROPS.paper }}>
        <Sequence from={SCENES.intro.from} durationInFrames={SCENES.intro.duration}>
          <IntroScene />
        </Sequence>
        <Sequence from={SCENES.board.from} durationInFrames={SCENES.board.duration}>
          <BoardScene />
        </Sequence>
        <Sequence from={SCENES.portal.from} durationInFrames={SCENES.portal.duration}>
          <PortalScene duration={SCENES.portal.duration} />
        </Sequence>
        <Sequence from={SCENES.end.from} durationInFrames={SCENES.end.duration}>
          <EndScene />
        </Sequence>
      </AbsoluteFill>
    </FontGate>
  )
}
