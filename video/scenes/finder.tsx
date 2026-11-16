// Vidéo du projet Finder : le lanceur clavier pour Linux, raconté dans la grammaire du film Notion AI.
// Titre → raccourci « partout » → calcul puis conversion → recherche « rap » avec aperçu et clic → zoom arrière sur le visuel premium → logo.
import type { CSSProperties, ReactNode } from 'react'
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  interpolateColors,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'
import {
  BACKDROPS,
  Backdrop,
  Camera,
  Cursor,
  EndCard,
  FPS,
  FontGate,
  HandUnderline,
  Headline,
  Scribble,
  Typed,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  WordReveal,
  progress,
  typedDone,
} from '../kit'

// Couleurs reprises du visuel premium de Finder (une seule couleur d'accent : le bleu de la marque).
const ACCENT = '#5b8cff'
const ACCENT_SOFT = 'rgba(91,140,255,0.16)'
const ACCENT_RING = 'inset 0 0 0 1px rgba(91,140,255,0.35)'
const PANEL = '#17181c'
const POPOVER = '#1d1e23'
const LINE = 'rgba(255,255,255,0.08)'
const EDGE = 'rgba(255,255,255,0.13)'
const INK_ON_DARK = '#f3f4f6'
const TEXT = '#d6d8de'
const MUTED = '#b4b7c0'
const FAINT = '#8a8d97'
const STAGE_BG = '#e9ebf1'

const SCENES = {
  title: { from: 0, duration: 46 },
  shortcut: { from: 46, duration: 44 },
  calc: { from: 90, duration: 96 },
  demo: { from: 186, duration: 140 },
  end: { from: 326, duration: 34 },
} as const

export const FINDER_DURATION = SCENES.end.from + SCENES.end.duration

const camEase = Easing.bezier(0.45, 0, 0.2, 1)

// Nombre de caractères affichés par <Typed> à une frame donnée (même formule que le kit).
function typedCount(text: string, frame: number, start: number, cps: number) {
  return Math.max(0, Math.min(text.length, Math.floor(((frame - start) / FPS) * cps)))
}

// ---------- Briques communes ----------

function Kbd({ children, active = false, style }: { children: ReactNode; active?: boolean; style?: CSSProperties }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        minWidth: 40,
        padding: '0 12px',
        borderRadius: 9,
        fontSize: 22,
        fontWeight: 500,
        lineHeight: 1,
        color: active ? '#e3eaff' : MUTED,
        border: `1px solid ${active ? 'rgba(91,140,255,0.55)' : EDGE}`,
        background: active ? 'rgba(91,140,255,0.22)' : 'rgba(255,255,255,0.05)',
        boxShadow: 'inset 0 -2px 0 rgba(255,255,255,0.05)',
        ...style,
      }}
    >
      {children}
    </span>
  )
}

const PrefixIcon = ({ label }: { label: string }) => (
  <Kbd style={{ width: 60, height: 48, padding: 0, fontFamily: 'Geist Mono, monospace', fontSize: 26, fontWeight: 600, color: TEXT }}>{label}</Kbd>
)

function SearchIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#8f929b" strokeWidth={2.2} strokeLinecap="round">
      <circle cx={11} cy={11} r={7} />
      <path d="M20 20l-4-4" />
    </svg>
  )
}

// Saisie : texte tapé (kit) + caret bleu de la marque, comme dans le visuel premium.
function Query({ text, start, cps, selected = false }: { text: string; start: number; cps: number; selected?: boolean }) {
  const frame = useCurrentFrame()
  const typing = typedCount(text, frame, start, cps) < text.length && frame >= start
  const caretOn = !selected && (typing || Math.floor(frame / 8) % 2 === 0)
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
      <span style={{ background: selected ? 'rgba(91,140,255,0.45)' : 'transparent', borderRadius: 6 }}>
        <Typed text={text} start={start} cps={cps} caret={false} style={{ color: INK_ON_DARK }} />
      </span>
      <span style={{ width: 3, height: '1.04em', marginLeft: 4, borderRadius: 2, background: ACCENT, opacity: caretOn ? 1 : 0 }} />
    </span>
  )
}

// ---------- 1. Titre ----------

// Icônes d'apps et de fichiers (reprises du visuel premium) en orbite lente autour du titre, comme dans la référence.
const ORBIT: Array<{ x: number; y: number; icon: () => ReactNode; phase: number; dark?: boolean }> = [
  { x: 236, y: 178, icon: () => <CameraIcon />, phase: 0 },
  { x: 1204, y: 196, icon: () => <FolderIcon />, phase: 1.7 },
  { x: 122, y: 548, icon: () => <PdfIcon />, phase: 3.1 },
  { x: 1326, y: 566, icon: () => <ImageIcon />, phase: 4.4 },
  { x: 470, y: 772, icon: () => <PrefixIcon label=">" />, phase: 2.3, dark: true },
  { x: 1000, y: 752, icon: () => <PrefixIcon label="=" />, phase: 5.2, dark: true },
]

function OrbitTile({ x, y, phase, dark = false, children }: { x: number; y: number; phase: number; dark?: boolean; children: ReactNode }) {
  const frame = useCurrentFrame()
  const angle = phase + frame * 0.035
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 56,
        top: y - 56,
        width: 112,
        height: 112,
        borderRadius: 28,
        display: 'grid',
        placeItems: 'center',
        background: dark ? PANEL : '#ffffff',
        border: '1px solid rgba(0,0,0,0.06)',
        boxShadow: '0 1px 2px rgba(0,0,0,0.06), 0 16px 34px -10px rgba(30,36,80,0.22)',
        transform: `translate(${Math.cos(angle) * 10}px, ${Math.sin(angle) * 10}px) rotate(${Math.sin(angle) * 3}deg)`,
      }}
    >
      <div style={{ transform: 'scale(1.35)' }}>{children}</div>
    </div>
  )
}

function TitleScene() {
  return (
    <Backdrop color={BACKDROPS.paper}>
      {ORBIT.map(({ x, y, icon, phase, dark }) => (
        <OrbitTile key={`${x}-${y}`} x={x} y={y} phase={phase} dark={dark}>
          {icon()}
        </OrbitTile>
      ))}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Headline size={96}>
          <div>
            {/* Déjà révélé à la première image : la boucle de survol est lisible tout de suite. */}
            <WordReveal text="Tout votre ordinateur." start={-40} perWord={3} />
          </div>
          <div>
            <WordReveal text="À une" start={4} perWord={5} />
            <span style={{ position: 'relative', display: 'inline-block', marginLeft: '0.26em' }}>
              <WordReveal text="touche." start={14} />
              <HandUnderline start={22} width={300} style={{ position: 'absolute', left: 2, bottom: -14 }} />
            </span>
          </div>
        </Headline>
      </AbsoluteFill>
    </Backdrop>
  )
}

// ---------- 2. Raccourci Alt + Espace ----------

function mixShadow(t: number) {
  // Ombre du capuchon : gris neutre → bleu profond de la touche Espace.
  const from = [0xd3, 0xd6, 0xdf]
  const to = [0x3a, 0x63, 0xcf]
  return `rgb(${from.map((c, i) => Math.round(c + (to[i] - c) * t)).join(',')})`
}

function KeyCap({ label, width, pressAt, releaseAt, accent = false }: { label: string; width: number; pressAt: number; releaseAt: number; accent?: boolean }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const down = progress(frame, pressAt, pressAt + 3)
  // Relâche sur ressort peu amorti : la touche remonte et dépasse un peu avant de se poser.
  const release = spring({ frame: frame - releaseAt, fps, config: { damping: 9, stiffness: 260, mass: 0.6 } })
  const travel = 14 * down * (1 - release)
  const lit = accent ? down : 0
  const depth = 14 - travel
  return (
    <div
      style={{
        position: 'relative',
        width,
        height: 210,
        borderRadius: 40,
        transform: `translateY(${travel}px)`,
        display: 'flex',
        alignItems: 'flex-end',
        padding: '0 46px 36px',
        fontSize: 64,
        fontWeight: 560,
        letterSpacing: '-0.02em',
        color: lit > 0.5 ? '#fff' : '#2a2d36',
        background: 'linear-gradient(#ffffff, #f3f4f8)',
        border: '1px solid rgba(20,24,50,0.12)',
        boxShadow: `0 ${depth}px 0 ${accent ? mixShadow(lit) : '#c9ccd6'}, 0 ${depth + 30}px 60px -24px rgba(30,36,80,${0.4 - down * 0.12})`,
        overflow: 'hidden',
      }}
    >
      {accent ? <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(#6d98ff, #4f7ef5)', opacity: lit }} /> : null}
      <span style={{ position: 'relative' }}>{label}</span>
    </div>
  )
}

function ShortcutScene() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  // Arrivée nette : opaque en 4 frames, le mouvement vient de l'échelle et de la montée.
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 170 } })
  const opacity = progress(frame, 0, 4)
  return (
    <Backdrop color={BACKDROPS.lilac}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 44, opacity, transform: `translateY(${(1 - enter) * 40}px) scale(${0.92 + enter * 0.08})` }}>
          <KeyCap label="Alt" width={270} pressAt={9} releaseAt={27} />
          <span style={{ fontSize: 84, fontWeight: 400, color: '#7c8192' }}>+</span>
          <KeyCap label="Espace" width={660} pressAt={16} releaseAt={27} accent />
        </div>
        <HandArrow start={20} style={{ left: 820, top: 596 }} />
        <Scribble lines={['Partout,', 'dans toutes vos apps']} start={24} style={{ left: 934, top: 660 }} />
      </AbsoluteFill>
    </Backdrop>
  )
}

// ---------- 3. Calculs en direct ----------

type Calculation = { query: string; start: number; cps: number; value: string; label: string; note: string[] }

// Le résultat n'apparaît que lorsque la requête est interprétable (requête complète) ; avant, un simple placeholder.
const CALCULATIONS: Calculation[] = [
  { query: '12 % de 340 €', start: 3, cps: 24, value: '40,80 €', label: 'Calcul · 340 × 0,12', note: ['Sans ouvrir', 'la calculatrice'] },
  { query: '5 km en miles', start: 50, cps: 28, value: '3,11 mi', label: 'Conversion · kilomètres → miles', note: ['Ni de', 'convertisseur'] },
]
// Sélection de la première requête avant de taper la suivante.
const SWAP_SELECT = 46
const CALC_CARD_H = 112 + 14 + 140 + 14

// Annotation manuscrite (flèche + texte) qui entre puis sort, attachée sous la carte de calcul.
function CalcNote({ lines, start, exit }: { lines: string[]; start: number; exit?: number }) {
  const frame = useCurrentFrame()
  const out = exit === undefined ? 0 : progress(frame, exit, exit + 5)
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
      <HandArrow start={start} style={{ left: 320, top: CALC_CARD_H + 22 }} />
      <Scribble lines={lines} start={start + 4} style={{ left: 432, top: CALC_CARD_H + 86 }} />
    </div>
  )
}

function CalcScene() {
  const frame = useCurrentFrame()
  const [first, second] = CALCULATIONS
  const current = frame < second.start ? first : second
  const readyAt = typedDone(current.query, current.start, current.cps)
  const shown = progress(frame, readyAt, readyAt + 7)
  const zoom = interpolate(frame, [0, SCENES.calc.duration], [1, 1.05])
  const firstReady = typedDone(first.query, first.start, first.cps)
  const secondReady = typedDone(second.query, second.start, second.cps)

  return (
    <Backdrop color={BACKDROPS.sky}>
      <Camera scale={zoom}>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'relative', width: 1040, height: CALC_CARD_H }}>
            <div
              style={{
                width: 1040,
                background: PANEL,
                border: `1px solid ${EDGE}`,
                borderRadius: 26,
                overflow: 'hidden',
                color: INK_ON_DARK,
                boxShadow: '0 1px 0 rgba(255,255,255,0.05) inset, 0 60px 120px -30px rgba(30,36,80,0.45), 0 20px 44px -20px rgba(30,36,80,0.35)',
              }}
            >
              <div style={{ height: 112, display: 'flex', alignItems: 'center', gap: 22, padding: '0 36px', borderBottom: `1px solid ${LINE}` }}>
                <SearchIcon size={36} />
                <div style={{ fontSize: 46, fontWeight: 450, letterSpacing: '-0.015em' }}>
                  <Query key={current.query} text={current.query} start={current.start} cps={current.cps} selected={frame >= SWAP_SELECT && frame < second.start} />
                </div>
              </div>
              <div style={{ position: 'relative', height: 168 }}>
                {/* Placeholder tant que la requête n'est pas interprétable. */}
                <div style={{ position: 'absolute', inset: 14, display: 'flex', alignItems: 'center', gap: 28, padding: '0 28px', opacity: shown > 0 ? 0 : 1 }}>
                  <div style={{ opacity: 0.45 }}>
                    <PrefixIcon label="=" />
                  </div>
                  <span style={{ fontSize: 28, color: FAINT }}>Calculs et conversions instantanés</span>
                </div>
                <div
                  style={{
                    position: 'absolute',
                    inset: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 28,
                    padding: '0 28px',
                    borderRadius: 18,
                    background: ACCENT_SOFT,
                    boxShadow: ACCENT_RING,
                    opacity: shown,
                    transform: `translateY(${(1 - shown) * 10}px)`,
                  }}
                >
                  <PrefixIcon label="=" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 62, fontWeight: 640, letterSpacing: '-0.02em', color: '#fff', lineHeight: 1.1 }}>{current.value}</div>
                    <div style={{ fontSize: 22, color: MUTED, marginTop: 4 }}>{current.label}</div>
                  </div>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: FAINT }}>
                    Copier <Kbd active>↵</Kbd>
                  </span>
                </div>
              </div>
            </div>
            {frame < second.start ? (
              <CalcNote lines={first.note} start={firstReady + 3} exit={SWAP_SELECT} />
            ) : (
              <CalcNote lines={second.note} start={secondReady + 3} />
            )}
          </div>
        </AbsoluteFill>
      </Camera>
    </Backdrop>
  )
}

// Petite flèche tracée à la main qui remonte vers le résultat.
function HandArrow({ start, style }: { start: number; style?: CSSProperties }) {
  const frame = useCurrentFrame()
  const p = progress(frame, start, start + 12)
  const length = 196
  return (
    <svg width={120} height={80} viewBox="0 0 120 80" style={{ position: 'absolute', overflow: 'visible', ...style }}>
      <path
        d="M 108 72 C 80 70, 40 56, 14 10 M 14 10 L 12 32 M 14 10 L 34 20"
        fill="none"
        stroke="#111111"
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - p)}
      />
    </svg>
  )
}

// ---------- 4. Démo « rap » : réplique du visuel premium (coordonnées 1920 × 1200) ----------

const STAGE_W = 1920
const STAGE_H = 1200
const LAUNCHER = { left: 150, top: 262, width: 1180 }
const PREVIEW = { left: 1190, top: 96, width: 620 }
const SEARCH_H = 128
const SEC_H = 67
const ROW_H = 108

const CameraIcon = () => (
  <svg width={52} height={52} viewBox="0 0 48 48">
    <rect x={2} y={2} width={44} height={44} rx={11} fill="#2b6ff0" />
    <path d="M12 18h6l2.6-4h6.8L30 18h6v16H12z" fill="#fff" />
    <circle cx={24} cy={25.5} r={5.2} fill="#2b6ff0" />
    <circle cx={24} cy={25.5} r={2.6} fill="#fff" />
  </svg>
)
const ImageIcon = () => (
  <svg width={54} height={54} viewBox="0 0 48 48">
    <rect x={4} y={8} width={40} height={32} rx={6} fill="#3a5f86" />
    <path d="M4 32l11-11 9 9 6-5 14 12v3a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#7fa36a" />
    <circle cx={33} cy={17} r={4} fill="#ffd27a" />
  </svg>
)
const PdfIcon = () => (
  <svg width={46} height={54} viewBox="0 0 40 48">
    <path d="M6 2h20l10 10v32a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#e8eaef" />
    <path d="M26 2v10h10" fill="#b9bcc6" />
    <rect x={9} y={26} width={22} height={11} rx={2.5} fill="#e5484d" />
  </svg>
)
const FolderIcon = () => (
  <svg width={56} height={48} viewBox="0 0 48 40">
    <path d="M2 6a3 3 0 0 1 3-3h12l4 4h22a3 3 0 0 1 3 3v25a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill="#7fa8ff" />
    <path d="M2 13h44v22a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill={ACCENT} />
  </svg>
)

type Block =
  | { kind: 'section'; label: string; delay: number }
  | { kind: 'row'; id: string; icon: ReactNode; match: string; rest: string; sub: string; delay: number }

// Résultats dès la première lettre, une ligne toutes les 3 frames. La ligne « Exécuter dans le terminal »
// du visuel premium est volontairement absente : la liste tient entière dans le cadre, sans texte rogné.
const BLOCKS: Block[] = [
  { kind: 'section', label: 'Applications', delay: -6 },
  { kind: 'row', id: 'app', icon: <CameraIcon />, match: 'Rap', rest: 'id Photo Downloader', sub: 'Application · Flatpak', delay: -6 },
  { kind: 'section', label: 'Fichiers', delay: -3 },
  { kind: 'row', id: 'jpg', icon: <ImageIcon />, match: 'rap', rest: 'port-visite-annecy.jpg', sub: '~/Images/Clients · 3,1 Mo · aujourd’hui', delay: -3 },
  { kind: 'row', id: 'pdf', icon: <PdfIcon />, match: 'rap', rest: 'port-projet.pdf', sub: '~/Documents/Clients · 2,4 Mo · hier', delay: 0 },
  { kind: 'row', id: 'dir', icon: <FolderIcon />, match: 'rap', rest: 'ports', sub: '~/Documents · 9 éléments · 3 nov.', delay: 3 },
  { kind: 'section', label: 'Web', delay: 6 },
  { kind: 'row', id: 'web', icon: <PrefixIcon label="??" />, match: '', rest: 'Rechercher « rap » sur le web', sub: 'Moteur par défaut', delay: 6 },
]

const DEMO = {
  typeStart: -3,
  selectMove: 32,
  selectArrive: 40,
  cameraShift: 40,
  previewIn: 52,
  cameraSettled: 62,
  cursorIn: 62,
  cursorArrive: 84,
  click: 90,
  reveal: 102,
  revealEnd: 132,
}

// Caméra : liste entière → recadrage vers la droite (avant l'aperçu) → zoom arrière sur l'image premium.
const CAMERA_KEYS: Array<[number, number, number, number]> = [
  [0, 0.84, 740, 690],
  [26, 0.8, 740, 711],
  [DEMO.cameraShift, 0.8, 740, 711],
  [DEMO.cameraSettled, 0.76, 980, 628],
  [DEMO.reveal, 0.76, 980, 628],
  [DEMO.revealEnd, 0.645, 960, 600],
]

function useDemoCamera(frame: number) {
  const frames = CAMERA_KEYS.map((k) => k[0])
  const opts = { easing: camEase, extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const }
  return {
    scale: interpolate(frame, frames, CAMERA_KEYS.map((k) => k[1]), opts),
    fx: interpolate(frame, frames, CAMERA_KEYS.map((k) => k[2]), opts),
    fy: interpolate(frame, frames, CAMERA_KEYS.map((k) => k[3]), opts),
  }
}

function ResultRow({ block, children }: { block: Extract<Block, { kind: 'row' }>; children?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: ROW_H, margin: '0 14px', padding: '0 30px', position: 'relative' }}>
      <div style={{ width: 60, height: 60, flex: 'none', display: 'grid', placeItems: 'center' }}>{block.icon}</div>
      <div style={{ flex: 1, minWidth: 0, lineHeight: 1.2 }}>
        <div style={{ fontSize: 34, fontWeight: 420, color: TEXT, whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>
          <b style={{ color: '#fff', fontWeight: 640 }}>{block.match}</b>
          {block.rest}
        </div>
        <div style={{ fontSize: 25, color: MUTED, marginTop: 6, whiteSpace: 'nowrap' }}>{block.sub}</div>
      </div>
      {children}
    </div>
  )
}

function Launcher({ frame }: { frame: number }) {
  const { fps } = useVideoConfig()
  const unfold = BLOCKS.map((b) => spring({ frame: frame - b.delay, fps, config: { damping: 200, stiffness: 170 } }))
  const heights = BLOCKS.map((b, i) => (b.kind === 'section' ? SEC_H : ROW_H) * unfold[i])
  const offsetOf = (id: string) => {
    const index = BLOCKS.findIndex((b) => b.kind === 'row' && b.id === id)
    return heights.slice(0, index).reduce((sum, h) => sum + h, 0)
  }

  // Sélection : d'abord la première ligne, puis ↓ vers l'image. Fondu enchaîné sur place (pas de glissement
  // qui traverserait le libellé « Fichiers »), la nouvelle surbrillance grandit depuis l'intérieur de sa ligne.
  const move = progress(frame, DEMO.selectMove, DEMO.selectArrive)
  const highlightIn = progress(frame, 2, 8)
  const badge = progress(frame, DEMO.selectArrive, DEMO.selectArrive + 5)
  const listHeight = heights.reduce((sum, h) => sum + h, 0)

  return (
    <div
      style={{
        position: 'absolute',
        left: LAUNCHER.left,
        top: LAUNCHER.top,
        width: LAUNCHER.width,
        background: PANEL,
        border: `1px solid ${EDGE}`,
        borderRadius: 30,
        overflow: 'hidden',
        color: INK_ON_DARK,
        boxShadow: '0 1px 0 rgba(255,255,255,0.05) inset, 0 70px 140px -30px rgba(30,36,80,0.45), 0 24px 50px -20px rgba(30,36,80,0.35)',
      }}
    >
      <div style={{ height: SEARCH_H, display: 'flex', alignItems: 'center', gap: 24, padding: '0 40px', borderBottom: `1px solid ${LINE}` }}>
        <SearchIcon size={40} />
        <div style={{ fontSize: 50, fontWeight: 450, letterSpacing: '-0.015em' }}>
          <Query text="rap" start={DEMO.typeStart} cps={12} />
        </div>
      </div>
      <div style={{ position: 'relative', height: listHeight + 30 * unfold[0], overflow: 'hidden' }}>
        {[
          { id: 'app', opacity: highlightIn * (1 - move), scale: 1 },
          { id: 'jpg', opacity: move, scale: 0.94 + move * 0.06 },
        ].map((h) => (
          <div
            key={h.id}
            style={{
              position: 'absolute',
              left: 14,
              right: 14,
              top: offsetOf(h.id),
              height: ROW_H,
              borderRadius: 18,
              opacity: h.opacity,
              transform: `scale(${h.scale})`,
              background: ACCENT_SOFT,
              boxShadow: ACCENT_RING,
            }}
          />
        ))}
        {BLOCKS.map((block, index) => (
          <div key={block.kind === 'row' ? block.id : block.label} style={{ height: heights[index], overflow: 'hidden', position: 'relative' }}>
            <div style={{ opacity: unfold[index], transform: `translateY(${(1 - unfold[index]) * 14}px)` }}>
              {block.kind === 'section' ? (
                <div style={{ height: SEC_H, display: 'flex', alignItems: 'flex-end', padding: '0 44px 8px', fontSize: 24, fontWeight: 550, color: FAINT }}>{block.label}</div>
              ) : (
                <ResultRow block={block}>
                  {block.id === 'jpg' ? (
                    <Kbd active style={{ opacity: badge, transform: `scale(${0.8 + badge * 0.2})` }}>
                      ↵
                    </Kbd>
                  ) : null}
                </ResultRow>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Landscape() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 584 380" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="fd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fb2e8" />
          <stop offset="0.6" stopColor="#cfe2f2" />
          <stop offset="1" stopColor="#f6e6cf" />
        </linearGradient>
        <linearGradient id="fd-lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f8fb3" />
          <stop offset="1" stopColor="#22566f" />
        </linearGradient>
        <linearGradient id="fd-m1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fa3bb" />
          <stop offset="1" stopColor="#6a7f98" />
        </linearGradient>
        <linearGradient id="fd-m2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f6b55" />
          <stop offset="1" stopColor="#2f4a37" />
        </linearGradient>
      </defs>
      <rect width={584} height={380} fill="url(#fd-sky)" />
      <circle cx={450} cy={92} r={30} fill="#fff6e2" opacity={0.9} />
      <path d="M0 200 L80 120 L130 160 L200 80 L250 130 L300 100 L370 160 L440 110 L520 170 L584 140 V250 H0Z" fill="url(#fd-m1)" />
      <path d="M200 80 L222 102 L210 104 L200 96 L190 102 L180 100Z M440 110 L458 128 L444 128 L432 122Z" fill="#f4f7fb" />
      <path d="M0 240 L60 190 L140 228 L220 180 L320 236 L420 196 L500 230 L584 206 V262 H0Z" fill="url(#fd-m2)" />
      <rect y={255} width={584} height={125} fill="url(#fd-lake)" />
      <path d="M0 262 H584" stroke="#a9d0e6" strokeWidth={2} opacity={0.6} />
      <path d="M60 300h90M240 320h120M400 292h80M380 350h110M470 330h70" stroke="#bfe0f0" strokeWidth={2} strokeLinecap="round" opacity={0.45} />
      <path d="M300 300 l26 0 l-6 10 l-16 0z" fill="#f2f2f2" />
      <path d="M312 274 v26" stroke="#f2f2f2" strokeWidth={2} />
      <path d="M313 276 l14 20 h-14z" fill="#fff" />
    </svg>
  )
}

function Preview({ frame }: { frame: number }) {
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - DEMO.previewIn, fps, config: { damping: 200, stiffness: 150 } })
  const hover = progress(frame, DEMO.cursorArrive - 3, DEMO.cursorArrive + 3)
  const press = buttonPress(frame)
  const meta: Array<[string, string]> = [
    ['Type', 'Image JPEG · 3,1 Mo'],
    ['Modifié', 'Aujourd’hui, 09:12'],
    ['Dossier', '~/Images/Clients'],
  ]
  const button: CSSProperties = { height: 64, borderRadius: 14, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', fontSize: 26, fontWeight: 560 }
  return (
    <div
      style={{
        position: 'absolute',
        left: PREVIEW.left,
        top: PREVIEW.top,
        width: PREVIEW.width,
        background: POPOVER,
        border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: 26,
        overflow: 'hidden',
        color: INK_ON_DARK,
        // Opaque en 5 frames : le popover ne laisse pas voir la liste en transparence pendant son entrée.
        opacity: progress(frame, DEMO.previewIn, DEMO.previewIn + 5),
        transform: `translateX(${(1 - p) * -40}px) scale(${0.96 + p * 0.04})`,
        transformOrigin: '0% 70%',
        boxShadow: '0 1px 0 rgba(255,255,255,0.06) inset, 0 50px 100px -20px rgba(20,24,60,0.55), 0 16px 34px -12px rgba(10,12,40,0.5)',
      }}
    >
      <div style={{ margin: '18px 18px 0', height: 380, borderRadius: 16, overflow: 'hidden', position: 'relative' }}>
        <Landscape />
        <span style={{ position: 'absolute', left: 16, bottom: 16, fontSize: 21, fontWeight: 550, color: '#fff', padding: '6px 12px', borderRadius: 9, background: 'rgba(10,12,20,0.55)' }}>
          4032 × 3024
        </span>
      </div>
      <div style={{ padding: '26px 34px 30px', lineHeight: 1.2 }}>
        <div style={{ fontSize: 32, fontWeight: 620, letterSpacing: '-0.01em' }}>rapport-visite-annecy.jpg</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 28, rowGap: 12, marginTop: 20, fontSize: 25 }}>
          {meta.map(([key, val]) => [
            <span key={`${key}-k`} style={{ color: FAINT }}>{key}</span>,
            <span key={`${key}-v`} style={{ color: '#e4e6ea', textAlign: 'right' }}>{val}</span>,
          ])}
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 28 }}>
          <div
            style={{
              ...button,
              flex: 1,
              justifyContent: 'center',
              color: '#fff',
              background: ACCENT,
              transform: `scale(${1 - press * 0.05})`,
              filter: `brightness(${1 + hover * 0.08 - press * 0.2})`,
            }}
          >
            Ouvrir
            <Kbd style={{ height: 34, minWidth: 34, padding: '0 8px', fontSize: 20, color: '#fff', borderColor: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.16)', boxShadow: 'none' }}>↵</Kbd>
          </div>
          <div style={{ ...button, background: 'rgba(255,255,255,0.07)', border: `1px solid ${EDGE}`, color: '#e4e6ea' }}>Afficher le dossier</div>
        </div>
      </div>
    </div>
  )
}

// État enfoncé du bouton « Ouvrir » : appui, maintien bref, relâche (partagé par le bouton et le curseur).
function buttonPress(frame: number) {
  return interpolate(frame, [DEMO.click - 2, DEMO.click + 1, DEMO.click + 5, DEMO.click + 9], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
}

// Curseur : entre par le bord droit, suit une courbe (Bézier quadratique) et décélère jusqu'à « Ouvrir ».
const CURSOR_FROM = { x: 1990, y: 1110 }
const CURSOR_CTRL = { x: 1640, y: 1090 }
const CURSOR_TO = { x: 1447, y: 771 }

function cursorTrajectory(frame: number) {
  const t = progress(frame, DEMO.cursorIn, DEMO.cursorArrive)
  const u = 1 - t
  return {
    x: u * u * CURSOR_FROM.x + 2 * u * t * CURSOR_CTRL.x + t * t * CURSOR_TO.x,
    y: u * u * CURSOR_FROM.y + 2 * u * t * CURSOR_CTRL.y + t * t * CURSOR_TO.y,
  }
}

function DemoScene() {
  const frame = useCurrentFrame()
  const { scale, fx, fy } = useDemoCamera(frame)
  const reveal = progress(frame, DEMO.reveal, DEMO.revealEnd)
  const imageIn = progress(frame, DEMO.reveal, DEMO.reveal + 12)
  const cursor = cursorTrajectory(frame)
  const radius = interpolate(reveal, [0.3, 1], [0, 22], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

  return (
    // Le visuel dézoomé se pose sur l'aplat bleu de la palette : contraste net avec la carte gris clair.
    <AbsoluteFill style={{ background: interpolateColors(reveal, [0, 0.5], [STAGE_BG, BACKDROPS.sky]) }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: STAGE_W,
          height: STAGE_H,
          transformOrigin: '0 0',
          transform: `translate(${VIDEO_WIDTH / 2 - fx * scale}px, ${VIDEO_HEIGHT / 2 - fy * scale}px) scale(${scale})`,
          background: `radial-gradient(1100px 760px at 48% 62%, rgba(91,140,255,0.10), transparent 70%), ${STAGE_BG}`,
          // Le cadre ne coupe qu'au zoom arrière : avant, la caméra ne montre jamais le bord du visuel.
          overflow: frame >= DEMO.reveal ? 'hidden' : 'visible',
          borderRadius: radius / scale,
          boxShadow: `0 40px 90px -30px rgba(30,36,80,${0.35 * reveal})`,
          fontFamily: 'Geist, sans-serif',
        }}
      >
        <Launcher frame={frame} />
        <Preview frame={frame} />
        {frame >= DEMO.cursorIn ? <Cursor x={cursor.x} y={cursor.y} press={buttonPress(frame)} scale={1.57} /> : null}
        {/* Fondu enchaîné vers le visuel premium, posé exactement sur la réplique. */}
        <Img src={staticFile('images/projects/finder.jpg')} style={{ position: 'absolute', inset: 0, width: STAGE_W, height: STAGE_H, opacity: imageIn }} />
        {/* La ligne « Exécuter dans le terminal », rognée par le bord du visuel, est masquée par un aplat du panneau. */}
        <div
          style={{
            position: 'absolute',
            left: LAUNCHER.left + 1,
            width: LAUNCHER.width - 2,
            top: 1118,
            height: STAGE_H - 1118,
            background: `linear-gradient(to bottom, rgba(23,24,28,0), ${PANEL} 16px)`,
            // Opaque avant que l'image ne soit visible : la ligne masquée ne transparaît jamais pendant le fondu.
            opacity: progress(frame, DEMO.reveal, DEMO.reveal + 3),
          }}
        />
      </div>
    </AbsoluteFill>
  )
}

// ---------- 5. Fin ----------

function FinderLogo() {
  return (
    <svg width={76} height={76} viewBox="0 0 76 76">
      <defs>
        <linearGradient id="finder-logo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6d98ff" />
          <stop offset="1" stopColor="#3f6fe6" />
        </linearGradient>
      </defs>
      <rect width={76} height={76} rx={19} fill="url(#finder-logo)" />
      <circle cx={34} cy={34} r={14} fill="none" stroke="#fff" strokeWidth={6} />
      <path d="M44.5 44.5 L55 55" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </svg>
  )
}

// Carte de fin du kit, agrandie et révélée comme le titre d'ouverture (léger zoom + sortie de flou).
function FinderEnd() {
  const frame = useCurrentFrame()
  const p = progress(frame, 0, 16)
  return (
    <AbsoluteFill style={{ background: BACKDROPS.mist }}>
      <AbsoluteFill style={{ transform: `scale(${1.45 + (1 - p) * 0.12})`, filter: `blur(${(1 - p) * 10}px)` }}>
        <EndCard start={0} logo={<FinderLogo />} name="Finder" />
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

export function FinderVideo() {
  return (
    <FontGate>
      <AbsoluteFill style={{ background: BACKDROPS.paper }}>
        <Sequence from={SCENES.title.from} durationInFrames={SCENES.title.duration}>
          <TitleScene />
        </Sequence>
        <Sequence from={SCENES.shortcut.from} durationInFrames={SCENES.shortcut.duration}>
          <ShortcutScene />
        </Sequence>
        <Sequence from={SCENES.calc.from} durationInFrames={SCENES.calc.duration}>
          <CalcScene />
        </Sequence>
        <Sequence from={SCENES.demo.from} durationInFrames={SCENES.demo.duration}>
          <DemoScene />
        </Sequence>
        <Sequence from={SCENES.end.from} durationInFrames={SCENES.end.duration}>
          <FinderEnd />
        </Sequence>
      </AbsoluteFill>
    </FontGate>
  )
}
