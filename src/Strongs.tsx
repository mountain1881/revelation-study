import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { Book } from './lib/bible'
import { WhereElse } from './Uses'

/** [Hebrew or Greek word, how it is said, Strong's definition, KJV renderings] */
type Entry = [string, string, string, string]
type Lang = 'H' | 'G'
type Row = { code: string; lang: Lang; num: string; entry: Entry; words: Set<string>; kjv: Set<string>; say: string }

const base = import.meta.env.BASE_URL
let loading: Promise<Row[]> | null = null

// Shorten a word so "created" and "create" meet. Short words are left alone.
function stem(w: string) {
  let t = w.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z]/g, '')
  if (t.length > 4 && t.endsWith('ies')) t = t.slice(0, -3) + 'y'
  else if (t.length > 5 && t.endsWith('ing')) t = t.slice(0, -3)
  else if (t.length > 5 && t.endsWith('ed')) t = t.slice(0, -2)
  else if (t.length > 5 && t.endsWith('es')) t = t.slice(0, -2)
  else if (t.length > 4 && t.endsWith('s') && !t.endsWith('ss')) t = t.slice(0, -1)
  if (t.length > 3 && t.endsWith('e')) t = t.slice(0, -1)
  return t
}
const tokens = (s: string) => s.toLowerCase().split(/[^a-z]+/).filter(Boolean).map(stem)
// Letters with marks (ʼ, â, ó) so a search for "ra" or "logos" still finds them.
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

function loadAll(): Promise<Row[]> {
  loading ??= Promise.all([
    fetch(`${base}data/dict-heb.json`).then((r) => r.json() as Promise<Record<string, Entry>>),
    fetch(`${base}data/dict-grk.json`).then((r) => r.json() as Promise<Record<string, Entry>>),
  ]).then(([h, g]) => {
    const rows: Row[] = []
    for (const [lang, dict] of [['H', h], ['G', g]] as const) {
      for (const [num, entry] of Object.entries(dict)) {
        rows.push({
          code: lang + num,
          lang,
          num,
          entry,
          words: new Set(tokens(`${entry[2]} ${entry[3]}`)),
          kjv: new Set(tokens(entry[3])),
          say: plain(entry[1]),
        })
      }
    }
    return rows
  })
  return loading
}

/** Short notes for words people often look for under another name. */
export const WORD_NOTES: Record<string, string> = {
  H7706: 'Shaddai. With El before it (El Shaddai) it is "God Almighty" in this Bible: Genesis 17:1, 28:3, 35:11, 43:14, 48:3, Exodus 6:3 and Ezekiel 10:5. On its own it is "the Almighty", mostly in Job.',
  H430: 'Elohim. The English word "God" in the Old Testament is matched to this word by rule, because the text this tool draws on does not mark it. Nearly always it is right. In a few verses the Hebrew behind "God" is El (H410) or Eloah (H433) instead.',
  G3404: 'Miseo. In Luke 14:26 this Bible prints "disregard", with a footnote "or, hate". The Greek word is the same one translated "hated" in Romans 9:13. Readers differ on how strongly it is meant here; compare Matthew 10:37, which says "loves father or mother more than me".',
  H410: 'El is a short word for God. Elohim (H430) is the usual plural form. This Bible says "God", so El shows in English only inside names such as El Paran and Beth El.',
}

const short = (s: string, n: number) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s)

function EntryView({ row, onBack, books, go }: { row: Row; onBack?: () => void; books: Book[]; go: (hash: string) => void }) {
  const [heb, say, def, kjv] = row.entry
  return (
    <aside className="orig-card str-entry" aria-label={`Strong's ${row.code}`}>
      {onBack && <button className="str-back" onClick={onBack}>← Results</button>}
      <p className="orig-top">
        <span className="orig-heb" lang={row.lang === 'G' ? 'el' : 'he'} dir={row.lang === 'G' ? 'ltr' : 'rtl'}>{heb}</span>
        <span className="orig-say">{say}</span>
        <span className="orig-num">{row.code}</span>
      </p>
      <p className="orig-def">{def}</p>
      {kjv && <p className="orig-kjv">King James renderings: {kjv.replace(/\.$/, '')}</p>}
      {WORD_NOTES[row.code] && <p className="orig-note"><b>Note:</b> {WORD_NOTES[row.code]}</p>}
      <p className="orig-note">
        From Strong's dictionary, a starting point. A {row.lang === 'G' ? 'Greek' : 'Hebrew'} word is often translated several ways.
      </p>
      <WhereElse lang={row.lang} num={row.num} books={books} go={go} />
    </aside>
  )
}

/** Look up a Strong's entry by number (H7451, G3056) or by an English word or the sound of the word. */
export function StrongsLookup({ onClose, books, go, start }: { onClose: () => void; books: Book[]; go: (hash: string) => void; start?: { q: string; n: number } | null }) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [query, setQuery] = useState(start?.q ?? '')
  const [pos, setPos] = useState<{ x: number; y: number } | null>(() => {
    try { return JSON.parse(localStorage.getItem('rs-str-pos') || 'null') } catch { return null }
  })
  const grab = useRef<{ dx: number; dy: number } | null>(null)
  const isPhone = () => window.matchMedia('(max-width: 860px)').matches
  const clampPos = (x: number, y: number) => ({
    x: Math.min(Math.max(0, x), Math.max(0, window.innerWidth - 120)),
    y: Math.min(Math.max(0, y), Math.max(0, window.innerHeight - 60)),
  })
  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (isPhone() || (e.target as HTMLElement).closest('button, a')) return
    const rect = box.current?.getBoundingClientRect()
    if (!rect) return
    grab.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (grab.current) setPos(clampPos(e.clientX - grab.current.dx, e.clientY - grab.current.dy))
  }
  const endDrag = () => {
    if (!grab.current) return
    grab.current = null
    localStorage.setItem('rs-str-pos', JSON.stringify(pos))
  }
  const resetPos = () => { setPos(null); localStorage.removeItem('rs-str-pos') }
  const [lang, setLang] = useState<'' | Lang>('')
  const [picked, setPicked] = useState<Row | null>(null)

  // Another number was tapped on a word card: look that one up.
  useEffect(() => {
    if (start) { setQuery(start.q); setLang(''); setPicked(null) }
  }, [start?.n]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { loadAll().then(setRows).catch(() => setRows([])) }, [])

  // The box opens under its button. If that would run off either side of the window, slide it back on.
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const fit = () => {
      const el = box.current
      if (!el) return
      el.style.transform = ''
      if (el.style.position === 'fixed') return // moved by hand
      if (window.matchMedia('(max-width: 860px)').matches) return // on a phone it is a sheet at the bottom
      const r = el.getBoundingClientRect()
      let dx = 0
      if (r.left < 8) dx = 8 - r.left
      else if (r.right > window.innerWidth - 8) dx = window.innerWidth - 8 - r.right
      if (dx) el.style.transform = `translateX(${dx}px)`
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  const results = useMemo(() => {
    const q = query.trim()
    if (!rows || !q || (q.length < 2 && !/^[0-9]$/.test(q))) return null
    const wanted = (r: Row) => !lang || r.lang === lang
    // A number: H7451, g3056, or just 7451 (shows the Hebrew and the Greek one).
    const n = q.match(/^([hg])?\s*0*([0-9]{1,4})$/i)
    if (n) {
      const only = n[1]?.toUpperCase()
      return rows.filter((r) => r.num === n[2] && (!only || r.lang === only) && wanted(r))
    }
    const want = tokens(q)
    const sound = plain(q)
    const scored: { r: Row; s: number }[] = []
    for (const r of rows) {
      if (!wanted(r)) continue
      let s = 0
      if (want.length && want.every((w) => r.kjv.has(w))) {
        s = 3 // the King James uses this word for it
        // ahead of those that only contain it ("godless"): its own definition says it, or it is the first rendering listed
        if (want.every((w) => r.words.has(w)) && want.every((w) => tokens(r.entry[2]).includes(w))) s += 0.5
        if (want.length === 1 && tokens(r.entry[3].split(/[,;(]/)[0])[0] === want[0]) s += 0.5
      }
      else if (want.length && want.every((w) => r.words.has(w))) s = 2 // it is in the definition
      if (sound.length > 1 && (r.say === sound || plain(r.entry[0]) === sound)) s = Math.max(s, 5)
      else if (sound.length > 2 && r.say.startsWith(sound)) s = Math.max(s, 1)
      if (s) scored.push({ r, s })
    }
    // A very short search ("el") is usually a sound. Keep the entries that match it, not every definition that mentions it.
    if (q.length <= 3 && scored.some((x) => x.s >= 3)) {
      for (let i = scored.length - 1; i >= 0; i--) if (scored[i].s < 3) scored.splice(i, 1)
    }
    scored.sort((a, b) => b.s - a.s || a.r.num.length - b.r.num.length || Number(a.r.num) - Number(b.r.num))
    return scored.map((x) => x.r)
  }, [rows, query, lang])

  return (
    <div
      ref={box}
      className="lists-pop str-pop"
      role="region"
      aria-label="Strong's dictionary"
      style={pos && !isPhone() ? { position: 'fixed', left: pos.x, top: pos.y, right: 'auto', transform: 'none' } : undefined}
    >
      <div
        className="lists-head tl-drag"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest('button')) resetPos() }}
        title="Drag to move; double-click to put it back"
      >
        <strong>Strong's dictionary</strong>
        <button className="search-close" onClick={onClose} aria-label="Close Strong's">✕</button>
      </div>
      <input
        autoFocus
        value={query}
        onChange={(e) => { setQuery(e.target.value); setPicked(null) }}
        placeholder="A number (H7451, G3056), an English word, or how it sounds"
        aria-label="Search Strong's dictionary"
      />
      <div className="str-filter" role="group" aria-label="Language">
        {([['', 'Both'], ['H', 'Hebrew'], ['G', 'Greek']] as const).map(([v, label]) => (
          <button key={v} className={lang === v ? 'on' : ''} onClick={() => { setLang(v); setPicked(null) }}>{label}</button>
        ))}
      </div>

      {!rows && <p className="empty">Loading the dictionary…</p>}
      {rows && !query.trim() && (
        <p className="empty">
          Try <button className="str-eg" onClick={() => setQuery('H7451')}>H7451</button>,{' '}
          <button className="str-eg" onClick={() => setQuery('G3056')}>G3056</button>,{' '}
          <button className="str-eg" onClick={() => setQuery('calamity')}>calamity</button> or{' '}
          <button className="str-eg" onClick={() => setQuery('agape')}>agape</button>.
        </p>
      )}
      {picked && <EntryView row={picked} onBack={() => setPicked(null)} books={books} go={go} />}
      {!picked && results && results.length === 0 && <p className="empty">Nothing found. Try another word, or a number like H430.</p>}
      {!picked && results && results.length === 1 && <EntryView row={results[0]} books={books} go={go} />}
      {!picked && results && results.length > 1 && (
        <>
          <p className="str-count">{results.length > 40 ? `Showing 40 of ${results.length}. Add a word to narrow it.` : `${results.length} entries`}</p>
          <ul className="str-list">
            {results.slice(0, 40).map((r) => (
              <li key={r.code}>
                <button onClick={() => setPicked(r)}>
                  <span className="str-code">{r.code}</span>
                  <span className="str-heb" lang={r.lang === 'G' ? 'el' : 'he'}>{r.entry[0]}</span>
                  <span className="str-say">{r.entry[1]}</span>
                  <span className="str-def">{short(r.entry[2], 90)}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
