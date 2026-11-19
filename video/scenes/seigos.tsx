// Vidéo du projet SEIGOS : pilotage de la rentabilité d'une entreprise du bâtiment.
// Titre → indicateurs qui comptent → alertes activées et enregistrées → zoom arrière continu sur l'écran complet → logo.
import { type CSSProperties, type ReactNode } from 'react'
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  interpolateColors,
  staticFile,
  useCurrentFrame,
} from 'remotion'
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
  Rise,
  SANS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  WordReveal,
  progress,
  useSpring,
  HAND,
} from '../kit'

// Couleurs reprises du visuel premium : le bleu de la marque est le seul accent de l'interface.
const BRAND = '#2F6FD6'
const BRAND_SOFT = '#EAF1FC'
const INK = '#151821'
const INK2 = '#3C4150'
const MUTE = '#767B8C'
const LINE = '#EEF0F4'
const LINE2 = '#E2E5EC'
const OK = '#3E9F5C'
const WARN = '#F39A2B'
// Teintes du logo, réservées aux icônes flottantes de l'intro et de l'outro.
const LOGO_BLUE = '#2F6BF2'
const LOGO_ORANGE = '#FF6200'
const LOGO_VIOLET = '#8B4FE0'
const SIDEBAR = '#232838'

const TITLE = { from: 0, duration: 60 }
const FIGURES = { from: 60, duration: 66 }
// Alertes puis zoom arrière sur l'écran complet, dans un seul plan continu.
const STAGE = { from: 126, duration: 182 }
const END = { from: 308, duration: 40 }

export const SEIGOS_DURATION = END.from + END.duration

const smooth = Easing.inOut(Easing.cubic)
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

function smoothProgress(frame: number, from: number, to: number) {
  return interpolate(frame, [from, to], [0, 1], { easing: smooth, ...clamp })
}

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t
}

// Montant au format français, espace entre les milliers.
function euros(value: number) {
  return `${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} €`
}

function percent(value: number) {
  return `${value.toFixed(2).replace('.', ',')} %`
}

// Clic avec un court temps de pression : enfoncé 4 frames avant, maintenu, relâché après.
function pressAt(frame: number, at: number) {
  return interpolate(frame, [at - 4, at - 1, at + 3, at + 7], [0, 1, 1, 0], clamp)
}


type Point = [number, number]
type Move = { start: number; end: number; to: Point; bend?: number }

// Trajet du curseur en arcs légers : chaque déplacement ralentit à l'arrivée.
function cursorArc(frame: number, origin: Point, moves: Move[]) {
  let from = origin
  for (const move of moves) {
    if (frame < move.start) return { x: from[0], y: from[1] }
    if (frame < move.end) {
      const t = progress(frame, move.start, move.end)
      const [dx, dy] = [move.to[0] - from[0], move.to[1] - from[1]]
      const bend = move.bend ?? 0.18
      const control: Point = [from[0] + dx / 2 + dy * bend, from[1] + dy / 2 - dx * bend]
      const u = 1 - t
      return {
        x: u * u * from[0] + 2 * u * t * control[0] + t * t * move.to[0],
        y: u * u * from[1] + 2 * u * t * control[1] + t * t * move.to[1],
      }
    }
    from = move.to
  }
  return { x: from[0], y: from[1] }
}

// ---------- Icônes flottantes (intro et outro) ----------

const ICON_SIZE = 156

const FLOATING_ICONS: Array<{ x: number; y: number; tilt: number; color: string; path: string }> = [
  { x: 210, y: 170, tilt: -8, color: LOGO_VIOLET, path: 'M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 16h5' },
  { x: 1240, y: 160, tilt: 7, color: LOGO_BLUE, path: 'M16.5 7A6 6 0 1 0 16.5 17 M5 10.5h8 M5 13.5h8' },
  { x: 140, y: 650, tilt: 5, color: OK, path: 'M4 19h16 M6 15l4-4 3 3 5-6 M15 8h3v3' },
  { x: 1300, y: 630, tilt: -6, color: LOGO_ORANGE, path: 'M3 18h18 M5 18v-2a7 7 0 0 1 14 0v2 M10 10V6h4v4' },
  { x: 470, y: 800, tilt: 6, color: SIDEBAR, path: 'M5 6h14v14H5z M5 10h14 M9 4v4 M15 4v4' },
  { x: 1010, y: 795, tilt: -4, color: LOGO_VIOLET, path: 'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z M10 20a2 2 0 0 0 4 0' },
]

// `phase` décale la dérive : l'outro finit dans la position exacte où l'intro commence, pour boucler.
function FloatingIcon({ icon, index, delay, phase }: { icon: (typeof FLOATING_ICONS)[number]; index: number; delay: number; phase: number }) {
  const frame = useCurrentFrame()
  const pop = useSpring(delay, { damping: 16, stiffness: 140 })
  const t = frame + phase
  const driftX = Math.cos((t + index * 23) / 34) * 8
  const driftY = Math.sin((t + index * 17) / 28) * 12
  return (
    <div
      style={{
        position: 'absolute',
        left: icon.x - ICON_SIZE / 2 + driftX,
        top: icon.y - ICON_SIZE / 2 + driftY,
        width: ICON_SIZE,
        height: ICON_SIZE,
        borderRadius: 42,
        background: icon.color,
        boxShadow: `inset 0 -6px 0 rgba(0,0,0,0.14), 0 2px 4px rgba(20,30,60,0.10), 0 22px 44px rgba(20,30,60,0.16)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: Math.min(1, pop * 1.4),
        transform: `rotate(${icon.tilt + Math.sin((t + index * 11) / 40) * 2}deg) scale(${0.6 + pop * 0.4})`,
      }}
    >
      <svg width={78} height={78} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d={icon.path} />
      </svg>
    </div>
  )
}

// 1. Fond blanc cassé : la promesse, lisible dès la première image, entourée d'icônes métier déjà en place.
function TitleScene() {
  return (
    <Backdrop color={BACKDROPS.paper}>
      {FLOATING_ICONS.map((icon, index) => (
        <FloatingIcon key={icon.path} icon={icon} index={index} delay={-48 + index * 3} phase={0} />
      ))}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Headline size={96}>
          <div>
            <WordReveal text="Toute votre activité." start={-14} />
          </div>
          <div>
            <WordReveal text="Enfin" start={14} />{' '}
            <span style={{ position: 'relative', display: 'inline-block' }}>
              <WordReveal text="lisible." start={19} />
              <HandUnderline start={30} width={300} color={BRAND} style={{ position: 'absolute', left: 4, bottom: -12 }} />
            </span>
          </div>
        </Headline>
      </AbsoluteFill>
    </Backdrop>
  )
}

// ---------- 2. Indicateurs ----------

const REVENUE = 489000
const COST = 422541

type Kpi = { label: string; value: string; border: string; color: string; share?: string; shareIn?: number }

function KpiCard({ kpi, delay }: { kpi: Kpi; delay: number }) {
  return (
    <Rise delay={delay} distance={14} style={{ flex: 1 }}>
      <div
        style={{
          border: `1px solid ${LINE2}`,
          borderLeft: `6px solid ${kpi.border}`,
          borderRadius: 20,
          padding: '28px 30px',
          background: '#fff',
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: '0.07em', color: MUTE, fontWeight: 600, textTransform: 'uppercase' }}>{kpi.label}</div>
        <div
          style={{
            fontSize: 58,
            fontWeight: 600,
            letterSpacing: '-0.035em',
            marginTop: 14,
            color: kpi.color,
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
          }}
        >
          {kpi.value}
          {kpi.share ? (
            <span
              style={{
                display: 'inline-block',
                fontSize: 26,
                marginLeft: 10,
                letterSpacing: '-0.01em',
                opacity: kpi.shareIn ?? 1,
                transform: `translateY(${(1 - (kpi.shareIn ?? 1)) * 6}px)`,
              }}
            >
              {kpi.share}
            </span>
          ) : null}
        </div>
      </div>
    </Rise>
  )
}

// Les trois montants comptent ensemble (CA − coût = marge) ; le taux de marge s'affiche une fois le compte arrêté.
function countedKpis(count: number, shareIn: number): Kpi[] {
  const revenue = Math.round(REVENUE * count)
  const cost = Math.round(COST * count)
  const margin = revenue - cost
  return [
    { label: 'C.A. total', value: euros(revenue), border: BRAND, color: BRAND },
    { label: 'Coût réel total', value: euros(cost), border: WARN, color: INK },
    { label: 'Marge globale', value: euros(margin), border: OK, color: OK, share: percent(((REVENUE - COST) / REVENUE) * 100), shareIn },
  ]
}

function RecoButton({ open, hover = 0, press = 0, style }: { open: number; hover?: number; press?: number; style?: CSSProperties }) {
  const tint = Math.max(open, hover * 0.5)
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        borderRadius: 14,
        padding: '13px 20px',
        fontSize: 24,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        border: `1px solid ${interpolateColors(tint, [0, 1], [LINE2, '#BFD3F3'])}`,
        background: interpolateColors(tint, [0, 1], ['#FFFFFF', BRAND_SOFT]),
        color: interpolateColors(tint, [0, 1], [INK2, BRAND]),
        boxShadow: `0 0 0 ${4 * open}px rgba(47,111,214,0.14), 0 10px 30px rgba(20,30,60,${0.08 * (1 - open)})`,
        transform: `scale(${1 - press * 0.05})`,
        ...style,
      }}
    >
      <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
        <path d="M4 20L15 9M17 3v4M15 5h4M20 10v3M18.5 11.5h3M10 3v2M9 4h2" />
      </svg>
      Recommandations
      <span style={{ background: BRAND, color: '#fff', fontSize: 18, fontWeight: 700, borderRadius: 999, padding: '2px 11px' }}>3</span>
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} style={{ transform: `rotate(${180 * (1 - open)}deg)` }}>
        <path d="M6 15l6-6 6 6" />
      </svg>
    </div>
  )
}

// 2. Fond jaune (coupe franche) : la carte Rentabilité globale compte ses montants, puis le curseur rejoint « Recommandations ».
function FiguresScene() {
  const frame = useCurrentFrame()
  const count = progress(frame, 5, 36)
  const shareIn = progress(frame, 34, 42)
  const footer = useSpring(36)
  const cursor = cursorArc(frame, [1180, 980], [{ start: 40, end: 60, to: [300, 590], bend: -0.12 }])
  const cursorIn = progress(frame, 40, 46)
  const hover = progress(frame, 56, 60)
  return (
    <Backdrop color={BACKDROPS.butter}>
      <Camera scale={interpolate(frame, [0, FIGURES.duration], [1, 1.04])}>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Rise delay={0} distance={16}>
            <Card style={{ width: 1260, padding: '40px 44px 40px' }}>
              <div style={{ fontSize: 44, fontWeight: 650, letterSpacing: '-0.03em', color: INK, lineHeight: 1 }}>Rentabilité globale</div>
              <div style={{ fontSize: 23, color: MUTE, marginTop: 12 }}>Exercice 2026 · 8 projets suivis</div>
              <div style={{ display: 'flex', gap: 24, marginTop: 34 }}>
                {countedKpis(count, shareIn).map((kpi, index) => (
                  <KpiCard key={kpi.label} kpi={kpi} delay={index * 2} />
                ))}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginTop: 30,
                  opacity: footer,
                  transform: `translateY(${(1 - footer) * 10}px)`,
                }}
              >
                <RecoButton open={0} hover={hover} />
                <div
                  style={{
                    marginLeft: 'auto',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 22,
                    fontWeight: 600,
                    padding: '11px 20px',
                    borderRadius: 999,
                    background: '#E9F6EE',
                    color: '#2E7D49',
                  }}
                >
                  <i style={{ width: 10, height: 10, borderRadius: '50%', background: OK }} />
                  Globalement rentable
                </div>
              </div>
            </Card>
          </Rise>
          <div style={{ position: 'absolute', inset: 0, opacity: cursorIn }}>
            <Cursor x={cursor.x} y={cursor.y} scale={1.3} />
          </div>
        </AbsoluteFill>
      </Camera>
    </Backdrop>
  )
}

// ---------- 3. Alertes, puis zoom arrière sur le visuel premium ----------

const RULES = [
  { name: 'Marge sous 11 %', count: '4 projets', active: true },
  { name: 'Dépassement des heures prévues', count: '2 projets', active: true },
  { name: 'Facture en retard > 30 j', count: '1 facture', active: true },
  { name: 'Budget matériel consommé à 90 %', count: '0 projet', active: false },
  { name: 'Devis sans relance depuis 15 j', count: '0 devis', active: false },
]

// Géométrie du groupe bouton + panneau, en pixels du visuel premium (1920 × 1200), bouton en haut à gauche.
const GROUP_W = 1016
const GROUP_H = 616
const POP_LEFT = 316
const POP_TOP = 78
const ROW_TOP = POP_TOP + 12 + 63
const ROW_H = 74
const TOGGLE_X = POP_LEFT + 700 - 12 - 16 - 29
const SAVE: Point = [POP_LEFT + 700 - 12 - 16 - 82, ROW_TOP + 5 * ROW_H + 50]
const BUTTON_CENTER: Point = [180, 30]

// Le groupe est posé sur le visuel premium à sa place exacte : coin du bouton « Recommandations » en (458, 392).
const IMAGE_SCALE = VIDEO_WIDTH / 1920
const IMAGE_ORIGIN: Point = [458, 392]

function groupToStage([x, y]: Point): Point {
  return [IMAGE_SCALE * (IMAGE_ORIGIN[0] + x), IMAGE_SCALE * (IMAGE_ORIGIN[1] + y)]
}

// Cadrage qui place le point `focus` de la scène (1440 × 900) au centre de l'écran, à l'échelle donnée.
function frameOn(scale: number, [fx, fy]: Point) {
  return { scale, x: -(fx - VIDEO_WIDTH / 2) * scale, y: -(fy - VIDEO_HEIGHT / 2) * scale }
}

// Le groupe apparaît à 1,1 × sa taille réelle dans le cadrage d'ensemble.
const GROUP_VIEW = 1.1 / IMAGE_SCALE
const SHOT_BUTTON = frameOn(GROUP_VIEW * 1.8, groupToStage(BUTTON_CENTER))
const SHOT_GROUP = frameOn(GROUP_VIEW, groupToStage([GROUP_W / 2, GROUP_H / 2]))
const SHOT_SCREEN = { scale: 1, x: 0, y: 0 }

// Chronologie du plan (frames locales) : un clic toutes les ~0,47 s, chacun avec un temps de pression.
const BUTTON_CLICK = 3
const PULLBACK = { start: 3, end: 19 }
const OPEN_AT = 15
const TOGGLE_CLICKS = [34, 48, 62]
const SAVE_CLICK = 79
const NOTE_AT = 92
const ARROW_AT = NOTE_AT + 6
const NOTE_OUT = 122
const REVEAL = { start: 128, end: 160 }

function Toggle({ on, press }: { on: number; press: number }) {
  return (
    <div
      style={{
        width: 58,
        height: 34,
        borderRadius: 999,
        background: interpolateColors(on, [0, 1], ['#D7DAE3', BRAND]),
        position: 'relative',
        flex: 'none',
        transform: `scale(${1 - press * 0.1})`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 3,
          left: 3 + on * 24 - press * 4 * on,
          width: 28 + press * 4,
          height: 28,
          borderRadius: 999,
          background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.22)',
        }}
      />
    </div>
  )
}

function SaveButton({ press, saved }: { press: number; saved: number }) {
  return (
    <div
      style={{
        position: 'relative',
        background: INK,
        color: '#fff',
        borderRadius: 12,
        padding: '13px 26px',
        fontSize: 22,
        fontWeight: 600,
        transform: `scale(${1 - press * 0.08})`,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ opacity: 1 - saved }}>Enregistrer</span>
      <span
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: saved,
        }}
      >
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
        Enregistré
      </span>
    </div>
  )
}

function AlertsPanel({ open, toggles, presses, highlight, savePress, saved, lift }: {
  open: number
  toggles: number[]
  presses: number[]
  highlight: number
  savePress: number
  saved: number
  lift: number
}) {
  const active = toggles.filter((value) => value > 0.5).length
  return (
    <div
      style={{
        position: 'absolute',
        left: POP_LEFT,
        top: POP_TOP,
        width: 700,
        background: '#fff',
        borderRadius: 22,
        border: '1px solid rgba(20,30,60,0.09)',
        boxShadow: `0 2px 6px rgba(20,30,60,${0.08 * lift}), 0 34px 80px -16px rgba(20,30,60,${0.38 * lift})`,
        padding: 12,
        opacity: Math.min(1, open * 1.3),
        transform: `translateY(${(1 - open) * -12}px) scale(${0.96 + open * 0.04})`,
        transformOrigin: '40px 0',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -10,
          left: 22,
          width: 20,
          height: 20,
          background: '#fff',
          borderLeft: '1px solid rgba(20,30,60,0.09)',
          borderTop: '1px solid rgba(20,30,60,0.09)',
          transform: 'rotate(45deg)',
          borderRadius: '4px 0 0 0',
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', padding: '14px 16px 16px', borderBottom: `1px solid ${LINE}` }}>
        <b style={{ fontSize: 26, fontWeight: 650, letterSpacing: '-0.01em', color: INK }}>Alertes de rentabilité</b>
        <em style={{ marginLeft: 'auto', fontStyle: 'normal', fontSize: 24, color: MUTE }}>
          {active} {active > 1 ? 'actives' : 'active'}
        </em>
      </div>
      {RULES.map((rule, index) => (
        <div
          key={rule.name}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '0 16px',
            height: ROW_H,
            borderRadius: 14,
            fontSize: 26,
            background: index === 0 ? `rgba(243,246,251,${highlight})` : 'transparent',
          }}
        >
          <span style={{ color: rule.active ? INK : MUTE, fontWeight: rule.active ? 500 : 400, whiteSpace: 'nowrap' }}>{rule.name}</span>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 20, color: MUTE, fontSize: 24, whiteSpace: 'nowrap' }}>
            <span>{rule.count}</span>
            <Toggle on={toggles[index] ?? 0} press={presses[index] ?? 0} />
          </div>
        </div>
      ))}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '16px 16px 6px', borderTop: `1px solid ${LINE}`, marginTop: 6 }}>
        <p style={{ fontSize: 24, color: MUTE, flex: 1, margin: 0 }}>Affichées dans le Cockpit</p>
        <SaveButton press={savePress} saved={saved} />
      </div>
    </div>
  )
}

// Annotation manuscrite fine : deux lignes en Caveat, puis une flèche tracée qui finit pointée sur la ligne visée.
function HandNote({ start, lines, textAt, from, control, to }: {
  start: number
  lines: string[]
  textAt: Point
  from: Point
  control: Point
  to: Point
}) {
  const frame = useCurrentFrame()
  const text = progress(frame, start, start + 10)
  const draw = progress(frame, start + 6, start + 20)
  const head = progress(frame, start + 17, start + 22)
  const angle = Math.atan2(to[1] - control[1], to[0] - control[0])
  const wing = (offset: number): Point => [to[0] - 22 * Math.cos(angle + offset), to[1] - 22 * Math.sin(angle + offset)]
  const [left, right] = [wing(0.55), wing(-0.55)]
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) * 1.4
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: textAt[0],
          top: textAt[1],
          fontFamily: HAND,
          fontWeight: 500,
          fontSize: 46,
          lineHeight: 0.98,
          color: INK,
          transform: `rotate(-4deg) translateY(${(1 - text) * 8}px)`,
          opacity: text,
          whiteSpace: 'nowrap',
        }}
      >
        {lines.map((line) => (
          <div key={line}>{line}</div>
        ))}
      </div>
      <svg width={VIDEO_WIDTH} height={VIDEO_HEIGHT} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <path
          d={`M ${from[0]} ${from[1]} Q ${control[0]} ${control[1]} ${to[0]} ${to[1]}`}
          fill="none"
          stroke={INK}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - draw)}
        />
        <path
          d={`M ${left[0]} ${left[1]} L ${to[0]} ${to[1]} L ${right[0]} ${right[1]}`}
          fill="none"
          stroke={INK}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={head}
        />
      </svg>
    </AbsoluteFill>
  )
}

// Point du groupe → écran, dans le cadrage d'ensemble.
function groupOnScreen([x, y]: Point): Point {
  const [sx, sy] = groupToStage([x, y])
  return [VIDEO_WIDTH / 2 + SHOT_GROUP.x + (sx - VIDEO_WIDTH / 2) * SHOT_GROUP.scale, VIDEO_HEIGHT / 2 + SHOT_GROUP.y + (sy - VIDEO_HEIGHT / 2) * SHOT_GROUP.scale]
}

// 3. Fond bleu ciel (coupe franche) : gros plan sur la puce, recul, trois alertes, Enregistrer, annotation ;
// puis l'écran complet apparaît autour du panneau resté en place et la caméra recule jusqu'au visuel premium.
function StageScene() {
  const frame = useCurrentFrame()
  const open = useSpring(OPEN_AT, { damping: 22, stiffness: 180 })
  const buttonState = progress(frame, BUTTON_CLICK, BUTTON_CLICK + 4)
  const toggles = RULES.map((rule, index) => (rule.active ? progress(frame, TOGGLE_CLICKS[index] + 1, TOGGLE_CLICKS[index] + 7) : 0))
  const presses = RULES.map((_, index) => (index < TOGGLE_CLICKS.length ? pressAt(frame, TOGGLE_CLICKS[index]) : 0))
  const savePress = pressAt(frame, SAVE_CLICK)
  // L'état enregistré ne régresse jamais, y compris sur l'écran complet.
  const saved = progress(frame, SAVE_CLICK + 2, SAVE_CLICK + 7)
  const highlight = progress(frame, ARROW_AT + 14, ARROW_AT + 20)
  const screen = progress(frame, REVEAL.start, REVEAL.start + 8)

  // Caméra : gros plan → cadrage d'ensemble → recul continu jusqu'au visuel premium plein cadre.
  const pull = smoothProgress(frame, PULLBACK.start, PULLBACK.end)
  const back = smoothProgress(frame, REVEAL.start, REVEAL.end)
  const scale = lerp(lerp(SHOT_BUTTON.scale, SHOT_GROUP.scale, pull), SHOT_SCREEN.scale, back)
  const x = lerp(lerp(SHOT_BUTTON.x, SHOT_GROUP.x, pull), SHOT_SCREEN.x, back)
  const y = lerp(lerp(SHOT_BUTTON.y, SHOT_GROUP.y, pull), SHOT_SCREEN.y, back)

  const togglePoint = (index: number): Point => [TOGGLE_X - 6, ROW_TOP + ROW_H * (index + 0.5) - 4]
  // Le curseur arrive posé sur la puce, rejoint chaque interrupteur, Enregistrer, puis s'écarte et s'efface au recul.
  const cursor = cursorArc(frame, [BUTTON_CENTER[0] + 4, BUTTON_CENTER[1] + 2], [
    { start: 18, end: TOGGLE_CLICKS[0] - 5, to: togglePoint(0), bend: 0.12 },
    { start: TOGGLE_CLICKS[0] + 5, end: TOGGLE_CLICKS[1] - 5, to: togglePoint(1), bend: 0.25 },
    { start: TOGGLE_CLICKS[1] + 5, end: TOGGLE_CLICKS[2] - 5, to: togglePoint(2), bend: 0.25 },
    { start: TOGGLE_CLICKS[2] + 5, end: SAVE_CLICK - 5, to: SAVE, bend: 0.2 },
    { start: SAVE_CLICK + 8, end: REVEAL.start + 14, to: [SAVE[0] + 46, SAVE[1] + 54], bend: 0.08 },
  ])
  const press = Math.max(pressAt(frame, BUTTON_CLICK), savePress, ...presses)
  const cursorOut = progress(frame, REVEAL.start, REVEAL.start + 10)
  const note = 1 - progress(frame, NOTE_OUT, NOTE_OUT + 6)

  const [groupLeft, groupTop] = groupToStage([0, 0])
  const rowTarget = groupOnScreen([POP_LEFT - 6, ROW_TOP + ROW_H / 2])

  return (
    <Backdrop color={BACKDROPS.sky}>
      <Camera scale={scale} x={x} y={y}>
        <AbsoluteFill style={{ opacity: screen }}>
          <Img src={staticFile('images/projects/seigos.jpg')} style={{ width: VIDEO_WIDTH, height: VIDEO_HEIGHT, display: 'block' }} />
        </AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: groupLeft,
            top: groupTop,
            width: GROUP_W,
            height: GROUP_H,
            transform: `scale(${IMAGE_SCALE})`,
            transformOrigin: '0 0',
          }}
        >
          <RecoButton open={buttonState} press={pressAt(frame, BUTTON_CLICK)} style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '50% 50%' }} />
          <AlertsPanel
            open={open}
            toggles={toggles}
            presses={presses}
            highlight={highlight}
            savePress={savePress}
            saved={saved}
            lift={1 - screen}
          />
          <div style={{ opacity: 1 - cursorOut }}>
            <Cursor x={cursor.x} y={cursor.y} press={press} scale={1.3} />
          </div>
        </div>
      </Camera>
      <AbsoluteFill style={{ opacity: note }}>
        <HandNote
          start={NOTE_AT}
          lines={['Alerté avant que', 'la marge fonde']}
          textAt={[150, 470]}
          from={[300, 462]}
          control={[316, rowTarget[1] + 4]}
          to={rowTarget}
        />
      </AbsoluteFill>
    </Backdrop>
  )
}

// ---------- 4. Fin ----------

function SeigosLogo({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <defs>
        <clipPath id="seigos-logo">
          <rect width="40" height="40" rx="10" />
        </clipPath>
      </defs>
      <g clipPath="url(#seigos-logo)">
        <rect width="40" height="40" fill={LOGO_BLUE} />
        <path d="M0 0H40V16L20 22L0 16Z" fill={LOGO_ORANGE} />
        <path d="M0 16L20 22V40H0Z" fill={LOGO_VIOLET} />
        <path d="M0 16L20 22L40 16M20 22V40" stroke="#fff" strokeWidth="3" fill="none" />
        <circle cx="20" cy="21" r="5.5" fill="#fff" />
      </g>
    </svg>
  )
}

// Coupe franche vers le logo ; les icônes de l'intro reviennent et finissent à leur place de départ pour boucler.
function OutroScene() {
  const frame = useCurrentFrame()
  const tagline = progress(frame, 6, 18)
  return (
    <AbsoluteFill>
      <EndCard start={-5} logo={<SeigosLogo />} name="seigos" />
      {FLOATING_ICONS.map((icon, index) => (
        <FloatingIcon key={icon.path} icon={icon} index={index} delay={2 + index * 2} phase={-END.duration} />
      ))}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: SANS }}>
        <div
          style={{
            marginTop: 150,
            fontSize: 34,
            fontWeight: 500,
            letterSpacing: '-0.02em',
            color: MUTE,
            opacity: tagline,
            transform: `translateY(${(1 - tagline) * 8}px)`,
          }}
        >
          Pilotez votre rentabilité.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

function Scene({ from, duration, children }: { from: number; duration: number; children: ReactNode }) {
  return (
    <Sequence from={from} durationInFrames={duration}>
      {children}
    </Sequence>
  )
}

export function SeigosVideo() {
  return (
    <FontGate>
      <AbsoluteFill style={{ width: VIDEO_WIDTH, height: VIDEO_HEIGHT, background: BACKDROPS.paper }}>
          <Scene {...TITLE}>
            <TitleScene />
          </Scene>
          <Scene {...FIGURES}>
            <FiguresScene />
          </Scene>
          <Scene {...STAGE}>
            <StageScene />
          </Scene>
          <Scene {...END}>
            <OutroScene />
          </Scene>
        </AbsoluteFill>
    </FontGate>
  )
}
