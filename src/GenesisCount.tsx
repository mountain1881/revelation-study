import { useState } from 'react'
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

export default function GenesisCount({ go }: { go: (h: string) => void }) {
  const [greek, setGreek] = useState<boolean>(() => store.get('rs-gen-greek', false))
  const pick = (g: boolean) => { setGreek(g); store.set('rs-gen-greek', g) }
  const { rows, flood, abraham } = build(greek ? GREEK : HEBREW)
  const total = abraham
  const back = () => (window.history.length > 1 ? window.history.back() : go('#Gen.1.1'))
  const floodRow: Row = { name: 'The flood', verse: '#Gen.7.11', year: flood, flood: true, note: 'Noah was 600 years old (7:6).' }
  // Shem was born before the flood and Arpachshad after it, so the flood row goes between them.
  const list = [...rows]
  list.splice(list.findIndex((r) => r.name === 'Arpachshad'), 0, floodRow)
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
      </div>
      <div className="gc-body">
        <p className="gc-intro">
          No dates are fixed here. Each line is the year a man was born, counted from the birth of Abraham, using only the ages in Genesis 5 and 11
          (the age of each father when the next son in the line was born). Add whatever date you give Abraham to turn it into a calendar year.
        </p>
        <div className="gc-sums">
          <div><b>{fmt(flood)}</b><span>years from Adam to the flood</span></div>
          <div><b>{fmt(abraham - flood)}</b><span>years from the flood to Abraham{greek ? '' : ' (about 352 if Terah was 130, Acts 7:4)'}</span></div>
          <div><b>{fmt(total)}</b><span>years from Adam to Abraham</span></div>
        </div>
        <ol className="gc-list">
          {list.map((r) => {
            const before = total - r.year
            const x = (r.year / total) * 100
            return (
              <li key={r.name} className={r.flood ? 'flood' : r.name === 'Abraham' ? 'abram' : ''}>
                <a className="gc-name" href={r.verse} onClick={(e) => { e.preventDefault(); go(r.verse) }}>{r.name}</a>
                <span className="gc-when">{r.name === 'Abraham' ? 'born (the count starts here)' : r.flood ? `${fmt(before)} years before Abraham` : `born ${fmt(before)} years before Abraham`}</span>
                <span className="gc-track" aria-hidden="true"><i style={{ left: `${x}%` }} /></span>
                {(r.age || r.note) && (
                  <span className="gc-note">{r.age ? `He was ${r.age} when his son was born. ` : ''}{r.note ?? ''}</span>
                )}
              </li>
            )
          })}
        </ol>
        <div className="gc-notes">
          <p><b>Which text.</b> The Hebrew text (the one our Bibles follow) and the Greek Old Testament (the Septuagint) give different ages. The Greek is longer, and it has one more man in the line after the flood. Some Greek manuscripts differ among themselves too: one reading has Methuselah 187 at his son’s birth and Nahor 179, which would add about 120 years. The numbers here are the common Greek reading.</p>
          <p><b>The traditional Jewish count.</b> The Jewish calendar numbers years from creation, and it is worked out by this same adding of the Hebrew-text ages. On it Abraham was born in the year 1948 after creation, which is the number above. In late 2026 the year is about 5787.</p>
          <p><b>Gaps.</b> Many Christians read these lists as a family line that can skip generations, as Matthew 1 does with kings, so the totals would be a minimum, not a date. This page only adds up what the text says. It does not say how long ago the flood was.</p>
        </div>
      </div>
    </div>
  )
}
