// Vidéo du projet OrvexORM : l'ORM Lua pour FiveM et son interface Orvex Studio.
// Titre → schéma + requête Lua → le résultat sort de `:get()` → clic sur Lucas Moreau → « Edit row »
// (on_duty passe à true, « Save changes ») → zoom arrière continu sur l'image premium → logo.
import { type CSSProperties, type ReactNode } from 'react'
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from 'remotion'
import {
  BACKDROPS,
  Backdrop,
  Camera,
  Card,
  Cursor,
  EndCard,
  FPS,
  FontGate,
  HandUnderline,
  Headline,
  INK,
  MONO,
  SANS,
  WordReveal,
  clickAt,
  cursorPath,
  progress,
  typedDone,
  useSpring,
  HAND,
} from '../kit'

// Couleurs du visuel premium (Orvex Studio, thème sombre, accent émeraude).
const STUDIO = {
  page: '#D2E3D9',
  window: '#0a0a0c',
  bg: '#0b0c0e',
  surface: '#101114',
  raised: '#16171b',
  line: '#222328',
  lineSoft: '#1a1b1f',
  text: '#ececee',
  muted: '#9a9ca3',
  faint: '#74767e',
  disabled: '#4c4e55',
  accent: '#10b981',
  accentStrong: '#6ee7b7',
  accentPale: '#D1FAE5',
  accentDeep: '#047857',
  onAccent: '#032217',
}
const CODE_STRING = '#059669'
const CODE_MUTED = '#8a8a85'

// Un fond par séquence : titre (blanc cassé) → requête (bleu ciel) → édition + Studio (vert de l'image) → logo (gris).
const SCENES = {
  title: { from: 0, duration: 40 },
  query: { from: 40, duration: 106 },
  edit: { from: 146, duration: 178 },
  end: { from: 324, duration: 30 },
}

export const ORVEXORM_DURATION = SCENES.end.from + SCENES.end.duration


// ---------- Outils ----------

type CameraKey = { at: number; scale: number; x: number; y: number }

// Cadre qui place le point (fx, fy) de l'espace 1440 × 900 à l'écran en (sx, sy), à l'échelle donnée.
function frameOn(at: number, scale: number, fx: number, fy: number, sx = fx, sy = fy): CameraKey {
  return { at, scale, x: sx - 720 - (fx - 720) * scale, y: sy - 450 - (fy - 450) * scale }
}

function cameraAt(frame: number, keys: CameraKey[]) {
  let current = keys[0]
  for (let index = 1; index < keys.length; index++) {
    const previous = keys[index - 1]
    const next = keys[index]
    if (frame <= previous.at) break
    const p = progress(frame, previous.at, next.at)
    current = {
      at: frame,
      scale: previous.scale + (next.scale - previous.scale) * p,
      x: previous.x + (next.x - previous.x) * p,
      y: previous.y + (next.y - previous.y) * p,
    }
  }
  return current
}

const ICON = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

function DatabaseIcon({ size, color = STUDIO.accent, strokeWidth = 1.8 }: { size: number; color?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...ICON} stroke={color} strokeWidth={strokeWidth}>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="3" />
      <path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13" />
      <path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" />
    </svg>
  )
}

// ---------- Scène 1 : le titre, entouré d'icônes pleines qui flottent ----------

// Icônes pleines : `fg` remplit la forme, `bg` (couleur de la tuile) découpe les détails.
type Tile = { x: number; y: number; size: number; tilt: number; phase: number; bg: string; fg: string; icon: (fg: string, bg: string) => ReactNode }

const TILES: Tile[] = [
  // Base de données, couleur de la marque.
  {
    x: 190, y: 120, size: 108, tilt: -7, phase: 0, bg: STUDIO.accent, fg: '#FFFFFF',
    icon: (fg, bg) => (
      <>
        <path d="M4 5.5v13c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5v-13z" fill={fg} />
        <ellipse cx="12" cy="5.5" rx="8" ry="3.3" fill={fg} stroke={bg} strokeWidth={1.4} />
        <path d="M4 12c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5" fill="none" stroke={bg} strokeWidth={1.4} />
      </>
    ),
  },
  // Lua : la lune et son satellite.
  {
    x: 1150, y: 108, size: 96, tilt: 6, phase: 1.4, bg: INK, fg: STUDIO.accentStrong,
    icon: (fg, bg) => (
      <>
        <circle cx="11" cy="13" r="8" fill={fg} />
        <circle cx="14" cy="10" r="2.3" fill={bg} />
        <circle cx="20.5" cy="3.8" r="2" fill={fg} />
      </>
    ),
  },
  // Table (Orvex Studio).
  {
    x: 90, y: 590, size: 92, tilt: 5, phase: 2.2, bg: STUDIO.accentPale, fg: STUDIO.accentDeep,
    icon: (fg, bg) => (
      <>
        <rect x="2.5" y="3.5" width="19" height="17" rx="2.5" fill={fg} />
        <path d="M2.5 9.5h19M9 9.5v11M2.5 15h19" stroke={bg} strokeWidth={1.6} fill="none" />
      </>
    ),
  },
  // Serveur FiveM : manette de jeu.
  {
    x: 1250, y: 560, size: 100, tilt: -5, phase: 0.8, bg: '#FFFFFF', fg: INK,
    icon: (fg, bg) => (
      <>
        <path d="M7 7.5h10a4.5 4.5 0 014.5 4.5v1.8a3.7 3.7 0 01-6.6 2.3L13.6 14.5h-3.2l-1.3 1.6A3.7 3.7 0 012.5 13.8V12A4.5 4.5 0 017 7.5z" fill={fg} />
        <path d="M7.5 10.3v3.4M5.8 12h3.4" stroke={bg} strokeWidth={1.6} strokeLinecap="round" />
        <circle cx="16.6" cy="10.9" r="1" fill={STUDIO.accent} />
        <circle cx="15" cy="13.3" r="1" fill={STUDIO.accent} />
      </>
    ),
  },
  // Code Lua.
  {
    x: 470, y: 728, size: 84, tilt: -4, phase: 1.9, bg: '#FFFFFF', fg: INK,
    icon: (fg) => <path d="M8 6l-5 6 5 6M16 6l5 6-5 6" fill="none" stroke={fg} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />,
  },
  // Clé primaire.
  {
    x: 900, y: 742, size: 82, tilt: 7, phase: 2.7, bg: STUDIO.accent, fg: '#FFFFFF',
    icon: (fg, bg) => (
      <>
        <circle cx="8" cy="12" r="5.2" fill={fg} />
        <circle cx="8" cy="12" r="1.9" fill={bg} />
        <path d="M12 10.6h9.5v2.8h-2v2.6h-2.6v-2.6H12z" fill={fg} />
      </>
    ),
  },
]

function FloatingTiles() {
  const frame = useCurrentFrame()
  return (
    <>
      {TILES.map((tile, index) => {
        const bob = Math.sin(frame / 11 + tile.phase) * 9
        const sway = Math.sin(frame / 15 + tile.phase * 1.7) * 2.5
        return (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: tile.x,
              top: tile.y + bob,
              width: tile.size,
              height: tile.size,
              borderRadius: tile.size * 0.27,
              background: tile.bg,
              border: `2.5px solid ${INK}`,
              boxShadow: `4px 5px 0 ${INK}, 0 18px 30px rgba(0,0,0,0.10)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `rotate(${tile.tilt + sway}deg)`,
            }}
          >
            <svg width={tile.size * 0.56} height={tile.size * 0.56} viewBox="0 0 24 24">
              {tile.icon(tile.fg, tile.bg)}
            </svg>
          </div>
        )
      })}
    </>
  )
}

function TitleScene() {
  return (
    <Backdrop color={BACKDROPS.paper}>
      <FloatingTiles />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Headline size={92}>
          <div>
            <WordReveal text="Vos données FiveM." start={-16} perWord={3} />
          </div>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <WordReveal text="Sans écrire de SQL." start={4} perWord={4} />
            <HandUnderline start={24} width={200} style={{ position: 'absolute', right: 18, bottom: -10 }} />
          </div>
        </Headline>
      </AbsoluteFill>
    </Backdrop>
  )
}

// ---------- Scène 2 : schéma + requête Lua, puis le résultat sort de `:get()` ----------

type Token = [string, string?]
const SCHEMA_LINES: Token[][] = [
  [['schema:'], ['create', CODE_STRING], ['('], ['"users"', CODE_STRING], [', '], ['function', CODE_MUTED], ['(t)']],
  [['    t:primaryString('], ['"identifier"', CODE_STRING], [')']],
  [['    t:string('], ['"firstname"', CODE_STRING], [')']],
  [['    t:enum('], ['"job"', CODE_STRING], [', { '], ['"mechanic"', CODE_STRING], [', '], ['"police"', CODE_STRING], [', '], ['"ambulance"', CODE_STRING], [' })']],
  [['    t:integer('], ['"money"', CODE_STRING], [')']],
  [['    t:boolean('], ['"on_duty"', CODE_STRING], [')']],
  [['    t:json('], ['"position"', CODE_STRING], [')']],
  [['end', CODE_MUTED], [')']],
]
const QUERY_LINES: Token[][] = [
  [['local ', CODE_MUTED], ['cops = User.'], ['where', CODE_STRING], ['('], ['"job"', CODE_STRING], [', '], ['"police"', CODE_STRING], [')']],
  [['    :'], ['orderBy', CODE_STRING], ['('], ['"money"', CODE_STRING], [', '], ['"desc"', CODE_STRING], [')']],
  [['    :'], ['get', CODE_STRING], ['()']],
]
const QUERY_CPS = 55
const QUERY_START = 6

// Géométrie de la carte de code (pixels à l'échelle 1).
const CODE = { width: 940, header: 58, padTop: 24, padX: 34, line: 44, gap: 18, font: 26, charWidth: 15.6 }
const CODE_HEIGHT = CODE.header + CODE.padTop + (SCHEMA_LINES.length + QUERY_LINES.length) * CODE.line + CODE.gap + 26
const CODE_HOME = { left: 720 - CODE.width / 2, top: 450 - CODE_HEIGHT / 2 }

// Table du résultat (mêmes colonnes que le visuel premium), centrée une fois la carte de code sortie.
const ROWS: Array<[string, string, string]> = [
  ['license:a71c…04f', 'Hugo Lefèvre', '103,400'],
  ['license:07aa…d3b', 'Yanis Mercier', '64,120'],
  ['license:3f9a…c21', 'Lucas Moreau', '48,250'],
  ['license:c09d…e5a', 'Sarah Benali', '31,075'],
  ['license:f13b…6c4', 'Léa Fontaine', '22,810'],
  ['license:8b2e…7d0', 'Inès Garnier', '12,900'],
  ['license:2d41…b8e', 'Camille Roux', '7,300'],
]
const LUCAS = 2
const GRID_COLUMNS = '238px 226px 126px 136px 60px'
const TABLE = { width: 786, height: 664, scale: 1.05 }
const TABLE_LEFT = 720 - (TABLE.width * TABLE.scale) / 2
const TABLE_TOP = 450 - (TABLE.height * TABLE.scale) / 2
const ROW_HEIGHT = 66
// Centre du crayon de la ligne de Lucas Moreau, dans l'espace de la table.
const LUCAS_PENCIL = { x: TABLE.width - 18 - 11, y: 52 + 22 + 1 + 56 + LUCAS * ROW_HEIGHT + ROW_HEIGHT / 2 }

// Moments clés de la scène (frames locales).
const QUERY = { exit: 60, grow: 62, rows: 70, cursorIn: 80, hover: 92, click: 98 }
const rowStart = (index: number) => QUERY.rows + index * 3

function lineText(line: Token[]) {
  return line.map(([text]) => text).join('')
}

function CodeLine({ tokens, visible = Infinity, caret = false }: { tokens: Token[]; visible?: number; caret?: boolean }) {
  // Nombre de caractères qui précèdent chaque jeton, pour savoir combien en afficher.
  const offsets = tokens.map((_, index) => tokens.slice(0, index).reduce((sum, [text]) => sum + text.length, 0))
  return (
    <div style={{ height: CODE.line, whiteSpace: 'pre' }}>
      {tokens.map(([text, color], index) => {
        const shown = text.slice(0, Math.max(0, visible - offsets[index]))
        return (
          <span key={index} style={{ color: color ?? 'inherit' }}>
            {shown}
          </span>
        )
      })}
      {caret ? <span style={{ display: 'inline-block', width: 3, height: 30, background: STUDIO.accent, verticalAlign: -6, marginLeft: 1 }} /> : null}
    </div>
  )
}

// Frappe de la requête ligne après ligne ; le caret reste sur `:get()` une fois la frappe finie.
function TypedQuery({ start }: { start: number }) {
  const frame = useCurrentFrame()
  const blink = Math.floor(frame / 8) % 2 === 0
  // Chaque ligne démarre 3 frames après la fin de la précédente.
  const starts = QUERY_LINES.reduce<number[]>((acc, _tokens, index) => {
    const from = index === 0 ? start : typedDone(lineText(QUERY_LINES[index - 1]), acc[index - 1], QUERY_CPS) + 3
    return [...acc, from]
  }, [])
  return (
    <>
      {QUERY_LINES.map((tokens, index) => {
        const from = starts[index]
        const done = typedDone(lineText(tokens), from, QUERY_CPS)
        const lineStart = done + 3
        const visible = Math.floor(((frame - from) / FPS) * QUERY_CPS)
        const isLast = index === QUERY_LINES.length - 1
        const active = frame >= from && (frame < lineStart || (isLast && (blink || frame < done + 4) && frame < QUERY.grow + 6))
        return <CodeLine key={index} tokens={tokens} visible={visible} caret={active} />
      })}
    </>
  )
}

function CodeCard() {
  return (
    <Card style={{ width: CODE.width, height: CODE_HEIGHT, overflow: 'hidden', boxSizing: 'border-box' }}>
      <div
        style={{
          height: CODE.header,
          display: 'flex',
          alignItems: 'center',
          padding: '0 30px',
          borderBottom: '1px solid rgba(0,0,0,0.07)',
          fontFamily: MONO,
          fontSize: 20,
          fontWeight: 600,
          color: CODE_MUTED,
        }}
      >
        server.lua
      </div>
      <div style={{ padding: `${CODE.padTop}px ${CODE.padX}px 0`, fontFamily: MONO, fontSize: CODE.font, letterSpacing: '-0.01em', color: '#1b1b1b' }}>
        {SCHEMA_LINES.map((tokens, index) => (
          <CodeLine key={index} tokens={tokens} />
        ))}
        <div style={{ height: CODE.gap }} />
        <TypedQuery start={QUERY_START} />
      </div>
    </Card>
  )
}

function Chevron({ up = false, size = 16 }: { up?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
      <path d={up ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'} />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" {...ICON} strokeWidth={2}>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
    </svg>
  )
}

function FilterBar() {
  const group: CSSProperties = {
    display: 'flex',
    height: 52,
    borderRadius: 12,
    border: `1px solid ${STUDIO.line}`,
    background: STUDIO.raised,
    overflow: 'hidden',
    fontSize: 21,
    boxSizing: 'border-box',
  }
  const cell: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', borderLeft: `1px solid ${STUDIO.line}` }
  return (
    <div style={{ display: 'flex', gap: 14, color: STUDIO.text }}>
      <div style={group}>
        <div style={{ ...cell, borderLeft: 0, color: STUDIO.muted }}>
          <svg width={20} height={20} viewBox="0 0 24 24" {...ICON} strokeWidth={2}>
            <path d="M3 5h18l-7 8v6l-4 2v-8z" />
          </svg>
        </div>
        <div style={cell}>
          <span style={{ fontFamily: MONO }}>job</span>
          <span style={{ color: STUDIO.faint, display: 'flex' }}>
            <Chevron />
          </span>
        </div>
        <div style={cell}>
          <span style={{ fontFamily: MONO }}>=</span>
          <span style={{ color: STUDIO.faint, display: 'flex' }}>
            <Chevron />
          </span>
        </div>
        <div style={{ ...cell, background: STUDIO.surface, minWidth: 130 }}>police</div>
      </div>
      <div style={{ ...group, alignItems: 'center', gap: 12, padding: '0 18px', color: STUDIO.muted }}>
        <svg width={20} height={20} viewBox="0 0 24 24" {...ICON} strokeWidth={2}>
          <path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" />
        </svg>
        <span style={{ fontFamily: MONO, color: STUDIO.text }}>money ↓</span>
      </div>
    </div>
  )
}

function ResultTable({ hovered }: { hovered: boolean }) {
  const frame = useCurrentFrame()
  const row: CSSProperties = {
    display: 'grid',
    gridTemplateColumns: GRID_COLUMNS,
    alignItems: 'center',
    height: ROW_HEIGHT,
    borderTop: `1px solid ${STUDIO.lineSoft}`,
    fontSize: 24,
    boxSizing: 'border-box',
  }
  const cell: CSSProperties = { padding: '0 20px', whiteSpace: 'nowrap', overflow: 'hidden' }
  // Le compteur du pied de table suit l'arrivée des lignes.
  const shownRows = ROWS.filter((_, index) => progress(frame, rowStart(index), rowStart(index) + 9) >= 0.5).length
  const footer = progress(frame, rowStart(0), rowStart(0) + 9)
  return (
    <div style={{ width: TABLE.width }}>
      <FilterBar />
      <div style={{ marginTop: 22, border: `1px solid ${STUDIO.line}`, borderRadius: 16, overflow: 'hidden', background: STUDIO.surface, color: STUDIO.text }}>
        <div style={{ ...row, borderTop: 0, height: 56, background: STUDIO.bg, fontFamily: MONO, fontSize: 21, color: STUDIO.muted }}>
          <div style={cell}>identifier</div>
          <div style={cell}>firstname</div>
          <div style={cell}>job</div>
          <div style={{ ...cell, textAlign: 'right' }}>money</div>
          <div />
        </div>
        {ROWS.map(([identifier, firstname, money], index) => {
          const p = progress(frame, rowStart(index), rowStart(index) + 9)
          const hov = hovered && index === LUCAS
          return (
            <div
              key={identifier}
              style={{
                ...row,
                background: hov ? STUDIO.raised : 'transparent',
                boxShadow: hov ? `inset 3px 0 0 ${STUDIO.accent}` : 'none',
              }}
            >
              <div style={{ display: 'contents' }}>
                <div style={{ ...cell, opacity: p, fontFamily: MONO, fontSize: 21, color: hov ? STUDIO.text : STUDIO.muted }}>{identifier}</div>
                <div style={{ ...cell, opacity: p }}>{firstname}</div>
                <div style={{ ...cell, opacity: p }}>
                  <span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: 8, background: '#1d1e23', fontSize: 20 }}>police</span>
                </div>
                <div style={{ ...cell, opacity: p, textAlign: 'right', fontFamily: MONO, fontSize: 22, fontVariantNumeric: 'tabular-nums' }}>{money}</div>
                <div style={{ ...cell, opacity: p, display: 'flex', justifyContent: 'flex-end', paddingRight: 18, color: hov ? STUDIO.accentStrong : STUDIO.disabled }}>
                  <PencilIcon />
                </div>
              </div>
            </div>
          )
        })}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            height: 66,
            padding: '0 20px',
            borderTop: `1px solid ${STUDIO.line}`,
            background: STUDIO.bg,
            fontSize: 21,
            color: STUDIO.muted,
            boxSizing: 'border-box',
          }}
        >
          <span style={{ opacity: footer }}>
            <b style={{ color: STUDIO.text, fontWeight: 550, fontVariantNumeric: 'tabular-nums' }}>{shownRows}</b> {shownRows === 1 ? 'row' : 'rows'} · filtered from 1,284
          </span>
        </div>
      </div>
    </div>
  )
}

function QueryScene() {
  const frame = useCurrentFrame()

  // La carte de code entre déjà remplie, puis sort par la gauche quand le résultat arrive.
  const enter = progress(frame, 0, 5)
  const exit = progress(frame, QUERY.exit, QUERY.exit + 18)
  const codeLeft = CODE_HOME.left - 1180 * exit
  const codeTop = CODE_HOME.top + (1 - enter) * 12

  // Le caret de `:get()`, carte encore en place : c'est de là que sort la table.
  const caret = {
    x: CODE_HOME.left + CODE.padX + lineText(QUERY_LINES[2]).length * CODE.charWidth + 4,
    y: CODE_HOME.top + CODE.header + CODE.padTop + (SCHEMA_LINES.length + 2) * CODE.line + CODE.gap + CODE.line / 2,
  }
  const grow = progress(frame, QUERY.grow, QUERY.grow + 20)
  const origin = { x: (caret.x - TABLE_LEFT) / TABLE.scale, y: (caret.y - TABLE_TOP) / TABLE.scale }

  const pencil = { x: TABLE_LEFT + LUCAS_PENCIL.x * TABLE.scale, y: TABLE_TOP + LUCAS_PENCIL.y * TABLE.scale }
  const cursor = cursorPath(frame, [
    [QUERY.cursorIn, 1500, 860],
    [QUERY.hover + 2, pencil.x - 2, pencil.y - 2],
  ])
  const zoom = 1 + progress(frame, 0, QUERY.exit) * 0.04 * (1 - exit)

  return (
    <Backdrop color={BACKDROPS.sky}>
      <Camera scale={zoom}>
        {exit < 1 ? (
          <div style={{ position: 'absolute', left: codeLeft, top: codeTop, opacity: enter * (1 - exit * 0.6) }}>
            <CodeCard />
          </div>
        ) : null}
        {grow > 0 ? (
          <div style={{ position: 'absolute', left: TABLE_LEFT, top: TABLE_TOP, transform: `scale(${TABLE.scale})`, transformOrigin: '0 0' }}>
            <div
              style={{
                opacity: Math.min(1, grow * 2.5),
                transform: `scale(${0.06 + 0.94 * grow})`,
                transformOrigin: `${origin.x}px ${origin.y}px`,
              }}
            >
              <ResultTable hovered={frame >= QUERY.hover} />
            </div>
          </div>
        ) : null}
        {frame >= QUERY.cursorIn ? <Cursor x={cursor.x} y={cursor.y} press={clickAt(frame, QUERY.click)} scale={1.3} /> : null}
      </Camera>
    </Backdrop>
  )
}

// ---------- Scène 3 : « Edit row » isolé, sauvegarde, puis zoom arrière continu jusqu'au Studio ----------

// Le panneau est dessiné dans l'espace 1920 × 1200 du visuel, réduit à 1440 × 900 (× 0,75),
// aux coordonnées exactes de l'image premium : le zoom arrière le pose pile à sa place.
const POSTER_SCALE = 0.75
const MODAL = { left: 1290, top: 72, width: 548, height: 976 }
// Cibles du curseur dans le visuel : interrupteur on_duty et bouton « Save changes ».
const TOGGLE_POINT = { x: 1757, y: 668 }
const SAVE_POINT = { x: 1690, y: 1008 }
// Ligne de Lucas Moreau et zone libre sous la table, dans le visuel.
const LUCAS_ROW = { left: 458, top: 678, width: 797, height: 66 }
const TOAST = { left: 470, top: 1094 }

// Centre du panneau dans l'espace 1440 × 900.
const PANEL_CENTER = { x: (MODAL.left + MODAL.width / 2) * POSTER_SCALE, y: (MODAL.top + MODAL.height / 2) * POSTER_SCALE }
// Panneau isolé (marges ≈ 85 px), puis léger rapprochement décalé à gauche pour laisser la place à l'annotation.
const ISOLATED_SCALE = 1
const CLOSE_SCALE = 1.09

// Moments clés (frames locales).
const EDIT = { cursorIn: 8, closeFrom: 12, closeTo: 34, toggle: 30, save: 54, note: 58, cursorOut: 64, pullFrom: 112, pullTo: 142, toast: 144, end: 178 }

function FieldLabel({ name, type, pk = false }: { name: string; type: string; pk?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 23, fontWeight: 550, marginBottom: 11, color: STUDIO.text }}>
      {name}
      {pk ? (
        <span
          style={{
            fontFamily: MONO,
            fontSize: 16,
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: 6,
            color: STUDIO.accentStrong,
            background: 'rgba(16,185,129,.14)',
            border: '1px solid rgba(16,185,129,.32)',
            letterSpacing: '.04em',
          }}
        >
          PK
        </span>
      ) : null}
      <span style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 19, fontWeight: 400, color: STUDIO.muted }}>{type}</span>
    </div>
  )
}

function Input({ children, focus = 0, style }: { children: ReactNode; focus?: number; style?: CSSProperties }) {
  return (
    <div
      style={{
        height: 56,
        borderRadius: 12,
        background: STUDIO.surface,
        border: `1px solid ${focus > 0 ? `rgba(16,185,129,${0.55 * focus})` : '#2a2b31'}`,
        boxShadow: focus > 0 ? `0 0 0 4px rgba(16,185,129,${0.14 * focus})` : 'none',
        display: 'flex',
        alignItems: 'center',
        padding: '0 18px',
        fontSize: 23,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

function Field({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ padding: '14px 0', ...style }}>{children}</div>
}

function Check({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

function Toggle({ on }: { on: number }) {
  return (
    <span
      style={{
        marginLeft: 'auto',
        width: 58,
        height: 34,
        borderRadius: 17,
        background: on > 0.5 ? STUDIO.accent : '#2c2d33',
        position: 'relative',
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: 4 + on * 24,
          top: 4,
          width: 26,
          height: 26,
          borderRadius: '50%',
          background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,.3)',
        }}
      />
    </span>
  )
}

// Bouton « Save changes » : enfoncé au clic, puis « Saved » avec une coche.
function SaveButton({ press, saved }: { press: number; saved: number }) {
  return (
    <div
      style={{
        height: 56,
        minWidth: 203,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: '0 28px',
        borderRadius: 12,
        background: press > 0 ? '#0c9d6d' : STUDIO.accent,
        boxShadow: saved > 0 ? `0 0 0 ${6 * saved}px rgba(16,185,129,${0.22 * saved})` : 'none',
        color: STUDIO.onAccent,
        fontWeight: 600,
        fontSize: 22,
        boxSizing: 'border-box',
        transform: `scale(${1 - press * 0.05})`,
      }}
    >
      {saved > 0 ? (
        <>
          <Check color={STUDIO.onAccent} size={22} />
          Saved
        </>
      ) : (
        'Save changes'
      )}
    </div>
  )
}

const MONO_INPUT: CSSProperties = { fontFamily: MONO, fontSize: 22, fontVariantNumeric: 'tabular-nums' }

// Panneau « Edit row » : identifier PK, firstname, job, money, on_duty, position, comme sur l'image.
function EditPanel({ onDuty, press, saved }: { onDuty: number; press: number; saved: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: MODAL.left,
        top: MODAL.top,
        width: MODAL.width,
        background: STUDIO.raised,
        borderRadius: 24,
        border: '1px solid #2a2b31',
        boxShadow: '0 0 0 1px rgba(0,0,0,.35), 0 50px 90px -24px rgba(5,25,15,.60), 0 16px 32px -12px rgba(5,25,15,.45)',
        color: STUDIO.text,
        boxSizing: 'border-box',
        fontFamily: SANS,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', padding: '28px 32px 22px', borderBottom: `1px solid ${STUDIO.line}` }}>
        <div>
          <div style={{ fontSize: 31, fontWeight: 650, letterSpacing: '-0.02em', lineHeight: 'normal' }}>Edit row</div>
          <div style={{ fontFamily: MONO, fontSize: 21, color: STUDIO.muted, marginTop: 8 }}>users · license:3f9a…c21</div>
        </div>
        <svg style={{ marginLeft: 'auto', marginTop: 6, color: STUDIO.faint }} width={26} height={26} viewBox="0 0 24 24" {...ICON} strokeWidth={2}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </div>
      <div style={{ padding: '8px 32px 10px' }}>
        <Field>
          <FieldLabel name="identifier" type="VARCHAR" pk />
          <Input style={{ color: STUDIO.muted, background: '#131418', borderStyle: 'dashed' }}>
            <span style={MONO_INPUT}>license:3f9a8e2d71b4c21</span>
          </Input>
        </Field>
        <Field>
          <FieldLabel name="firstname" type="VARCHAR" />
          <Input>Lucas Moreau</Input>
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <Field>
            <FieldLabel name="job" type="ENUM" />
            <Input>
              police
              <span style={{ marginLeft: 'auto', color: STUDIO.muted, display: 'flex' }}>
                <Chevron size={22} />
              </span>
            </Input>
          </Field>
          <Field>
            <FieldLabel name="money" type="INT" />
            <Input>
              <span style={MONO_INPUT}>48,250</span>
            </Input>
          </Field>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div />
          <Field>
            <FieldLabel name="on_duty" type="BOOL" />
            <Input focus={onDuty}>
              <span style={{ color: onDuty > 0.5 ? STUDIO.text : STUDIO.muted }}>{onDuty > 0.5 ? 'true' : 'false'}</span>
              <Toggle on={onDuty} />
            </Input>
          </Field>
        </div>
        <Field style={{ paddingTop: 30 }}>
          <FieldLabel name="position" type="JSON" />
          <div
            style={{
              borderRadius: 12,
              background: STUDIO.surface,
              border: '1px solid #2a2b31',
              padding: '12px 18px',
              lineHeight: 1.5,
              fontFamily: MONO,
              fontSize: 21,
              color: STUDIO.muted,
              whiteSpace: 'pre',
            }}
          >
            {'{ '}
            <span style={{ color: '#b9bbc2' }}>{'"x"'}</span>: <span style={{ color: STUDIO.text }}>441.2</span>,{'\n  '}
            <span style={{ color: '#b9bbc2' }}>{'"y"'}</span>: <span style={{ color: STUDIO.text }}>-981.9</span>,{'\n  '}
            <span style={{ color: '#b9bbc2' }}>{'"z"'}</span>: <span style={{ color: STUDIO.text }}>30.7</span>,{'\n  '}
            <span style={{ color: '#b9bbc2' }}>{'"heading"'}</span>: <span style={{ color: STUDIO.text }}>90.0</span>
            {' }'}
          </div>
        </Field>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 14,
          padding: '20px 32px',
          borderTop: `1px solid ${STUDIO.line}`,
          background: '#141519',
          borderRadius: '0 0 24px 24px',
        }}
      >
        <div style={{ height: 56, display: 'flex', alignItems: 'center', padding: '0 26px', borderRadius: 12, border: '1px solid #2c2d33', fontSize: 22, boxSizing: 'border-box' }}>
          Cancel
        </div>
        <SaveButton press={press} saved={saved} />
      </div>
    </div>
  )
}

// Calque à l'échelle de l'image : tout ce qui est dedans se place en pixels du visuel 1920 × 1200.
function PosterSpace({ children }: { children: ReactNode }) {
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1200, transform: `scale(${POSTER_SCALE})`, transformOrigin: '0 0' }}>
      {children}
    </div>
  )
}

// Annotation manuscrite juste à droite de « Save changes », avec une flèche courte vers le bouton.
function Note({ start, out }: { start: number; out: number }) {
  const frame = useCurrentFrame()
  const p = progress(frame, start, start + 10) * (1 - progress(frame, out, out + 6))
  const draw = progress(frame, start, start + 12)
  const left = (SAVE_POINT.x + 125) * POSTER_SCALE
  const top = SAVE_POINT.y * POSTER_SCALE
  return (
    <div style={{ position: 'absolute', left, top, opacity: p }}>
      <svg width={70} height={50} viewBox="0 0 70 50" style={{ position: 'absolute', left: 0, top: -26, overflow: 'visible' }}>
        <path
          d="M 66 34 C 48 40, 26 36, 8 20 M 8 20 L 24 20 M 8 20 L 12 35"
          fill="none"
          stroke={INK}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={110}
          strokeDashoffset={110 * (1 - draw)}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 76,
          top: -10,
          fontFamily: HAND,
          fontWeight: 700,
          fontSize: 46,
          lineHeight: 1,
          color: INK,
          whiteSpace: 'nowrap',
          transform: `rotate(-5deg) translateY(${(1 - p) * 8}px)`,
          transformOrigin: '0 50%',
        }}
      >
        0 requête SQL écrite
      </div>
    </div>
  )
}

// Retour de sauvegarde dans le Studio : la ligne de Lucas s'allume et un toast confirme.
function SavedFeedback({ start }: { start: number }) {
  const frame = useCurrentFrame()
  const flash = progress(frame, start, start + 6)
  const settle = progress(frame, start + 14, start + 34)
  const toast = useSpring(start + 4, { damping: 18, stiffness: 140 })
  return (
    <>
      <div
        style={{
          position: 'absolute',
          ...LUCAS_ROW,
          background: `rgba(16,185,129,${flash * (0.28 - 0.16 * settle)})`,
          boxShadow: `inset 4px 0 0 ${STUDIO.accent}`,
          opacity: flash,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: TOAST.left,
          top: TOAST.top,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          height: 62,
          padding: '0 24px 0 18px',
          borderRadius: 14,
          background: STUDIO.raised,
          border: '1px solid #2a2b31',
          boxShadow: '0 18px 40px -12px rgba(0,0,0,.7)',
          color: STUDIO.text,
          fontSize: 24,
          opacity: toast,
          transform: `translateY(${(1 - toast) * 22}px)`,
        }}
      >
        <span style={{ width: 30, height: 30, borderRadius: '50%', background: STUDIO.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Check color={STUDIO.onAccent} size={18} />
        </span>
        Row updated
        <span style={{ fontFamily: MONO, fontSize: 21, color: STUDIO.muted }}>on_duty → true</span>
      </div>
    </>
  )
}

function EditScene() {
  const frame = useCurrentFrame()

  const isolated = frameOn(0, ISOLATED_SCALE, PANEL_CENTER.x, PANEL_CENTER.y, 720, 450)
  const close = frameOn(EDIT.closeTo, CLOSE_SCALE, PANEL_CENTER.x, PANEL_CENTER.y, 600, 450)
  // Zoom arrière continu jusqu'au cadre exact de l'image, puis léger rapprochement sur la table.
  const camera = cameraAt(frame, [
    isolated,
    { ...isolated, at: EDIT.closeFrom },
    close,
    { ...close, at: EDIT.pullFrom },
    { at: EDIT.pullTo, scale: 1, x: 0, y: 0 },
    frameOn(EDIT.end, 1.05, 600, 640),
  ])

  // Curseur en coordonnées du visuel : il entre par la droite, active on_duty, enregistre, puis sort.
  const cursor = cursorPath(frame, [
    [EDIT.cursorIn, 2300, 1180],
    [EDIT.toggle - 3, TOGGLE_POINT.x, TOGGLE_POINT.y],
    [EDIT.toggle + 5, TOGGLE_POINT.x, TOGGLE_POINT.y],
    [EDIT.save - 3, SAVE_POINT.x, SAVE_POINT.y],
    [EDIT.cursorOut, SAVE_POINT.x, SAVE_POINT.y],
    [EDIT.cursorOut + 18, 2250, 1320],
  ])
  const onDuty = progress(frame, EDIT.toggle, EDIT.toggle + 6)
  const press = Math.min(1, clickAt(frame, EDIT.toggle) + clickAt(frame, EDIT.save))
  const savePress = clickAt(frame, EDIT.save)
  const saved = progress(frame, EDIT.save + 2, EDIT.save + 8)

  const rise = progress(frame, -4, 8)
  // Le Studio apparaît autour du panneau pendant le zoom arrière ; le panneau, lui, ne quitte jamais l'écran.
  const studio = progress(frame, EDIT.pullFrom + 2, EDIT.pullFrom + 20)

  return (
    <Backdrop color={STUDIO.page}>
      <Camera scale={camera.scale} x={camera.x} y={camera.y}>
        <div style={{ position: 'absolute', inset: 0, opacity: rise, transform: `translateY(${(1 - rise) * 16}px)` }}>
          {studio > 0 ? (
            <div style={{ position: 'absolute', inset: 0, opacity: studio }}>
              {/* La fenêtre sombre continue au-delà du bord droit de l'image pendant le zoom arrière. */}
              <div style={{ position: 'absolute', left: 1439, top: 75, width: 1400, height: 1600, background: STUDIO.window }} />
              <Img src={staticFile('images/projects/orvexorm.jpg')} style={{ position: 'absolute', left: 0, top: 0, width: 1440, height: 900 }} />
            </div>
          ) : null}
          <PosterSpace>
            {frame >= EDIT.toast ? <SavedFeedback start={EDIT.toast} /> : null}
            <EditPanel onDuty={onDuty} press={savePress} saved={saved} />
            {frame >= EDIT.cursorIn && frame <= EDIT.cursorOut + 18 ? (
              <Cursor x={cursor.x - 2} y={cursor.y - 2} press={press} scale={1.41} />
            ) : null}
          </PosterSpace>
          <Note start={EDIT.note} out={EDIT.pullFrom} />
        </div>
      </Camera>
    </Backdrop>
  )
}

// ---------- Fin : logo qui entre avec un petit rebond ----------

function EndLogo() {
  const pop = useSpring(0, { damping: 12, stiffness: 170 })
  return (
    <div style={{ display: 'flex', transform: `translateY(${(1 - pop) * 14}px) scale(${0.6 + 0.4 * pop})` }}>
      <DatabaseIcon size={72} />
    </div>
  )
}

// ---------- Composition ----------

export function OrvexOrmVideo() {
  return (
    <FontGate>
      <AbsoluteFill style={{ fontFamily: SANS, background: BACKDROPS.paper }}>
          <Sequence from={SCENES.title.from} durationInFrames={SCENES.title.duration}>
            <TitleScene />
          </Sequence>
          <Sequence from={SCENES.query.from} durationInFrames={SCENES.query.duration}>
            <QueryScene />
          </Sequence>
          <Sequence from={SCENES.edit.from} durationInFrames={SCENES.edit.duration}>
            <EditScene />
          </Sequence>
          <Sequence from={SCENES.end.from} durationInFrames={SCENES.end.duration}>
            <EndCard start={0} logo={<EndLogo />} name="OrvexORM" />
          </Sequence>
        </AbsoluteFill>
    </FontGate>
  )
}
