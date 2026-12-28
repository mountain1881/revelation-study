import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import './App.css'
import Search from './Search'
import { Timeline, linkNames } from './Timeline'
import WallChart, { resetWallView } from './WallChart'
import BibleMap from './BibleMap'
import GenesisCount from './GenesisCount'
import { chartForBook, nameTarget, PROPHECY_CHARTS, WRITING_CHARTS, LAWS_CHARTS, SACRIFICE_CHARTS, FEAST_CHARTS, type Target } from './lib/timeline'
import { AddToList, ListsPanel } from './Lists'
import { OriginalVerse } from './Original'
import { StrongsLookup } from './Strongs'
import { useLists, type ListsApi } from './listsStore'
import { store } from './lib/store'
import { loadGaz, placeHits, type Gaz, type GPlace } from './lib/gaz'
import { PlaceCard } from './PlaceCard'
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
const MAX_EXTRA = 4 // most chapters shown before or after the one you navigated to

type TrailStop = { key: string; label: string; hash: string }

function useHash(): [string, (h: string) => void] {
  const [hash, setHash] = useState(() => {
    if (window.location.hash) return window.location.hash
    const last = store.get<string>('rs-last', '')
    if (last) window.history.replaceState(null, '', last)
    return last
  })
  useEffect(() => { if (hash && hash !== '#chart' && hash !== '#prophecy' && hash !== '#writing' && hash !== '#laws' && hash !== '#genesis' && !hash.startsWith('#map') && hash !== '#sacrifice' && hash !== '#feasts') store.set('rs-last', hash) }, [hash])
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return [hash, (h) => { window.location.hash = h }]
}

// The address is put together only when someone clicks, so page scrapers do not find it.
const openContact = () => {
  const parts = ['jeff', 'socrates1776', 'org']
  window.location.href = 'mailto:' + parts[0] + '@' + parts[1] + '.' + parts[2]
}

export default function App() {
  const [data, setData] = useState<BibleData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hash, go] = useHash()

  useEffect(() => {
    loadData().then(setData).catch((e) => setError(String(e)))
  }, [])

  if (hash === '#chart') return <WallChart key="chart" go={go} />
  if (hash === '#prophecy') return <WallChart key="prophecy" go={go} page="prophecy" />
  if (hash === '#feasts') return <WallChart key="feasts" go={go} page="feasts" />
  if (hash === '#sacrifice') return <WallChart key="sacrifice" go={go} page="sacrifice" />
  if (hash === '#writing') return <WallChart key="writing" go={go} page="writing" />
  if (hash === '#laws') return <WallChart key="laws" go={go} page="laws" />
  if (hash === '#genesis') return <GenesisCount key="genesis" go={go} />
  if (hash === '#map' || hash.startsWith('#map/')) return <BibleMap key="map" go={go} focus={(hash.split('/')[1] ?? '').split(',').filter(Boolean)} />
  if (error) return <p className="status">Could not load the Bible data: {error}</p>
  if (!data) return <p className="status">Loading the Bible…</p>
  return <Reader data={data} hash={hash} go={go} />
}

function Reader({ data, hash, go }: { data: BibleData; hash: string; go: (h: string) => void }) {
  const { books } = data
  const pos = useMemo(() => hashToPos(books, hash), [books, hash])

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
  // In expanded reading the cross-references sit in a bottom panel you can resize and minimize.
  const [sheetH, setSheetH] = useState<number>(() => Math.min(80, Math.max(15, Number(store.get('rs-sheet-h', 40)) || 40)))
  const [minimized, setMinimized] = useState(false)
  useEffect(() => { setMinimized(false) }, [activeKey]) // picking a verse brings the panel back
  const dragSheet = (e: PointerEvent<HTMLDivElement>) => {
    const move = (ev: globalThis.PointerEvent) => {
      const pct = ((window.innerHeight - ev.clientY) / window.innerHeight) * 100
      setSheetH(Math.min(80, Math.max(15, Math.round(pct))))
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      setSheetH((h) => { store.set('rs-sheet-h', h); return h })
    }
    e.preventDefault()
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  const closePanel = () => {
    setPanelPos(null)
    if (pos.verse) navigate(pos.book, pos.chapter, null)
  }
  // After Start over the cards sit on Revelation 1:1, but that verse must not put itself back on the trail.
  const skipTrailKey = useRef<string | null>(null)
  useEffect(() => {
    if (!activeKey) return
    if (skipTrailKey.current === activeKey) {
      skipTrailKey.current = null
      return
    }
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

  // Optionally read the neighbouring chapters in one continuous scroll. The "anchor" is the
  // chapter you navigated to; clicking a verse in a neighbour doesn't move the view.
  const [before, setBefore] = useState<number>(() => Math.min(MAX_EXTRA, Number(store.get('rs-before', 0)) || 0))
  const [after, setAfter] = useState<number>(() => Math.min(MAX_EXTRA, Number(store.get('rs-after', 0)) || 0))
  useEffect(() => { store.set('rs-before', before) }, [before])
  useEffect(() => { store.set('rs-after', after) }, [after])
  const [wide, setWide] = useState<boolean>(() => store.get('rs-wide', false))
  useEffect(() => { store.set('rs-wide', wide) }, [wide])
  const [anchor, setAnchor] = useState({ book: pos.book, chapter: pos.chapter })
  const windowOf = (an: { book: number; chapter: number }) => ({
    lo: Math.max(1, an.chapter - before),
    hi: Math.min(books[an.book].chapters.length, an.chapter + after),
  })
  const anchorWin = windowOf(anchor)
  const inWindow = anchor.book === pos.book && pos.chapter >= anchorWin.lo && pos.chapter <= anchorWin.hi
  const a = inWindow ? anchor : { book: pos.book, chapter: pos.chapter }
  if (!inWindow) setAnchor(a)
  const { lo, hi } = windowOf(a)
  const chapters = books[a.book].chapters

  const panelRef = useRef<HTMLElement>(null)
  const readingRef = useRef<HTMLElement>(null)

  // On wide screens the text scrolls inside its own box; start at the top when the view changes.
  useEffect(() => {
    readingRef.current?.scrollTo({ top: 0 })
  }, [a.book, a.chapter, before, after]) // eslint-disable-line react-hooks/exhaustive-deps

  // On phones the whole page scrolls instead, so moving to another chapter has to scroll it back to the top.
  const lastChapter = useRef(`${a.book}.${a.chapter}`)
  const landed = useRef('')
  useEffect(() => {
    const key = `${a.book}.${a.chapter}`
    if (key === lastChapter.current) return
    lastChapter.current = key
    if (window.matchMedia('(max-width: 860px)').matches) window.scrollTo({ top: 0 })
  }, [a.book, a.chapter])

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
    if (!activeKey) return
    const el = document.getElementById(`v-${pos.chapter}-${pos.verse}`)
    if (!el) return
    if (!window.matchMedia('(max-width: 860px)').matches) {
      // Scroll only the reading box (scrollIntoView would also move the whole page and push the side panel's top out of sight).
      // Arriving at a chapter, the chosen verse goes to the middle; after that it moves only if it has scrolled out of view.
      const box = readingRef.current
      const arriving = landed.current !== `${pos.book}.${pos.chapter}`
      landed.current = `${pos.book}.${pos.chapter}`
      if (arriving) window.scrollTo({ top: 0 })
      if (box) {
        const e = el.getBoundingClientRect()
        const r = box.getBoundingClientRect()
        if (arriving || e.top < r.top || e.bottom > r.bottom) {
          box.scrollTop += e.top - r.top - (box.clientHeight - e.height) / 2
        }
      }
    } else if (el.getBoundingClientRect().bottom > window.innerHeight * 0.42) {
      el.scrollIntoView({ block: 'start' })
    }
  }, [activeKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const navigate = (book: number, chapter: number, verse?: number | null) =>
    go(posToHash(books, { book, chapter, verse }))
  // Moving to a chapter (as opposed to clicking a verse) re-centres the continuous view there.
  const goChapter = (book: number, chapter: number) => {
    setAnchor({ book, chapter })
    navigate(book, chapter)
  }

  const prev = a.chapter > 1
    ? [a.book, a.chapter - 1]
    : a.book > 0 ? [a.book - 1, books[a.book - 1].chapters.length] : null
  const next = a.chapter < chapters.length
    ? [a.book, a.chapter + 1]
    : a.book < books.length - 1 ? [a.book + 1, 1] : null

  // Buttons at the bottom step the whole view by one chapter: [book, chapter shown, anchor to move to].
  const prevEdge: [number, number, number] | null = lo > 1
    ? [a.book, lo - 1, a.chapter - 1]
    : a.book > 0 ? [a.book - 1, books[a.book - 1].chapters.length, books[a.book - 1].chapters.length] : null
  const nextEdge: [number, number, number] | null = hi < chapters.length
    ? [a.book, hi + 1, a.chapter + 1]
    : a.book < books.length - 1 ? [a.book + 1, 1, 1] : null

  const lists = useLists()
  const [listsOpen, setListsOpen] = useState(false)
  const [tlOpen, setTlOpen] = useState(false)
  const [prOpen, setPrOpen] = useState(false)
  const [wrOpen, setWrOpen] = useState(false)
  const [saOpen, setSaOpen] = useState(false)
  const [feOpen, setFeOpen] = useState(false)
  const [laOpen, setLaOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  // The Charts menu closes when you click elsewhere or press Escape.
  useEffect(() => {
    if (!menuOpen) return
    const away = (e: Event) => { if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [menuOpen])
  const showChart = (which: 'tl' | 'pr' | 'sa' | 'fe' | 'wr' | 'la') => {
    setListsOpen(false); setStrOpen(false); setMenuOpen(false)
    if (which === 'tl') setTlFocus(null)
    setTlOpen(which === 'tl'); setPrOpen(which === 'pr'); setSaOpen(which === 'sa'); setFeOpen(which === 'fe'); setWrOpen(which === 'wr'); setLaOpen(which === 'la')
  }
  const [strOpen, setStrOpen] = useState(false)
  const [strStart, setStrStart] = useState<{ q: string; n: number } | null>(null)
  const lookUp = (code: string) => {
    setListsOpen(false); setTlOpen(false); setPrOpen(false); setWrOpen(false); setLaOpen(false); setSaOpen(false); setFeOpen(false); setMenuOpen(false)
    setStrStart({ q: code, n: Date.now() })
    setStrOpen(true)
  }
  const [tlFocus, setTlFocus] = useState<Target | null>(null)
  // Place names in the text (Jerusalem, Mount Hermon) open a card saying where they were. The places load after the text.
  const [gaz, setGaz] = useState<Gaz | null>(null)
  const [showPlaces, setShowPlaces] = useState<boolean>(() => store.get('rs-place-links', true))
  const [placeCard, setPlaceCard] = useState<{ place: GPlace; verse: string } | null>(null)
  useEffect(() => { loadGaz().then(setGaz).catch(() => {}) }, [])
  // Tapping a name in the text (a king, Pilate, a Herod) opens the timeline already pointing at it.
  const openTimeline = (target: Target) => {
    setListsOpen(false)
    setTlFocus(target)
    setTlOpen(true)
  }
  // One verse: the kings and rulers link to the timeline, and the places link to a card about where they were.
  const renderVerse = (text: string, c: number, v: number): ReactNode => {
    const abbr = books[a.book].abbr
    const names = (s: string) => linkNames(s, openTimeline, (n) => nameTarget(abbr, c, n, v))
    if (!gaz || !showPlaces) return names(text)
    const key = `${abbr}.${c}.${v}`
    const hits = placeHits(text, key, gaz)
    if (!hits.length) return names(text)
    const out: ReactNode[] = []
    let at = 0
    hits.forEach((h, i) => {
      if (h.start > at) out.push(<Fragment key={'t' + i}>{names(text.slice(at, h.start))}</Fragment>)
      const open = () => setPlaceCard({ place: h.place, verse: key })
      out.push(
        <span
          key={'p' + i}
          className="place-link"
          role="link"
          tabIndex={0}
          title="Where was this?"
          onClick={(e) => { e.stopPropagation(); open() }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open() } }}
        >
          {text.slice(h.start, h.end)}
        </span>,
      )
      at = h.end
    })
    if (at < text.length) out.push(<Fragment key="tend">{names(text.slice(at))}</Fragment>)
    return out
  }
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
          <button
            className="lists-btn"
            onClick={() => { setTlOpen(false); setPrOpen(false); setWrOpen(false); setLaOpen(false); setSaOpen(false); setFeOpen(false); setMenuOpen(false); setStrOpen(false); setListsOpen(!listsOpen) }}
            aria-expanded={listsOpen}
          >
            Lists{totalEntries > 0 && <span className="count">{totalEntries}</span>}
          </button>
          {listsOpen && <ListsPanel api={lists} go={go} onClose={() => setListsOpen(false)} />}
        </div>
        <div className="nav">
          <button disabled={!prev} onClick={() => prev && goChapter(prev[0], prev[1])} aria-label="Previous chapter">‹</button>
          <select
            value={a.book}
            onChange={(e) => goChapter(Number(e.target.value), 1)}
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
            value={a.chapter}
            onChange={(e) => goChapter(a.book, Number(e.target.value))}
            aria-label="Chapter"
          >
            {chapters.map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
          <button disabled={!next} onClick={() => next && goChapter(next[0], next[1])} aria-label="Next chapter">›</button>
        </div>
        <div className="tools">
          <div className="lists-wrap">
            <button
              className="lists-btn"
              onClick={() => { setListsOpen(false); setTlOpen(false); setPrOpen(false); setWrOpen(false); setLaOpen(false); setSaOpen(false); setFeOpen(false); setMenuOpen(false); setStrOpen(!strOpen) }}
              aria-expanded={strOpen}
            >
              Strong's
            </button>
            {strOpen && <StrongsLookup onClose={() => setStrOpen(false)} books={books} go={go} start={strStart} />}
          </div>
          <div className="lists-wrap charts-wrap" ref={menuRef}>
            <button
              className="lists-btn"
              onClick={() => { setListsOpen(false); setStrOpen(false); setMenuOpen(!menuOpen) }}
              aria-expanded={menuOpen || tlOpen || prOpen || saOpen || feOpen || wrOpen || laOpen}
              aria-haspopup="menu"
            >
              Charts ▾
            </button>
            {menuOpen && (
              <div className="charts-menu" role="menu">
                <button role="menuitem" onClick={() => showChart('tl')}>Timeline</button>
                <button role="menuitem" onClick={() => showChart('pr')}>Prophecy</button>
                <button role="menuitem" onClick={() => showChart('sa')}>Sacrifice</button>
                <button role="menuitem" onClick={() => showChart('fe')}>Feasts</button>
                <button role="menuitem" onClick={() => showChart('wr')}>Writing</button>
                <button role="menuitem" onClick={() => showChart('la')}>Laws</button>
                <button role="menuitem" onClick={() => { setMenuOpen(false); go('#genesis') }}>Counting from Abraham</button>
                <button role="menuitem" onClick={() => { setMenuOpen(false); go('#map') }}>Map</button>
              </div>
            )}
            {tlOpen && (
              <Timeline
                go={go}
                onClose={() => setTlOpen(false)}
                focus={tlFocus}
                defaultChart={chartForBook(books[a.book].abbr, a.book >= OT_BOOKS, a.chapter)}
                near={{ abbr: books[a.book].abbr, name: books[a.book].name, lo, hi, chapter: pos.chapter, verse: pos.verse }}
              />
            )}
            {prOpen && (
              <Timeline
                go={go}
                onClose={() => setPrOpen(false)}
                focus={null}
                defaultChart={({ Rev: 'revp', Isa: 'isap', Jer: 'jerp', Ezek: 'ezkp', Zech: 'zechp', Hag: 'hagp', Joel: 'joelp', Amos: 'amosp', Obad: 'obadp', Mic: 'micp', Nah: 'nahp', Hab: 'habp', Zeph: 'zephp', Mal: 'malp', Hos: 'hosp', Jonah: 'jonp' } as Record<string, string>)[books[a.book].abbr] ?? PROPHECY_CHARTS[0].id}
                charts={PROPHECY_CHARTS}
                fullHref="#prophecy"
                picker
                near={{ abbr: books[a.book].abbr, name: books[a.book].name, lo, hi, chapter: pos.chapter, verse: pos.verse }}
              />
            )}
            {saOpen && (
              <Timeline
                go={go}
                onClose={() => setSaOpen(false)}
                focus={null}
                defaultChart={SACRIFICE_CHARTS[0].id}
                charts={SACRIFICE_CHARTS}
                fullHref="#sacrifice"
                near={{ abbr: books[a.book].abbr, name: books[a.book].name, lo, hi, chapter: pos.chapter, verse: pos.verse }}
              />
            )}
            {feOpen && (
              <Timeline
                go={go}
                onClose={() => setFeOpen(false)}
                focus={null}
                defaultChart={FEAST_CHARTS[0].id}
                charts={FEAST_CHARTS}
                fullHref="#feasts"
                near={{ abbr: books[a.book].abbr, name: books[a.book].name, lo, hi, chapter: pos.chapter, verse: pos.verse }}
              />
            )}
            {laOpen && (
              <Timeline
                go={go}
                onClose={() => setLaOpen(false)}
                focus={null}
                defaultChart={LAWS_CHARTS[0].id}
                charts={LAWS_CHARTS}
                fullHref="#laws"
                near={{ abbr: books[a.book].abbr, name: books[a.book].name, lo, hi, chapter: pos.chapter, verse: pos.verse }}
              />
            )}
            {wrOpen && (
              <Timeline
                go={go}
                onClose={() => setWrOpen(false)}
                focus={null}
                defaultChart={WRITING_CHARTS[0].id}
                charts={WRITING_CHARTS}
                fullHref="#writing"
                near={{ abbr: books[a.book].abbr, name: books[a.book].name, lo, hi, chapter: pos.chapter, verse: pos.verse }}
              />
            )}
          </div>
        </div>
      </header>

      <div className="subbar">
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
                  <button
                    className="trail-x"
                    title={`Remove ${s.label} from the trail`}
                    aria-label={`Remove ${s.label} from the trail`}
                    onClick={() => setTrail((t) => t.filter((x) => x.key !== s.key))}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ol>
            <button
              className="trail-clear"
              title="Forget the trail and go back to Revelation 1:1"
              onClick={() => {
                // Both cards go back together: the chapter on the left and verse 1's cross-references on the right.
                setTrail([])
                const home = posKey({ book: REVELATION, chapter: 1, verse: 1 })
                skipTrailKey.current = activeKey === home ? null : home
                resetWallView(lists.lists, lists.studying?.listId ?? null) // the full-page chart shows every chart again
                setAnchor({ book: REVELATION, chapter: 1 })
                navigate(REVELATION, 1, 1)
              }}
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
      </div>

      <main
        className={`layout${shownPos ? ' sheet-open' : ''}${wide ? ' wide' : ''}${minimized ? ' sheet-min' : ''}`}
        style={{ '--sheet-h': `${sheetH}vh` } as CSSProperties}
      >
        <section ref={readingRef} className="reading" aria-label="Chapter text">
          <div className="reading-opts">
            <span>Also show:</span>
            <label>
              <select value={before} onChange={(e) => setBefore(Number(e.target.value))}>
                {Array.from({ length: MAX_EXTRA + 1 }, (_, n) => <option key={n} value={n}>{n}</option>)}
              </select>
              chapters before
            </label>
            <label>
              <select value={after} onChange={(e) => setAfter(Number(e.target.value))}>
                {Array.from({ length: MAX_EXTRA + 1 }, (_, n) => <option key={n} value={n}>{n}</option>)}
              </select>
              chapters after
            </label>
            <label title="Underline the names of places, and tap one to see where it was">
              <input type="checkbox" checked={showPlaces} onChange={(e) => { setShowPlaces(e.target.checked); store.set('rs-place-links', e.target.checked); if (!e.target.checked) setPlaceCard(null) }} />
              place names
            </label>
            <button
              className="expand-btn"
              onClick={() => setWide(!wide)}
              title={wide ? 'Go back to the side-by-side layout' : 'Let the text fill the screen; cross-references slide up from the bottom'}
            >
              {wide ? '⤡ Side by side' : '⤢ Expand'}
            </button>
          </div>
          <p className="hint">Click a verse to see where else Scripture speaks to it.</p>
          {Array.from({ length: hi - lo + 1 }, (_, k) => lo + k).map((c) => (
            <div key={c} className="chapter-block">
              <h2>{books[a.book].name} {c}</h2>
              <div>
                {chapters[c - 1].map((text, i) => {
                  const v = i + 1
                  if (!text) return null
                  const selected = pos.chapter === c && pos.verse === v
                  const toggle = () => {
                    if (selected) setPanelPos(null)
                    navigate(a.book, c, selected ? null : v)
                  }
                  return (
                    <span
                      key={v}
                      id={`v-${c}-${v}`}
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
                      <sup>{v}</sup>
                      {renderVerse(text, c, v)}{' '}
                    </span>
                  )
                })}
              </div>
            </div>
          ))}
          <div className="chapter-nav">
            <button disabled={!prevEdge} onClick={() => prevEdge && goChapter(prevEdge[0], prevEdge[2])}>
              ‹ {prevEdge ? `${books[prevEdge[0]].name} ${prevEdge[1]}` : 'Previous'}
            </button>
            <button disabled={!nextEdge} onClick={() => nextEdge && goChapter(nextEdge[0], nextEdge[2])}>
              {nextEdge ? `${books[nextEdge[0]].name} ${nextEdge[1]}` : 'Next'} ›
            </button>
          </div>
        </section>

        {placeCard && <PlaceCard key={placeCard.place.i} place={placeCard.place} verse={placeCard.verse} go={go} onClose={() => setPlaceCard(null)} />}

        <aside
          ref={panelRef}
          className={`panel${shownPos ? ' open' : ''}${minimized ? ' minimized' : ''}`}
          aria-label="Connections"
        >
          {shownPos && (
            <div className="sheet-grip" onPointerDown={dragSheet} title="Drag to resize" aria-hidden="true" />
          )}
          {shownPos && (
            <button className="panel-restore" onClick={() => setMinimized(false)}>
              ▲ Cross-references · {books[shownPos.book].name} {shownPos.chapter}:{shownPos.verse}
            </button>
          )}
          {shownPos && (
            <button className="panel-close" aria-label="Close cross-references" onClick={closePanel}>
              ✕
            </button>
          )}
          {shownPos && (
            <button className="panel-min" aria-label="Minimize cross-references" title="Minimize" onClick={() => setMinimized(true)}>
              ▾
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
              onLookup={lookUp}
              placeFor={(word, key) => {
                if (!gaz) return null
                const h = placeHits(word, key, gaz)
                return h.length ? () => setPlaceCard({ place: h[0].place, verse: key }) : null
              }}
            />
          ) : (
            <p className="empty">Select a verse to see its cross-references.</p>
          )}
        </aside>
      </main>

      <footer className="footer">
        A study of the Protestant Bible, 66 books. The charts and notes give the Christian reading and note Jewish and other readings for context.<br />
        Text: World English Bible (public domain). Cross-references:{' '}
        <a href="https://www.openbible.info/labs/cross-references/" target="_blank" rel="noreferrer">OpenBible.info</a>{' '}
        (CC-BY), ranked by community votes. Hebrew and Greek words: Strong's dictionaries, from{' '}
        <a href="https://github.com/openscriptures/strongs" target="_blank" rel="noreferrer">Open Scriptures</a>{' '}
        (CC-BY-SA), matched to the text by the World English Bible's own tags.<br />
        No accounts or tracking. Your notes and lists stay in your browser.<br />
        Questions or corrections?{' '}
        <button type="button" className="contact-link" onClick={openContact}>Contact</button>
      </footer>
    </div>
  )
}

function Connections({
  data,
  pos,
  go,
  lists,
  onLookup,
  placeFor,
}: {
  onLookup: (code: string) => void
  placeFor: (word: string, key: string) => (() => void) | null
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
      <OriginalVerse
        abbr={books[pos.book].abbr}
        chapter={pos.chapter}
        verse={pos.verse}
        text={verseText(books, pos)}
        greek={pos.book >= OT_BOOKS}
        books={books}
        go={go}
        onLookup={onLookup}
        placeFor={placeFor}
      />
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
