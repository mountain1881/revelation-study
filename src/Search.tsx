import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { OT_BOOKS, REVELATION, type Book, posToHash } from './lib/bible'

const PAGE = 50

type Scope = 'all' | 'ot' | 'nt' | 'rev'
type Hit = { book: number; chapter: number; verse: number; text: string; exact: boolean; score: number }

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Words match from the start of a word ("spirit" finds "spirits"); "quoted text" matches as a phrase.
 *  (No lookbehind: older phone browsers can't parse it.) */
function parseQuery(q: string): RegExp[] {
  const terms: { text: string; quoted: boolean }[] = []
  for (const m of q.matchAll(/"([^"]+)"|(\S+)/g)) {
    const text = (m[1] ?? m[2]).trim()
    if (text) terms.push({ text, quoted: m[1] !== undefined })
  }
  // The text spells numbers out ("one thousand two hundred ninety"), so "1290" becomes words.
  const mapped = terms.map((t) => {
    if (t.quoted || !/^\d[\d,]*$/.test(t.text)) return t
    const words = numberToWords(Number(t.text.replace(/,/g, '')))
    return words ? { text: words, quoted: true } : t
  })
  // Little words like "the" and "who" are skipped so they don't crowd out the real ones.
  const kept = mapped.filter((t) => t.quoted || !STOP.has(t.text.toLowerCase()))
  return (kept.length ? kept : mapped).map(
    // A one- or two-letter word ("el") must be the whole word, or it matches every word that starts with it.
    (t) => new RegExp(`(^|[^\\p{L}\\p{N}])(${esc(t.text)})${!t.quoted && t.text.length <= 2 ? '(?![\\p{L}\\p{N}])' : ''}`, 'iu'),
  )
}

const STOP = new Set(
  'a an the and or of to in on at by for from with as is are was were be been am it its he she they them his her their who whom that this these those which what whatever until unto will shall would i you we us our your not but if then so do does did has have had'.split(' '),
)

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')

function numberToWords(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 999999) return ''
  const under1000 = (x: number): string => {
    const parts: string[] = []
    if (x >= 100) { parts.push(`${ONES[Math.floor(x / 100)]} hundred`); x %= 100 }
    if (x >= 20) { parts.push(x % 10 ? `${TENS[Math.floor(x / 10)]}-${ONES[x % 10]}` : TENS[x / 10]) }
    else if (x > 0) parts.push(ONES[x])
    return parts.join(' ')
  }
  const thousands = Math.floor(n / 1000)
  const rest = n % 1000
  return [thousands ? `${under1000(thousands)} thousand` : '', rest ? under1000(rest) : ''].filter(Boolean).join(' ')
}

function highlight(text: string, res: RegExp[]): ReactNode {
  const ranges: [number, number][] = []
  for (const r of res) {
    const re = new RegExp(r.source, 'giu')
    for (let m = re.exec(text); m; m = re.exec(text)) {
      const start = m.index + m[1].length
      ranges.push([start, start + m[2].length])
      re.lastIndex = start + Math.max(m[2].length, 1)
    }
  }
  ranges.sort((x, y) => x[0] - y[0])
  const parts: ReactNode[] = []
  let last = 0
  for (const [st, en] of ranges) {
    if (st < last) continue
    if (st > last) parts.push(text.slice(last, st))
    parts.push(<mark key={st}>{text.slice(st, en)}</mark>)
    last = en
  }
  parts.push(text.slice(last))
  return parts
}

export default function Search({
  books,
  onPick,
}: {
  books: Book[]
  onPick: (book: number, chapter: number, verse: number) => void
}) {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<Scope>('all')
  const [open, setOpen] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const box = useRef<HTMLDivElement>(null)
  const deferred = useDeferredValue(query)

  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const res = useMemo(() => parseQuery(deferred), [deferred])
  const { hits, exactCount } = useMemo(() => {
    if (deferred.trim().length < 2 || res.length === 0) return { hits: [] as Hit[], exactCount: 0 }
    const n = res.length
    // With 3+ words, verses that have at least half of them still count as "close".
    const need = n <= 2 ? n : Math.ceil(n / 2)
    const rows: (Hit & { flags: boolean[] })[] = []
    const df = new Array<number>(n).fill(0)
    let total = 0
    books.forEach((b, bi) => {
      if (scope === 'ot' && bi >= OT_BOOKS) return
      if (scope === 'nt' && bi < OT_BOOKS) return
      if (scope === 'rev' && bi !== REVELATION) return
      b.chapters.forEach((verses, ci) =>
        verses.forEach((text, vi) => {
          if (!text) return
          total++
          const flags = res.map((r) => r.test(text))
          const k = flags.filter(Boolean).length
          if (k === 0) return
          flags.forEach((f, i) => { if (f) df[i]++ })
          if (k >= need) rows.push({ book: bi, chapter: ci + 1, verse: vi + 1, text, flags, exact: k === n, score: 0 })
        }),
      )
    })
    // Rarer words count for more, so "blessed waits" outranks verses that only share "days".
    const weight = df.map((d) => Math.log((total + 1) / (d + 1)))
    rows.forEach((r) => { r.score = r.flags.reduce((s, f, i) => s + (f ? weight[i] : 0), 0) })
    rows.sort((a, b) => Number(b.exact) - Number(a.exact) || b.score - a.score)
    return { hits: rows as Hit[], exactCount: rows.filter((r) => r.exact).length }
  }, [books, deferred, res, scope])

  const showPanel = open && deferred.trim().length >= 2

  return (
    <div className="search" ref={box}>
      <input
        type="search"
        value={query}
        placeholder="Search words…"
        aria-label="Search the text by keyword"
        onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}
      />
      {showPanel && (
        <div className="search-results" role="region" aria-label="Search results">
          <div className="search-head">
            <span>
              {hits.length === 0
                ? 'No matches'
                : exactCount === 0
                  ? `No verse has every word. ${hits.length} closest`
                  : `${exactCount} verse${exactCount === 1 ? '' : 's'} match${hits.length > exactCount ? `, ${hits.length - exactCount} close` : ''}`}
            </span>
            <select value={scope} onChange={(e) => { setScope(e.target.value as Scope); setLimit(PAGE) }} aria-label="Search in">
              <option value="all">Whole Bible</option>
              <option value="ot">Old Testament</option>
              <option value="nt">New Testament</option>
              <option value="rev">Revelation only</option>
            </select>
            <button className="search-close" onClick={() => setOpen(false)} aria-label="Close search">✕</button>
          </div>
          <ul>
            {hits.slice(0, limit).map((h, idx) => (
              <li key={`${h.book}.${h.chapter}.${h.verse}`}>
                {idx === exactCount && exactCount > 0 && (
                  <div className="search-divider">Close matches (some of your words)</div>
                )}
                <a
                  href={posToHash(books, h)}
                  onClick={(e) => { e.preventDefault(); onPick(h.book, h.chapter, h.verse); setOpen(false) }}
                >
                  <b>{books[h.book].name} {h.chapter}:{h.verse}</b>
                  <span>{highlight(h.text, res)}</span>
                </a>
              </li>
            ))}
          </ul>
          {hits.length > limit && (
            <button className="more" onClick={() => setLimit(limit + PAGE)}>
              Show {Math.min(PAGE, hits.length - limit)} more
            </button>
          )}
          <p className="search-tip">Best matches first. Numbers like 1335 work, and "quotes" force an exact phrase.</p>
        </div>
      )}
    </div>
  )
}
