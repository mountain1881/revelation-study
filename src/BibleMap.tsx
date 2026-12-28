import PageSwitch from './PageSwitch'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { store } from './lib/store'
import { LAND, LAKES, RIVERS } from './lib/mapGeo'
import { loadGaz, curatedFor, onMap, readPins, sureness, verseLabel, writePins, type Gaz, type GPlace } from './lib/gaz'
import { PLACES, SNAPS, EMPIRES, MAP_W, MAP_H, project, type SnapKey, type Place } from './lib/places'

// Where each name sits next to its dot: [dx, dy, anchor]. Close places keep their names apart.
const LABEL: Record<string, [number, number, 'start' | 'end' | 'middle']> = {
  jerusalem: [9, 16, 'start'],
  samaria: [-9, 2, 'end'],
  tyre: [-9, 4, 'end'],
  damascus: [9, 4, 'start'],
  babylon: [9, 18, 'start'],
  babel: [-18, 4, 'end'],
  susa: [9, 4, 'start'],
  ur: [9, 4, 'start'],
  persia: [9, 4, 'start'],
  ecbatana: [9, 4, 'start'],
  nineveh: [-9, 4, 'end'],
  haran: [-9, 4, 'end'],
  antioch: [-9, -3, 'end'],
  cassius: [9, 17, 'start'],
  egypt: [9, 4, 'start'],
  sinai: [9, 4, 'start'],
  athens: [9, 20, 'start'],
  corinth: [-9, 5, 'end'],
  thessalonica: [-9, 4, 'end'],
  philippi: [9, 4, 'start'],
  tarsus: [9, 4, 'start'],
  malta: [9, 4, 'start'],
  rome: [9, 4, 'start'],
  spain: [9, 4, 'start'],
  ephesus: [9, 17, 'start'],
  smyrna: [-9, 4, 'end'],
  pergamum: [-9, 4, 'end'],
  thyatira: [9, -2, 'start'],
  sardis: [10, -3, 'start'],
  philadelphia: [9, 5, 'start'],
  laodicea: [9, 14, 'start'],
}
const SEAS: { text: string; lat: number; lon: number; rot?: number }[] = [
  { text: 'Great Sea (Mediterranean)', lat: 34.4, lon: 28.5 },
  { text: 'Red Sea', lat: 25.2, lon: 36.3, rot: 52 },
  { text: 'Persian Gulf', lat: 27.6, lon: 51.5, rot: 28 },
  { text: 'Black Sea', lat: 42, lon: 34 },
  { text: 'Caspian Sea', lat: 40.8, lon: 51.4 },
]

// Today's countries, as faint names only. No borders are drawn.
const MODERN: { text: string; lat: number; lon: number }[] = [
  { text: 'Greece', lat: 39.4, lon: 21.9 },
  { text: 'Turkey', lat: 38.9, lon: 33.5 },
  { text: 'Cyprus', lat: 35.1, lon: 33.2 },
  { text: 'Syria', lat: 34.95, lon: 40.2 },
  { text: 'Israel', lat: 30.1, lon: 34.8 },
  { text: 'Jordan', lat: 30.4, lon: 37.6 },
  { text: 'Egypt', lat: 26.6, lon: 29.8 },
  { text: 'Libya', lat: 28.5, lon: 22.2 },
  { text: 'Saudi Arabia', lat: 25.3, lon: 43.5 },
  { text: 'Iraq', lat: 33.5, lon: 41.2 },
  { text: 'Iran', lat: 33.4, lon: 54.6 },
  { text: 'Azerbaijan', lat: 40.3, lon: 45.6 },
  { text: 'Italy', lat: 43.2, lon: 12.2 },
  { text: 'Spain', lat: 39.6, lon: -3.6 },
  { text: 'France', lat: 46.8, lon: 2.4 },
  { text: 'Algeria', lat: 30.5, lon: 2.5 },
  { text: 'Tunisia', lat: 33.8, lon: 9.4 },
  { text: 'Romania', lat: 45.8, lon: 24.9 },
  { text: 'Ukraine', lat: 49.2, lon: 31.5 },
  { text: 'Russia', lat: 54.2, lon: 41 },
  { text: 'Sudan', lat: 17.5, lon: 30 },
  { text: 'Yemen', lat: 15.8, lon: 47.5 },
]

// The map used to end at Greece and the Persian Gulf. It opens on that part, and you can move out from there.
const OLD_W = 1323
const MIN_ZOOM = 0.58
const MAX_ZOOM = 3.5

export default function BibleMap({ go, focus }: { go: (h: string) => void; focus: string[] }) {
  const [snap, setSnap] = useState<SnapKey>(() => store.get<SnapKey>('rs-map-snap', 'b580'))
  const [zoom, setZoom] = useState<number>(() => store.get<number>('rs-map-zoom', 1))
  const [modern, setModern] = useState<boolean>(() => store.get('rs-map-modern', true))
  const [churches, setChurches] = useState<boolean>(() => store.get('rs-map-churches', true))
  // Places the Bible does not name sit in a group you can switch off, as a whole or one by one.
  const extras = PLACES.filter((p) => p.extra)
  const [extraOn, setExtraOn] = useState<boolean>(() => store.get('rs-map-extra', true))
  const [extraOff, setExtraOff] = useState<string[]>(() => store.get<string[]>('rs-map-extra-off', []))
  const toggleExtra = (on: boolean) => { setExtraOn(on); store.set('rs-map-extra', on) }
  const toggleOne = (id: string) => {
    const next = extraOff.includes(id) ? extraOff.filter((x) => x !== id) : [...extraOff, id]
    setExtraOff(next)
    store.set('rs-map-extra-off', next)
  }
  const [sel, setSel] = useState<string | null>(focus[0] ?? null)
  const box = useRef<HTMLDivElement>(null)
  const snapDef = SNAPS.find((s) => s.key === snap)!
  const picked = PLACES.find((p) => p.id === sel) ?? null

  // Places named in the Bible but not drawn by hand: the ones you tapped in the text, and the ones you pinned.
  const [gaz, setGaz] = useState<Gaz | null>(null)
  const [pins, setPins] = useState<string[]>(readPins)
  useEffect(() => { loadGaz().then(setGaz).catch(() => {}) }, [])
  const changePins = (next: string[]) => { setPins(next); writePins(next) }
  const gFocus = focus.filter((f) => f.startsWith('g:')).map((f) => f.slice(2))
  const gShown: GPlace[] = gaz ? [...new Set([...pins, ...gFocus])].flatMap((id) => { const g = gaz.byId.get(id); return g && !curatedFor(g) ? [g] : [] }) : []
  const pickedG = gaz && sel?.startsWith('g:') ? gaz.byId.get(sel.slice(2)) ?? null : null

  const changeSnap = (k: SnapKey) => { setSnap(k); store.set('rs-map-snap', k) }
  const keep = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const changeZoom = (z: number, at?: [number, number]) => {
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z))
    const el = box.current
    if (el && next !== zoom) {
      // keep the same spot under the pointer (or in the middle) while the size changes
      const sx = el.scrollWidth / MAP_W
      const ox = at ? at[0] : el.clientWidth / 2
      const oy = at ? at[1] : el.clientHeight / 2
      keep.current = { x: (el.scrollLeft + ox) / sx, y: (el.scrollTop + oy) / sx, ox, oy }
    }
    setZoom(next)
    store.set('rs-map-zoom', next)
  }

  useLayoutEffect(() => {
    const el = box.current
    const k = keep.current
    if (!el || !k) return
    keep.current = null
    const sx = el.scrollWidth / MAP_W
    el.scrollTo({ left: Math.max(0, k.x * sx - k.ox), top: Math.max(0, k.y * sx - k.oy) })
  }, [zoom])

  // Bring the first place you came for into the middle of the view. With none, open where the map used to start.
  useEffect(() => {
    const g0 = focus[0]?.startsWith('g:') ? gaz?.byId.get(focus[0].slice(2)) : undefined
    const p = g0?.k[0] ? { lat: g0.k[0][0], lon: g0.k[0][1] } : PLACES.find((q) => q.id === focus[0])
    const el = box.current
    if (!el) return
    const sx = el.scrollWidth / MAP_W
    if (!p) {
      const [x0, y0] = project(42, 19)
      el.scrollTo({ left: x0 * sx, top: y0 * sx })
      return
    }
    const [x, y] = project(p.lat, p.lon)
    el.scrollTo({ left: Math.max(0, x * sx - el.clientWidth / 2), top: Math.max(0, y * sx - el.clientHeight / 2) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus.join(','), !!gaz])

  // Drag the map with the mouse to move it, and hold Ctrl (or Cmd) while you scroll to zoom in or out at the pointer.
  const drag = useRef<{ x: number; y: number; l: number; t: number; on: boolean; id: number } | null>(null)
  const moved = useRef(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      changeZoom(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), [e.clientX - r.left, e.clientY - r.top])
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom])
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = box.current!
    drag.current = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop, on: false, id: e.pointerId }
    moved.current = false
  }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const el = box.current
    if (!d || !el) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.on && Math.hypot(dx, dy) > 5) { d.on = true; moved.current = true; el.setPointerCapture(d.id); el.classList.add('grabbing') }
    if (d.on) el.scrollTo({ left: d.l - dx, top: d.t - dy })
  }
  const onUp = () => {
    const el = box.current
    if (drag.current?.on && el) el.classList.remove('grabbing')
    drag.current = null
  }

  const used = useMemo(() => {
    const seen = new Set<string>()
    for (const p of PLACES) {
      if (p.church || (p.extra && !(extraOn && !extraOff.includes(p.id))) || (p.from !== undefined && p.from > snapDef.year)) continue
      seen.add(p.rule[snap]?.[0] ?? 'other')
    }
    return [...seen] as (keyof typeof EMPIRES)[]
  }, [snap, snapDef.year, extraOn, extraOff])

  const gdot = (g: GPlace) => {
    const best = g.k[0]
    if (!best || !onMap(best[0], best[1])) return null
    const hot = gFocus.includes(g.i)
    const [x, y] = project(best[0], best[1])
    const pick = () => setSel(sel === 'g:' + g.i ? null : 'g:' + g.i)
    return (
      <g key={g.i}>
        {g.k.slice(1).filter((c) => onMap(c[0], c[1])).map((c, n) => {
          const [ax, ay] = project(c[0], c[1])
          return <circle key={n} cx={ax} cy={ay} r="5" className="bm-alt" />
        })}
        <g
          className={`bm-place bm-gaz${sel === 'g:' + g.i ? ' on' : ''}${hot ? ' hot' : ''}`}
          transform={`translate(${x} ${y})`}
          onClick={pick}
          tabIndex={0}
          role="button"
          aria-label={`${g.n}: ${best[3]}`}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick() } }}
        >
          <circle r="8" fill="transparent" />
          {hot && <circle r="13" className="bm-ring" />}
          <circle r="6" className={best[2] >= 500 ? 'bm-gdot' : 'bm-gdot unsure'} />
          <text x="9" y="4" className="bm-name">{g.n}</text>
        </g>
      </g>
    )
  }

  const back = () => (window.history.length > 1 ? window.history.back() : go(store.get<string>('rs-last', '') || '#Rev.1.1'))

  const dot = (p: Place) => {
    const [x, y] = project(p.lat, p.lon)
    const early = p.from !== undefined && p.from > snapDef.year
    const rule = p.rule[snap]
    const color = EMPIRES[rule?.[0] ?? 'other'].color
    const hot = focus.includes(p.id)
    if (p.church && !churches && !hot && sel !== p.id) return null
    if (p.extra && !(extraOn && !extraOff.includes(p.id)) && !hot && sel !== p.id) return null
    const [dx, dy, anchor] = LABEL[p.id] ?? [9, 4, 'start']
    return (
      <g
        key={p.id}
        className={`bm-place${p.church ? ' bm-church' : ''}${p.throne ? ' bm-throne' : ''}${sel === p.id ? ' on' : ''}${hot ? ' hot' : ''}${early ? ' early' : ''}`}
        transform={`translate(${x + (p.nudge?.[0] ?? 0)} ${y + (p.nudge?.[1] ?? 0)})`}
        onClick={() => setSel(sel === p.id ? null : p.id)}
        tabIndex={0}
        role="button"
        aria-label={`${p.name}: ${rule?.[1] ?? 'no ruler listed'}`}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(sel === p.id ? null : p.id) } }}
      >
        <circle r="8" fill="transparent" />
        {(hot || p.throne) && <circle r="13" className="bm-ring" />}
        {p.tower ? (
          <path d="M-8 6 L8 6 L8 2 L5 2 L5 -2 L3 -2 L3 -6 L-3 -6 L-3 -2 L-5 -2 L-5 2 L-8 2 Z" fill={color} stroke="var(--paper)" strokeWidth="2" strokeLinejoin="round" />
        ) : p.mount ? (
          <path d="M0 -9 L8 5 L-8 5 Z" fill={color} stroke="var(--paper)" strokeWidth="2" strokeLinejoin="round" />
        ) : p.church ? (
          <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" className="bm-diamond" />
        ) : (
          <circle r="6.5" fill={p.disputed ? 'var(--paper)' : color} stroke={p.disputed ? color : 'var(--paper)'} strokeWidth="2.2" strokeDasharray={p.disputed ? '3 2' : undefined} />
        )}
        <text x={dx} y={dy} textAnchor={anchor} className="bm-name">{p.name}</text>
      </g>
    )
  }

  return (
    <div className="wc bm">
      <div className="wc-bar">
        <a className="wc-back" href="#chart" onClick={(e) => { e.preventDefault(); back() }}>← Back</a>
        <h1>Bible lands</h1>
        <PageSwitch page="map" go={go} />
        <div className="wc-zoom">
          <button onClick={() => changeZoom(zoom / 1.4)} aria-label="Zoom out">−</button>
          <button onClick={() => changeZoom(zoom * 1.4)} aria-label="Zoom in">+</button>
        </div>
        <button className="wc-print" aria-pressed={modern} title="Show today’s country names, faintly, behind the places" onClick={() => { setModern(!modern); store.set('rs-map-modern', !modern) }}>
          {modern ? 'Hide modern names' : 'Modern names'}
        </button>
        <button className="wc-print" aria-pressed={churches} title="Show the seven churches of Revelation as small grey markers, with Pergamum, where Satan\u2019s throne is, marked out" onClick={() => { setChurches(!churches); store.set('rs-map-churches', !churches) }}>
          {churches ? 'Hide seven churches' : 'Seven churches'}
        </button>
        {pins.length > 0 && gaz && (
          <details className="bm-menu">
            <summary title="Places you pinned from the text. Take any off here.">My places ({pins.length})</summary>
            <div className="bm-menu-box">
              {pins.map((id) => {
                const g = gaz.byId.get(id)
                return g ? (
                  <label key={id}>
                    <button className="bm-unpin" aria-label={`Remove ${g.n}`} onClick={() => changePins(pins.filter((x) => x !== id))}>✕</button> {g.n}
                  </label>
                ) : null
              })}
              <button className="bm-clear" onClick={() => changePins([])}>Remove all</button>
            </div>
          </details>
        )}
        <details className="bm-menu">
          <summary title="Places the Bible does not name, such as Constantinople. Switch them on or off.">Places not in the Bible</summary>
          <div className="bm-menu-box">
            <label><input type="checkbox" checked={extraOn} onChange={(e) => toggleExtra(e.target.checked)} /> Show this group</label>
            {extras.map((p) => (
              <label key={p.id} className={extraOn ? 'sub' : 'sub dim'}>
                <input type="checkbox" disabled={!extraOn} checked={!extraOff.includes(p.id)} onChange={() => toggleOne(p.id)} /> {p.name}
              </label>
            ))}
          </div>
        </details>
        <label className="bm-snap">
          Who ruled it:
          <select value={snap} onChange={(e) => changeSnap(e.target.value as SnapKey)} aria-label="Pick a time">
            {SNAPS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </label>
        <div className="bm-legend" aria-label="Colours">
          {used.map((k) => <span key={k}><i style={{ background: EMPIRES[k].color }} />{EMPIRES[k].label}</span>)}
          {churches && <span><i className="bm-key-church" />The seven churches of Revelation</span>}
          {gShown.length > 0 && <span><i className="bm-key-gaz" />Places you looked up or pinned</span>}
        </div>
      </div>
      <div className="bm-scroll" ref={box} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClickCapture={(e) => { if (moved.current) { e.stopPropagation(); moved.current = false } }}>
        <svg className="bm-svg" viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ width: `${zoom * (MAP_W / OLD_W) * 100}%`, minWidth: `${zoom * 720 * (MAP_W / OLD_W)}px` }} role="img" aria-label="Map of the Bible lands from Greece to Persia and from Egypt to the Black Sea">
          <rect width={MAP_W} height={MAP_H} className="bm-sea" />
          <path d={LAND} className="bm-land" fillRule="evenodd" />
          <path d={LAKES} className="bm-lake" fillRule="evenodd" />
          {RIVERS.map((r) => <path key={r.name} d={r.d} className="bm-river" />)}
          {SEAS.map((s) => {
            const [x, y] = project(s.lat, s.lon)
            return <text key={s.text} x={x} y={y} className="bm-seaname" textAnchor="middle" transform={s.rot ? `rotate(${s.rot} ${x} ${y})` : undefined}>{s.text}</text>
          })}
          {modern && MODERN.map((m) => {
            const [x, y] = project(m.lat, m.lon)
            return <text key={m.text} x={x} y={y} className="bm-modern" textAnchor="middle">{m.text}</text>
          })}
          {PLACES.map(dot)}
          {gShown.map(gdot)}
        </svg>
      </div>
      <div className="bm-panel">
        {pickedG ? (
          <>
            <button className="wc-x" aria-label="Close" onClick={() => setSel(null)}>✕</button>
            <h2>{pickedG.n}</h2>
            <p className="wc-dates">{pickedG.k[0] ? `Today: ${pickedG.k[0][3]}` : 'No site is known'}</p>
            <p>{sureness(pickedG)}</p>
            {pickedG.k.length > 1 && (
              <ul className="bm-times">
                {pickedG.k.slice(1).map((c, n) => <li key={n}><i className="bm-alt-key" />Other proposal: {c[3]}</li>)}
              </ul>
            )}
            {pickedG.k[0] && !onMap(pickedG.k[0][0], pickedG.k[0][1]) && <p className="bm-rule">This place lies outside the area the map covers.</p>}
            <p className="bm-rule">
              <button className="wc-print" onClick={() => changePins(pins.includes(pickedG.i) ? pins.filter((x) => x !== pickedG.i) : [...pins, pickedG.i])}>
                {pins.includes(pickedG.i) ? 'Unpin from my map' : 'Pin to my map'}
              </button>
            </p>
            <p className="tl-refs">
              {pickedG.r.split(' ').slice(0, 12).map((o) => {
                const h = '#' + o
                return <a key={o} href={h} onClick={(ev) => { ev.preventDefault(); go(h) }}>{verseLabel(o)}</a>
              })}
              {pickedG.r.split(' ').length > 12 && <span> and {pickedG.r.split(' ').length - 12} more</span>}
            </p>
          </>
        ) : picked ? (
          <>
            <button className="wc-x" aria-label="Close" onClick={() => setSel(null)}>✕</button>
            <h2>{picked.name}</h2>
            <p className="wc-dates">Today: {picked.modern}</p>
            <p>{picked.note}</p>
            {!picked.rule[snap] && (
              <p className="bm-rule"><b>{snapDef.label}:</b> {picked.from !== undefined && picked.from > snapDef.year ? 'not yet built' : 'no ruler listed'}</p>
            )}
            {Object.keys(picked.rule).length > 0 && (
              <ul className="bm-times">
                {SNAPS.filter((s) => picked.rule[s.key]).map((s) => (
                  <li key={s.key} className={s.key === snap ? 'on' : ''}><i style={{ background: EMPIRES[picked.rule[s.key]![0]].color }} />{s.label}: {picked.rule[s.key]![1]}</li>
                ))}
              </ul>
            )}
            <p className="tl-refs">
              {picked.refs.map((ref) => (
                <a key={ref.hash} href={ref.hash} onClick={(ev) => { ev.preventDefault(); go(ref.hash) }}>{ref.label}</a>
              ))}
            </p>
          </>
        ) : (
          <p className="bm-hint">Tap a dot to see the place, its modern name and who ruled it. Drag the map to move it. On a computer, hold Ctrl while you scroll to zoom; the + and − buttons also work. Change the time at the top to see the same place under Assyria, Babylon, Persia, Greece or Rome. Today’s countries are named faintly behind the places, with no borders drawn, and can be switched off at the top. The outline is drawn from public-domain map data, and the main places are placed by hand. Other places named in the Bible, which you can tap in the text, come from the OpenBible.info Bible Geocoding data (CC BY 4.0, openbible.info/geo); the scholars\u2019 proposed sites are shown, with dashed circles where the site is uncertain. Mount Sinai is dashed because its site is disputed. The map reaches west to Spain and north past the Black Sea, and the farther north it goes the wider the land is stretched.</p>
        )}
      </div>
    </div>
  )
}
