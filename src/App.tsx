import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import Search from './Search'
import { AddToList, ListsPanel } from './Lists'
import { useLists, type ListsApi } from './listsStore'
import { store } from './lib/store'
import {
  OT_BOOKS,
  REVELATION,
  hashToPos,
  loadData,
  posKey,
  posToHash,
  refLabel,
  verseText,
  versesInRef,
  type BibleData,
} from './lib/bible'

const INITIAL_SHOWN = 8
const MAX_TRAIL = 30

type TrailStop = { key: string; label: string; hash: string }

function useHash(): [string, (h: string) => void] {
  const [hash, setHash] = useState(() => {
    if (window.location.hash) return window.location.hash
    const last = store.get<string>('rs-last', '')
    if (last) window.history.replaceState(null, '', last)
    return last
  })
  useEffect(() => { if (hash) store.set('rs-last', hash) }, [hash])
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return [hash, (h) => { window.location.hash = h }]
}

export default function App() {
  const [data, setData] = useState<BibleData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hash, go] = useHash()

  useEffect(() => {
    loadData().then(setData).catch((e) => setError(String(e)))
  }, [])

  if (error) return <p className="status">Could not load the Bible data: {error}</p>
  if (!data) return <p className="status">Loading the Bible…</p>
  return <Reader data={data} hash={hash} go={go} />
}

function Reader({ data, hash, go }: { data: BibleData; hash: string; go: (h: string) => void }) {
  const { books } = data
  const pos = useMemo(() => hashToPos(books, hash), [books, hash])
  const chapters = books[pos.book].chapters
  const verses = chapters[pos.chapter - 1]

  useEffect(() => {
    document.title = `${books[pos.book].name} ${pos.chapter} · Revelation Study`
  }, [books, pos.book, pos.chapter])

  // The trail is remembered in this browser; "Start over" clears it.
  const [trail, setTrail] = useState<TrailStop[]>(() => store.get<TrailStop[]>('rs-trail', []))
  useEffect(() => { store.set('rs-trail', trail) }, [trail])
  const activeKey = pos.verse ? posKey({ ...pos, verse: pos.verse }) : null

  // The cross-reference panel keeps showing your verse while you read other chapters for context.
  const [panelPos, setPanelPos] = useState<{ book: number; chapter: number; verse: number } | null>(null)
  useEffect(() => {
    if (pos.verse) setPanelPos({ book: pos.book, chapter: pos.chapter, verse: pos.verse })
  }, [pos.book, pos.chapter, pos.verse])
  const shownPos = pos.verse ? { book: pos.book, chapter: pos.chapter, verse: pos.verse } : panelPos
  const closePanel = () => {
    setPanelPos(null)
    if (pos.verse) navigate(pos.book, pos.chapter, null)
  }
  useEffect(() => {
    if (!activeKey) return
    setTrail((t) => {
      if (t.some((s) => s.key === activeKey)) return t
      const stop = {
        key: activeKey,
        label: `${books[pos.book].name} ${pos.chapter}:${pos.verse}`,
        hash: posToHash(books, pos),
      }
      return [...t, stop].slice(-MAX_TRAIL)
    })
  }, [activeKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const panelRef = useRef<HTMLElement>(null)
  const readingRef = useRef<HTMLElement>(null)

  // On wide screens the chapter scrolls inside its own box; start each chapter at the top.
  useEffect(() => {
    readingRef.current?.scrollTo({ top: 0 })
  }, [pos.book, pos.chapter])

  // The header and trail stay pinned while you read; the side panel sits just below them.
  const headRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = headRef.current
    if (!el) return
    const set = () => document.documentElement.style.setProperty('--head-h', `${el.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // On phones the connections open as a bottom sheet: keep the chosen verse
  // visible above it, and start each verse's panel at the top.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 })
    if (!activeKey || !window.matchMedia('(max-width: 860px)').matches) return
    const el = document.getElementById(`v-${pos.verse}`)
    if (el && el.getBoundingClientRect().bottom > window.innerHeight * 0.42) {
      el.scrollIntoView({ block: 'start' })
    }
  }, [activeKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const navigate = (book: number, chapter: number, verse?: number | null) =>
    go(posToHash(books, { book, chapter, verse }))

  const prev = pos.chapter > 1
    ? [pos.book, pos.chapter - 1]
    : pos.book > 0 ? [pos.book - 1, books[pos.book - 1].chapters.length] : null
  const next = pos.chapter < chapters.length
    ? [pos.book, pos.chapter + 1]
    : pos.book < books.length - 1 ? [pos.book + 1, 1] : null

  const lists = useLists()
  const [listsOpen, setListsOpen] = useState(false)
  const studyingList = lists.lists.find((l) => l.id === lists.studying?.listId)
  const studyingItem = studyingList?.items.find((i) => i.id === lists.studying?.itemId)
  const totalEntries = lists.lists.reduce((n, l) => n + l.items.length, 0)

  return (
    <div className="app">
      <div className="sticky-head" ref={headRef}>
      <header className="topbar">
        <h1>Revelation Study</h1>
        <Search
          books={books}
          onPick={(book, chapter, verse) => {
            // A search starts a new line of study: the picked verse becomes the trail's start.
            const p = { book, chapter, verse }
            setTrail([{ key: posKey(p), label: `${books[book].name} ${chapter}:${verse}`, hash: posToHash(books, p) }])
            go(posToHash(books, p))
          }}
        />
        <div className="lists-wrap">
          <button className="lists-btn" onClick={() => setListsOpen(!listsOpen)} aria-expanded={listsOpen}>
            Lists{totalEntries > 0 && <span className="count">{totalEntries}</span>}
          </button>
          {listsOpen && <ListsPanel api={lists} go={go} onClose={() => setListsOpen(false)} />}
        </div>
        <div className="nav">
          <button disabled={!prev} onClick={() => prev && navigate(prev[0], prev[1])} aria-label="Previous chapter">‹</button>
          <select
            value={pos.book}
            onChange={(e) => navigate(Number(e.target.value), 1)}
            aria-label="Book"
          >
            <optgroup label="Old Testament">
              {books.slice(0, OT_BOOKS).map((b, i) => <option key={b.abbr} value={i}>{b.name}</option>)}
            </optgroup>
            <optgroup label="New Testament">
              {books.slice(OT_BOOKS).map((b, i) => <option key={b.abbr} value={i + OT_BOOKS}>{b.name}</option>)}
            </optgroup>
          </select>
          <select
            value={pos.chapter}
            onChange={(e) => navigate(pos.book, Number(e.target.value))}
            aria-label="Chapter"
          >
            {chapters.map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
          <button disabled={!next} onClick={() => next && navigate(next[0], next[1])} aria-label="Next chapter">›</button>
        </div>
      </header>

      {trail.length > 0 && (
        <nav className="trail" aria-label="Your trail">
          <span className="trail-label">Trail</span>
          <ol>
            {trail.map((s, i) => (
              <li key={s.key}>
                <a
                  href={s.hash}
                  className={s.key === activeKey ? 'current' : ''}
                  title={i === 0 ? 'Where you started' : undefined}
                  onClick={(e) => { e.preventDefault(); go(s.hash) }}
                >
                  {i === 0 && <span className="flag">Start </span>}{s.label}
                </a>
              </li>
            ))}
          </ol>
          <button
            className="trail-clear"
            title="Forget the trail and go back to Revelation 1"
            onClick={() => { setTrail([]); navigate(REVELATION, 1) }}
          >
            Start over
          </button>
        </nav>
      )}
      {studyingItem && studyingList && (
        <div className="studying" role="status">
          <span className="trail-label">Studying</span>
          <a
            href={studyingItem.hash}
            onClick={(e) => { e.preventDefault(); go(studyingItem.hash) }}
          >
            <b>{studyingItem.name || studyingItem.ref}</b>
            {studyingItem.name && ` (${studyingItem.ref})`}
          </a>
          <span className="studying-list">in {studyingList.name}</span>
          <button className="trail-clear" onClick={() => lists.clearStudying()}>Done</button>
        </div>
      )}
      </div>

      <main className={`layout${shownPos ? ' sheet-open' : ''}`}>
        <section ref={readingRef} className="reading" aria-label="Chapter text">
          <h2>{books[pos.book].name} {pos.chapter}</h2>
          <p className="hint">Click a verse to see where else Scripture speaks to it.</p>
          <div>
            {verses.map((text, i) => {
              const v = i + 1
              if (!text) return null
              const selected = pos.verse === v
              const toggle = () => {
                if (selected) setPanelPos(null)
                navigate(pos.book, pos.chapter, selected ? null : v)
              }
              return (
                <span
                  key={v}
                  id={`v-${v}`}
                  className={`verse${selected ? ' selected' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={toggle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      toggle()
                    }
                  }}
                >
                  <sup>{v}</sup>{text}{' '}
                </span>
              )
            })}
          </div>
          <div className="chapter-nav">
            <button disabled={!prev} onClick={() => prev && navigate(prev[0], prev[1])}>
              ‹ {prev ? `${books[prev[0]].name} ${prev[1]}` : 'Previous'}
            </button>
            <button disabled={!next} onClick={() => next && navigate(next[0], next[1])}>
              {next ? `${books[next[0]].name} ${next[1]}` : 'Next'} ›
            </button>
          </div>
        </section>

        <aside ref={panelRef} className={`panel${shownPos ? ' open' : ''}`} aria-label="Connections">
          {shownPos && (
            <button className="panel-close" aria-label="Close cross-references" onClick={closePanel}>
              ✕
            </button>
          )}
          {shownPos && !pos.verse && (
            <a
              className="back-to-verse"
              href={posToHash(books, shownPos)}
              onClick={(e) => { e.preventDefault(); go(posToHash(books, shownPos)) }}
            >
              ↩ Back to {books[shownPos.book].name} {shownPos.chapter}:{shownPos.verse}
            </a>
          )}
          {shownPos ? (
            <Connections
              key={posKey(shownPos)}
              data={data}
              pos={shownPos}
              go={go}
              lists={lists}
            />
          ) : (
            <p className="empty">Select a verse to see its cross-references.</p>
          )}
        </aside>
      </main>

      <footer className="footer">
        Text: World English Bible (public domain). Cross-references:{' '}
        <a href="https://www.openbible.info/labs/cross-references/" target="_blank" rel="noreferrer">OpenBible.info</a>{' '}
        (CC-BY), ranked by community votes.
      </footer>
    </div>
  )
}

function Connections({
  data,
  pos,
  go,
  lists,
}: {
  data: BibleData
  pos: { book: number; chapter: number; verse: number }
  go: (h: string) => void
  lists: ListsApi
}) {
  const { books, xrefs } = data
  const refs = xrefs[posKey(pos)] ?? []
  const ot = refs.filter(([r]) => Number(r.split('.')[0]) < OT_BOOKS)
  const nt = refs.filter(([r]) => Number(r.split('.')[0]) >= OT_BOOKS)

  return (
    <>
      <h3>{books[pos.book].name} {pos.chapter}:{pos.verse}</h3>
      <blockquote className="focus">{verseText(books, pos)}</blockquote>
      <AddToList
        api={lists}
        verse={{
          key: posKey(pos),
          hash: posToHash(books, pos),
          ref: `${books[pos.book].name} ${pos.chapter}:${pos.verse}`,
          text: verseText(books, pos),
        }}
      />
      {refs.length === 0 && <p className="empty">No cross-references for this verse.</p>}
      <Group title="Old Testament" refs={ot} data={data} go={go} />
      <Group title="New Testament" refs={nt} data={data} go={go} />
    </>
  )
}

function Group({
  title,
  refs,
  data,
  go,
}: {
  title: string
  refs: [string, number][]
  data: BibleData
  go: (h: string) => void
}) {
  const [all, setAll] = useState(false)
  if (refs.length === 0) return null
  const shown = all ? refs : refs.slice(0, INITIAL_SHOWN)
  const { books } = data

  return (
    <section className="group">
      <h4>{title} <span className="count">{refs.length}</span></h4>
      {shown.map(([ref, votes]) => {
        const vs = versesInRef(books, ref)
        const first = vs[0]?.pos
        return (
          <article key={ref} className="xref">
            <div className="xref-head">
              {first ? (
                <a
                  href={posToHash(books, first)}
                  onClick={(e) => { e.preventDefault(); go(posToHash(books, first)) }}
                >
                  {refLabel(books, ref)}
                </a>
              ) : (
                <span>{refLabel(books, ref)}</span>
              )}
              <span className="votes" title="Community votes for this connection">{votes}</span>
            </div>
            <p className="xref-text">
              {vs.slice(0, 12).map(({ pos: p, text }) => (
                <span key={posKey(p)}>
                  {vs.length > 1 && <sup>{p.verse}</sup>}{text}{' '}
                </span>
              ))}
              {vs.length > 12 && <em>… ({vs.length - 12} more verses)</em>}
            </p>
          </article>
        )
      })}
      {refs.length > INITIAL_SHOWN && (
        <button className="more" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show ${refs.length - INITIAL_SHOWN} more`}
        </button>
      )}
    </section>
  )
}
