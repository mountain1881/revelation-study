import { useEffect, useRef, useState } from 'react'
import { store } from './lib/store'
import PageSwitch from './PageSwitch'

type Step = { name: string; age?: number; verse: string; note?: string }

// Each man's age when the next son in the line was born (Genesis 5 and 11). Noah is counted to the flood.
const HEBREW: Step[] = [
  { name: 'Adam', age: 130, verse: '#Gen.5.3' },
  { name: 'Seth', age: 105, verse: '#Gen.5.6' },
  { name: 'Enosh', age: 90, verse: '#Gen.5.9' },
  { name: 'Kenan', age: 70, verse: '#Gen.5.12' },
  { name: 'Mahalalel', age: 65, verse: '#Gen.5.15' },
  { name: 'Jared', age: 162, verse: '#Gen.5.18' },
  { name: 'Enoch', age: 65, verse: '#Gen.5.21' },
  { name: 'Methuselah', age: 187, verse: '#Gen.5.25' },
  { name: 'Lamech', age: 182, verse: '#Gen.5.28' },
  { name: 'Noah', verse: '#Gen.5.32' },
  { name: 'Shem', verse: '#Gen.11.10' },
  { name: 'Arpachshad', age: 35, verse: '#Gen.11.12' },
  { name: 'Shelah', age: 30, verse: '#Gen.11.14' },
  { name: 'Eber', age: 34, verse: '#Gen.11.16' },
  { name: 'Peleg', age: 30, verse: '#Gen.11.18', note: 'In his days the earth was divided (10:25).' },
  { name: 'Reu', age: 32, verse: '#Gen.11.20' },
  { name: 'Serug', age: 30, verse: '#Gen.11.22' },
  { name: 'Nahor', age: 29, verse: '#Gen.11.24' },
  { name: 'Terah', age: 70, verse: '#Gen.11.26' },
  { name: 'Abraham', verse: '#Gen.11.26' },
]
const GREEK: Step[] = [
  { name: 'Adam', age: 230, verse: '#Gen.5.3' },
  { name: 'Seth', age: 205, verse: '#Gen.5.6' },
  { name: 'Enosh', age: 190, verse: '#Gen.5.9' },
  { name: 'Kenan', age: 170, verse: '#Gen.5.12' },
  { name: 'Mahalalel', age: 165, verse: '#Gen.5.15' },
  { name: 'Jared', age: 162, verse: '#Gen.5.18' },
  { name: 'Enoch', age: 165, verse: '#Gen.5.21' },
  { name: 'Methuselah', age: 167, verse: '#Gen.5.25' },
  { name: 'Lamech', age: 188, verse: '#Gen.5.28' },
  { name: 'Noah', verse: '#Gen.5.32' },
  { name: 'Shem', verse: '#Gen.11.10' },
  { name: 'Arpachshad', age: 135, verse: '#Gen.11.12' },
  { name: 'Kenan (the second)', age: 130, verse: '#Gen.11.12', note: 'Only in the Greek text. Luke 3:36 has him too.' },
  { name: 'Shelah', age: 130, verse: '#Gen.11.14' },
  { name: 'Eber', age: 134, verse: '#Gen.11.16' },
  { name: 'Peleg', age: 130, verse: '#Gen.11.18', note: 'In his days the earth was divided (10:25).' },
  { name: 'Reu', age: 132, verse: '#Gen.11.20' },
  { name: 'Serug', age: 130, verse: '#Gen.11.22' },
  { name: 'Nahor', age: 79, verse: '#Gen.11.24' },
  { name: 'Terah', age: 70, verse: '#Gen.11.26' },
  { name: 'Abraham', verse: '#Gen.11.26' },
]

type Row = { name: string; verse: string; note?: string; age?: number; year: number; flood?: boolean }

/** Lay the line out in years from Adam's creation. Shem was born when Noah was 502; Arpachshad two years after the flood. */
function build(steps: Step[]): { rows: Row[]; flood: number; abraham: number } {
  const rows: Row[] = []
  let y = 0
  let flood = 0
  for (const s of steps) {
    if (s.name === 'Shem') {
      const noah = rows.find((r) => r.name === 'Noah')!.year
      rows.push({ ...s, year: noah + 502 })
      continue
    }
    if (s.name === 'Arpachshad') y = flood + 2
    rows.push({ ...s, year: y })
    if (s.name === 'Noah') flood = y + 600
    if (s.age) y += s.age
  }
  return { rows, flood, abraham: rows[rows.length - 1].year }
}

const fmt = (n: number) => n.toLocaleString('en-US')

const SHORT: Record<string, string> = { 'Kenan (the second)': 'Greek text only', Noah: 'to the flood' }
const AXIS = 58
const PAD_L = 24
const PAD_R = 70

export default function GenesisCount({ go }: { go: (h: string) => void }) {
  const [greek, setGreek] = useState<boolean>(() => store.get('rs-gen-greek', false))
  const [zoom, setZoom] = useState(1) // 1 = the whole chart fits the width
  const [abr, setAbr] = useState<number>(() => Number(store.get('rs-gen-abr', 2000)) || 2000)
  const [view, setView] = useState({ w: 1200, h: 600 })
  const scroller = useRef<HTMLDivElement>(null)
  const pick = (g: boolean) => { setGreek(g); store.set('rs-gen-greek', g); setZoom(1) }
  const { rows, flood, abraham } = build(greek ? GREEK : HEBREW)
  const total = abraham
  const back = () => (window.history.length > 1 ? window.history.back() : go('#Gen.1.1'))

  // Fit the whole chart in the window: the width sets the years' scale, the height sets how tall each row is.
  useEffect(() => {
    const measure = () => {
      const el = scroller.current
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY
      setView({ w: el.clientWidth, h: Math.max(420, window.innerHeight - top - 10) })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const fit = (view.w - PAD_L - PAD_R) / total
  const ppy = fit * zoom
  const ROW = Math.min(30, Math.max(19, Math.floor((view.h - AXIS - 8) / rows.length)))
  const x = (year: number) => PAD_L + year * ppy
  const width = Math.max(view.w, PAD_L + total * ppy + PAD_R)
  const height = AXIS + rows.length * ROW + 8
  const step = [50, 100, 200, 500, 1000].find((n) => n * ppy >= 62) ?? 1000
  const ticks: number[] = []
  for (let b = 0; b <= total; b += step) ticks.push(b)
  const end = (i: number) => (rows[i].name === 'Noah' ? flood : rows[i + 1]?.year ?? rows[i].year)

  // Drag the chart sideways with the mouse when it is zoomed in.
  const drag = useRef<{ x: number; left: number } | null>(null)
  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || (e.target as HTMLElement).closest('a')) return
    drag.current = { x: e.clientX, left: scroller.current!.scrollLeft }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const move = (e: React.PointerEvent) => { if (drag.current) scroller.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x) }
  const up = () => { drag.current = null }

  return (
    <div className="gc">
      <div className="wc-bar">
        <a className="wc-back" href="#chart" onClick={(e) => { e.preventDefault(); back() }}>← Back</a>
        <h1>Counting back from Abraham</h1>
        <PageSwitch page="genesis" go={go} />
        <div className="gc-switch" role="group" aria-label="Which text to count from">
          <button aria-pressed={!greek} onClick={() => pick(false)}>Hebrew text</button>
          <button aria-pressed={greek} onClick={() => pick(true)}>Greek Old Testament</button>
        </div>
        <div className="wc-zoom">
          <button onClick={() => setZoom(Math.max(1, zoom / 1.4))} aria-label="Zoom out">−</button>
          <button onClick={() => setZoom(Math.min(8, zoom * 1.4))} aria-label="Zoom in">+</button>
        </div>
        <label className="gc-abr" title="Only for the second row of dates. The count itself does not use it.">
          Abraham about <input type="number" step={50} min={1000} max={3000} value={abr} onChange={(e) => { const n = Number(e.target.value); if (n) { setAbr(n); store.set('rs-gen-abr', n) } }} /> BC
        </label>
      </div>
      <div className="gc-sums">
        <span><b>{fmt(flood)}</b> years from Adam to the flood</span>
        <span><b>{fmt(abraham - flood)}</b> years from the flood to Abraham{greek ? '' : ' (about 352 if Terah was 130, Acts 7:4)'}</span>
        <span><b>{fmt(total)}</b> years from Adam to Abraham</span>
      </div>
      <div className="gc-scroll" ref={scroller} style={{ height: view.h }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="gc-chart" style={{ width, height }}>
          <div className="gc-axis" style={{ height: AXIS }}>
            <span className="gc-axisnote" style={{ left: PAD_L }}>years before Abraham</span>
            {ticks.map((b) => (
              <span key={b} className="gc-tick" style={{ left: x(total - b) }}>{b === 0 ? 'Abraham' : fmt(b)}</span>
            ))}
            {ticks.map((b) => (
              <span key={'d' + b} className="gc-tick bc" style={{ left: x(total - b) }}>{fmt(abr + b)} BC</span>
            ))}
          </div>
          {ticks.map((b) => <i key={'g' + b} className="gc-grid" style={{ left: x(total - b), top: AXIS, height: height - AXIS }} />)}
          <i className="gc-floodline" style={{ left: x(flood), top: AXIS - 4, height: height - AXIS + 4 }} />
          <span className="gc-floodlabel" style={{ left: x(flood) + 5, top: 2 }}>The flood</span>
          {rows.map((r, i) => {
            const isAbraham = r.name === 'Abraham'
            const w = Math.max((end(i) - r.year) * ppy, 6)
            const tip = isAbraham
              ? 'Abraham: the count starts here'
              : `${r.name}: born ${fmt(total - r.year)} years before Abraham${r.age ? `, ${r.age} years old when his son was born` : ''}${r.note ? '. ' + r.note : ''}`
            return (
              <a
                key={r.name}
                href={r.verse}
                className={`gc-bar${isAbraham ? ' abram' : ''}${r.name === 'Noah' || r.name === 'Shem' ? ' noah' : ''}`}
                style={{ left: x(r.year), top: AXIS + i * ROW + (isAbraham ? 6 : 2), width: isAbraham ? 14 : w, height: isAbraham ? 14 : Math.min(22, ROW - 6) }}
                title={tip}
                onClick={(e) => { e.preventDefault(); go(r.verse) }}
              >
                <em>{isAbraham ? '' : Math.round(end(i) - r.year)}</em>
                <span className="gc-label">{r.name}{SHORT[r.name] ? ' \u00b7 ' + SHORT[r.name] : ''}</span>
              </a>
            )
          })}
        </div>
      </div>
      <div className="gc-body">
        <p className="gc-intro">
          No dates are fixed. Each bar runs from a man’s birth to the birth of the next man in the line, so its length is his age when that son was born. The
          years are counted back from Abraham. The second row of dates assumes the Abraham date in the box at the top, which you can change. Click a name to read the verse.
        </p>
        <div className="gc-notes">
          <p><b>Which text.</b> The Hebrew text (the one our Bibles follow) and the Greek Old Testament (the Septuagint) give different ages. The Greek is longer, and it has one more man in the line after the flood. Some Greek manuscripts differ among themselves too: one reading has Methuselah 187 at his son’s birth and Nahor 179, which would add about 120 years. The numbers here are the common Greek reading.</p>
          <p><b>The traditional Jewish count.</b> The Jewish calendar numbers years from creation, and it is worked out by this same adding of the Hebrew-text ages. On it Abraham was born in the year 1948 after creation, which is the number above. In late 2026 the year is about 5787.</p>
          <p><b>Gaps.</b> Many Christians read these lists as a family line that can skip generations, as Matthew 1 does with kings, so the totals would be a minimum, not a date. This page only adds up what the text says. It does not say how long ago the flood was.</p>
        </div>
      </div>
    </div>
  )
}
