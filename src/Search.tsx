import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { OT_BOOKS, REVELATION, type Book, posToHash } from './lib/bible'

const PAGE = 50

type Scope = 'all' | 'ot' | 'nt' | 'rev'
type Hit = { book: number; chapter: number; verse: number; text: string }

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Words match from the start of a word ("spirit" finds "spirits"); "quoted text" matches as a phrase.
 *  (No lookbehind: older phone browsers can't parse it.) */
function parseQuery(q: string): RegExp[] {
  const terms: string[] = []
  for (const m of q.matchAll(/"([^"]+)"|(\S+)/g)) terms.push((m[1] ?? m[2]).trim())
  return terms.filter(Boolean).map((t) => new RegExp(`(^|[^\\p{L}\\p{N}])(${esc(t)})`, 'iu'))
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
  const hits = useMemo(() => {
    if (deferred.trim().length < 2 || res.length === 0) return []
    const out: Hit[] = []
    books.forEach((b, bi) => {
      if (scope === 'ot' && bi >= OT_BOOKS) return
      if (scope === 'nt' && bi < OT_BOOKS) return
      if (scope === 'rev' && bi !== REVELATION) return
      b.chapters.forEach((verses, ci) =>
        verses.forEach((text, vi) => {
          if (text && res.every((r) => r.test(text))) out.push({ book: bi, chapter: ci + 1, verse: vi + 1, text })
        }),
      )
    })
    return out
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
              {hits.length === 0 ? 'No matches' : `${hits.length} verse${hits.length === 1 ? '' : 's'}`}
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
            {hits.slice(0, limit).map((h) => (
              <li key={`${h.book}.${h.chapter}.${h.verse}`}>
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
          <p className="search-tip">Several words must all appear in the verse. Use "quotes" for an exact phrase.</p>
        </div>
      )}
    </div>
  )
}
