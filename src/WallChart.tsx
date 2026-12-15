import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { store } from './lib/store'
import { CHARTS, PROPHECY_CHARTS, WRITING_CHARTS, LAWS_CHARTS, SACRIFICE_CHARTS, FEAST_CHARTS, type Chart, type TimelineEntry } from './lib/timeline'
import { useLists } from './listsStore'
import WallNotes from './WallNotes'

// A full-page wall chart: every chart on one canvas, scrolled sideways through time.
// It reads the same data as the Timeline box, so the two never disagree.

/** The two full pages: the history charts, and the prophecy charts. */
const PAGES = {
  chart: {
    title: 'Wall chart',
    charts: CHARTS,
    min: -2200,
    max: 610,
    // The chart used to end at AD 120. The older tabs still stop scrolling at this edge, so their views do not move.
    oldEnd: 120,
    start: -800,
    zoom: 1,
    allCentred: false,
    single: false,
  },
  prophecy: {
    title: 'Prophecy chart',
    charts: PROPHECY_CHARTS,
    min: -640,
    max: 130,
    oldEnd: 130,
    start: -375,
    zoom: 2.5,
    allCentred: true,
    // One chart at a time: a tab switches to that chart and shows its own years.
    single: true,
  },
  sacrifice: {
    title: 'Sacrifice chart',
    charts: SACRIFICE_CHARTS,
    min: -1500,
    max: 200,
    oldEnd: 200,
    start: -700,
    zoom: 1,
    allCentred: true,
    single: true,
  },
  feasts: {
    title: 'Feasts chart',
    charts: FEAST_CHARTS,
    min: -1500,
    max: 200,
    oldEnd: 200,
    start: -700,
    zoom: 1,
    allCentred: true,
    single: true,
  },
  writing: {
    title: 'Writing chart',
    charts: WRITING_CHARTS,
    min: -3600,
    max: -900,
    oldEnd: -900,
    start: -2000,
    zoom: 1,
    allCentred: true,
    single: true,
  },
  laws: {
    title: 'Laws chart',
    charts: LAWS_CHARTS,
    min: -2300,
    max: -300,
    oldEnd: -300,
    start: -1500,
    zoom: 1,
    allCentred: true,
    single: true,
  },
} satisfies Record<string, { title: string; charts: Chart[]; min: number; max: number; oldEnd: number; start: number; zoom: number; allCentred: boolean; single: boolean }>
type Page = keyof typeof PAGES
// The Israel line on the Timeline page: Israel's own story in dark, and the promised line (Noah, Melchizedek, David, Jesus) in gold.
// The labels sit above or below the line so close dates do not run into each other.
const ISRAEL_LINE: { y: number; label: string; gold?: boolean; below?: boolean; start?: boolean; tip: string }[] = [
  { y: -2190, label: 'Noah (no date)', gold: true, start: true, tip: 'Noah: the Bible gives no date. \u201cThis one will comfort us in our work\u201d (Genesis 5:29).' },
  { y: -2000, label: 'Abraham', below: true, tip: 'Abraham, about 2000 BC (very approximate).' },
  { y: -1975, label: 'Melchizedek', gold: true, tip: 'Melchizedek, king of Salem and priest of God Most High, in Abraham\u2019s time (Genesis 14:18).' },
  { y: -1446, label: 'Exodus and Sinai', below: true, tip: 'The Exodus and the law at Sinai: about 1446 BC on the early view, about 1260 BC on the late view.' },
  { y: -1010, label: 'David', gold: true, tip: 'David becomes king, about 1010 BC. The promise of an everlasting throne (2 Samuel 7:16).' },
  { y: -966, label: 'First temple', below: true, tip: 'Solomon begins the temple, about 966 BC.' },
  { y: -586, label: 'Temple falls', gold: false, tip: 'Babylon destroys the first temple, 586 BC.' },
  { y: -516, label: 'Rebuilt', below: true, tip: 'The second temple is finished, about 516 BC.' },
  { y: -4, label: 'Jesus', gold: true, tip: 'Jesus, born about 5\u20134 BC. Christians read him as the promised son of David and the priest-king.' },
  { y: 70, label: 'Temple falls (AD 70)', below: true, tip: 'Rome destroys the second temple, AD 70.' },
]
const BAND = 40 // height of the Israel line, in pixels
// The pages in the order of the Charts menu, for the switcher in the header.
const PAGE_LIST: { key: Page; label: string }[] = [
  { key: 'chart', label: 'Timeline' },
  { key: 'prophecy', label: 'Prophecy' },
  { key: 'sacrifice', label: 'Sacrifice' },
  { key: 'feasts', label: 'Feasts' },
  { key: 'writing', label: 'Writing' },
  { key: 'laws', label: 'Laws' },
]
const ROW_H = 30
const GAP = 6

const yearLabel = (y: number) => (y < 0 ? `${-y} BC` : y === 0 ? '1 BC' : `AD ${y}`)

/** Rough width of a label in pixels, used to keep neighbouring labels from colliding. */
const labelWidth = (name: string) => name.length * 6.4 + 8

type Placed = { e: TimelineEntry; x: number; w: number; row: number }

/** How long a single year is drawn on charts that show it as a line. */
const SHORT = 26

type Part =
  | { kind: 'rows'; list: TimelineEntry[]; placed: Placed[]; rows: number }
  | { kind: 'undated'; items: TimelineEntry[] }

function pack(entries: TimelineEntry[], ppy: number, minYear: number, short = false): { placed: Placed[]; rows: number } {
  const dated = entries.filter((e) => !e.undated).sort((a, b) => a.start - b.start)
  const ends: number[] = []
  const placed: Placed[] = []
  for (const e of dated) {
    const x = (e.start - minYear) * ppy
    const bar = e.end ? Math.max((e.end - e.start) * ppy, 6) : short ? SHORT : 8
    const w = Math.max(bar, labelWidth(e.name))
    let row = ends.findIndex((end) => end + GAP <= x)
    if (row < 0) { row = ends.length; ends.push(0) }
    ends[row] = x + w
    placed.push({ e, x, w: bar, row })
  }
  return { placed, rows: ends.length }
}

// Each list remembers its own view: which charts are shown and how far it is zoomed.
type View = { hidden: string[]; zoom: number }
const clampZoom = (z: unknown) => Math.min(24, Math.max(0.3, Number(z) || 1))

function loadView(listId: string, zoom0 = 1, fresh = false): View {
  const all = store.get<Record<string, Partial<View>>>('rs-wc-views', {})
  const mine = all[listId]
  if (mine) return { hidden: Array.isArray(mine.hidden) ? mine.hidden : [], zoom: clampZoom(mine.zoom) }
  // The first time, keep whatever you had before views were kept per list.
  if (!fresh && Object.keys(all).length === 0) {
    return { hidden: store.get<string[]>('rs-wc-hidden', []), zoom: clampZoom(store.get('rs-wc-zoom', 1)) }
  }
  return { hidden: [], zoom: zoom0 }
}
function saveView(listId: string, view: View) {
  store.set('rs-wc-views', { ...store.get<Record<string, View>>('rs-wc-views', {}), [listId]: view })
}

// Highlights are kept per list: true = highlighted, false = switched off (for ones highlighted to begin with).
const loadMarks = (listId: string) => store.get<Record<string, Record<string, boolean>>>('rs-wc-marks', {})[listId] ?? {}
const saveMarks = (listId: string, marks: Record<string, boolean>) =>
  store.set('rs-wc-marks', { ...store.get<Record<string, Record<string, boolean>>>('rs-wc-marks', {}), [listId]: marks })

/** Start over: the list you are working on goes back to every chart showing, at the normal zoom. */
export function resetWallView(lists: { id: string }[], studyingListId: string | null) {
  const remembered = store.get<string>('rs-wc-list', '')
  const id = lists.some((l) => l.id === remembered) ? remembered : (studyingListId ?? lists[0]?.id ?? '')
  saveView(id, { hidden: [], zoom: 1 })
}

export default function WallChart({ go, page = 'chart' }: { go: (h: string) => void; page?: Page }) {
  const cfg = PAGES[page]
  const CHARTS = cfg.charts
  const single = cfg.single
  const OLD_END = cfg.oldEnd
  const START_YEAR = cfg.start
  // The prophecy page keeps its own view for each list, apart from the history page.
  const vk = (id: string) => (page === 'chart' ? id : id + '~prophecy')
  const lists = useLists()
  const [listId, setListId] = useState<string>(() => {
    const r = store.get<string>('rs-wc-list', '')
    return lists.lists.some((l) => l.id === r) ? r : (lists.studying?.listId ?? lists.lists[0]?.id ?? '')
  })
  const [active, setActive] = useState<string>(() => {
    const s = store.get<string>('rs-wc-start', '')
    return cfg.single && CHARTS.some((c) => c.id === s) ? s : CHARTS[0].id
  })
  const [view0] = useState<View>(() => loadView(vk(listId), cfg.zoom, page !== 'chart'))
  const [ppy, setPpy] = useState<number>(view0.zoom)
  const [hidden, setHidden] = useState<string[]>(view0.hidden)
  // When one chart shows at a time, the years run just past that chart's own span.
  const span = single ? CHARTS.find((c) => c.id === active)?.axis : undefined
  const MIN_YEAR = span ? span.start - 25 : cfg.min
  const MAX_YEAR = span ? span.end + 25 : cfg.max
  const [openId, setOpenId] = useState<string | null>(null)
  const [marks, setMarks] = useState<Record<string, boolean>>(() => loadMarks(listId))
  const lit = (e: { id: string; key?: boolean }) => marks[e.id] ?? !!e.key
  const toggleMark = (e: { id: string; key?: boolean }) => {
    const next = { ...marks, [e.id]: !lit(e) }
    setMarks(next)
    saveMarks(listId, next)
  }
  const [israelOn, setIsraelOn] = useState<boolean>(() => store.get('rs-wc-israel', true))
  const showIsrael = page === 'chart' && israelOn
  const bandPx = showIsrael ? BAND : 0
  const [notesOpen, setNotesOpen] = useState<boolean>(() => store.get('rs-wc-notes', false))
  const showNotes = (on: boolean) => {
    setNotesOpen(on)
    store.set('rs-wc-notes', on)
  }
  const scroller = useRef<HTMLDivElement>(null)
  const centre = useRef<number | null>(null)
  const [pad, setPad] = useState<number>(() => Math.round(window.innerWidth / 2))
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(() => setPad(Math.round(el.clientWidth / 2)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const activeRef = useRef(active)
  const lockUntil = useRef(0)

  // The tab for the chart you are looking at lights up as you scroll, and the years follow it.
  const onScroll = () => {
    const el = scroller.current
    if (!el || single) return
    let cur = ''
    for (const c of CHARTS) {
      const sec = document.getElementById('wc-sec-' + c.id)
      if (sec && sec.offsetTop <= el.scrollTop + 60 + bandPx) cur = c.id
    }
    if (cur && cur !== activeRef.current) {
      activeRef.current = cur
      setActive(cur)
      // Scrolling down into the next chart brings its own years into view, as its tab does.
      if (Date.now() >= lockUntil.current) {
        const left = leftFor(cur)
        if (left !== null) el.scrollTo({ left, behavior: 'smooth' })
      }
    }
  }

  // With one chart at a time, showing a chart puts its own years in the middle of the screen.
  const centreChart = (id: string, ppyNow = ppy) => {
    const el = scroller.current
    const ch = CHARTS.find((c) => c.id === id)
    if (!el || !ch) return
    el.scrollTo({ top: 0, left: Math.max(0, ((ch.axis.start + ch.axis.end) / 2 - (ch.axis.start - 25)) * ppyNow - el.clientWidth / 2) })
  }
  useEffect(() => {
    if (!single) return
    // Each chart opens sized to fit the width of the screen, so there is nothing to scroll sideways.
    // The zoom buttons still work from there.
    const fit = () => {
      const el = scroller.current
      if (!el) return
      const years = MAX_YEAR - MIN_YEAR
      const z = Math.min(24, Math.max(0.3, Math.floor(((el.clientWidth - 24) / years) * 100) / 100))
      setPpy(z)
      centreChart(active, z)
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  // Opened from the timeline box: start at the chart you were looking at.
  // The chart to open at is read once, so a second run of this effect (React runs effects twice in development)
  // opens at the same place and does not put the view back at the start.
  const startFrom = useRef<string | null>(null)
  if (startFrom.current === null) startFrom.current = store.get<string>("rs-wc-start", "")
  useEffect(() => {
    const start = startFrom.current
    store.set("rs-wc-start", "")
    if (single) return
    if (start) jump(start, false)
    else showFirstChart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A fresh chart opens at its first section, so the years across are that section's own years.
  const showFirstChart = (ppyNow = ppy) => {
    const el = scroller.current
    const first = CHARTS[0]
    if (el && first) el.scrollLeft = Math.max(0, (first.axis.start - MIN_YEAR) * ppyNow - 20)
    else centreOn(START_YEAR, ppyNow)
  }

  // Scroll sideways so the given year is in the middle of the screen.
  const centreOn = (year: number, ppyNow = ppy) => {
    const el = scroller.current
    if (el) el.scrollLeft = Math.max(0, (year - MIN_YEAR) * ppyNow - el.clientWidth / 2)
  }

  // Where to scroll sideways to see a chart's own years.
  const leftFor = (id: string): number | null => {
    const el = scroller.current
    const chart = CHARTS.find((c) => c.id === id)
    if (!el || !chart) return null
    // How far right the chart went before the extra room was added: the last year, or the end of the
    // longest label past it. The older tabs never scroll beyond this, so they keep their usual view.
    const farthestRight = () => {
      const canvasLeft = el.querySelector('.wc-canvas')?.getBoundingClientRect().left ?? 0
      let right = (OLD_END - MIN_YEAR) * ppy
      el.querySelectorAll('.wc-group:not(#wc-sec-church) .wc-item').forEach((i) => {
        right = Math.max(right, i.getBoundingClientRect().right - canvasLeft)
      })
      return right
    }
    // The New Testament and Revelation come at the far end of time, so they are centered on their own
    // years. Every other chart keeps the view it has always had, which never goes past the end of the chart.
    const centred = cfg.allCentred || id === 'nt' || id === 'rev' || id === 'church'
    const left = centred
      ? ((chart.axis.start + chart.axis.end) / 2 - MIN_YEAR) * ppy - el.clientWidth / 2
      : Math.min((chart.axis.start - MIN_YEAR) * ppy - 20, farthestRight() - el.clientWidth)
    return Math.max(0, left)
  }

  // A tab takes you to that chart: down to its section and across to the years it covers.
  const jump = (id: string, smooth = true) => {
    const el = scroller.current
    const sec = document.getElementById('wc-sec-' + id)
    const left = leftFor(id)
    if (!el || !sec || left === null) return
    // While this scroll is under way, passing other charts must not pull the view sideways.
    lockUntil.current = Date.now() + (smooth ? 1500 : 500)
    activeRef.current = id
    el.scrollTo({
      top: sec.offsetTop - 28 - bandPx,
      left,
      behavior: smooth ? 'smooth' : 'auto',
    })
    setActive(id)
  }

  // Choosing another list brings back that list's own view (a new list starts fresh).
  const switchList = (id: string) => {
    if (id === listId) return
    const v = loadView(vk(id), cfg.zoom, page !== 'chart')
    setListId(id)
    store.set('rs-wc-list', id)
    setHidden(v.hidden)
    setMarks(loadMarks(id))
    setPpy(v.zoom)
    setOpenId(null)
    scroller.current?.scrollTo({ top: 0 })
    if (single) centreChart(active, v.zoom)
    else {
      showFirstChart(v.zoom)
      lockUntil.current = Date.now() + 500
      activeRef.current = CHARTS[0].id
      setActive(CHARTS[0].id)
    }
  }

  const setZoom = (next: number) => {
    const el = scroller.current
    if (el) centre.current = MIN_YEAR + (el.scrollLeft + el.clientWidth / 2) / ppy
    const z = Math.min(24, Math.max(0.3, Math.round(next * 100) / 100))
    setPpy(z)
    saveView(vk(listId), { hidden, zoom: z })
  }
  // keep the same years in the middle of the screen after zooming
  useLayoutEffect(() => {
    const el = scroller.current
    if (el && centre.current !== null) {
      el.scrollLeft = (centre.current - MIN_YEAR) * ppy - el.clientWidth / 2
      centre.current = null
    }
  }, [ppy])

  const toggle = (id: string) => {
    const next = hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id]
    setHidden(next)
    saveView(vk(listId), { hidden: next, zoom: ppy })
  }

  const width = (MAX_YEAR - MIN_YEAR) * ppy
  const step = single ? (MAX_YEAR - MIN_YEAR <= 250 ? 20 : MAX_YEAR - MIN_YEAR <= 700 ? 50 : 100) : ppy < 0.5 ? 200 : ppy < 3 ? 100 : 50
  const ticks: number[] = []
  for (let y = Math.ceil(MIN_YEAR / step) * step; y <= MAX_YEAR; y += step) ticks.push(y)

  const groups = useMemo(
    () =>
      CHARTS.map((c) => ({
        chart: c,
        lanes: c.lanes.map((lane) => {
          const entries = c.entries.filter((e) => e.lane === lane.id)
          // Usually the dated rows come first and the ones with no agreed date follow. A lane that
          // is in the order of the book keeps them where they fall, so the reading order holds.
          const parts: Part[] = []
          if (lane.inOrder) {
            for (const e of entries) {
              const last = parts[parts.length - 1]
              if (e.undated) {
                if (last && last.kind === 'undated') last.items.push(e)
                else parts.push({ kind: 'undated', items: [e] })
              } else if (last && last.kind === 'rows') last.list.push(e)
              else parts.push({ kind: 'rows', list: [e], placed: [], rows: 0 })
            }
            for (const p of parts) if (p.kind === 'rows') Object.assign(p, pack(p.list, ppy, MIN_YEAR, c.marks === 'lines'))
          } else {
            parts.push({ kind: 'rows', list: entries, ...pack(entries, ppy, MIN_YEAR, c.marks === 'lines') })
            const items = entries.filter((e) => e.undated)
            if (items.length) parts.push({ kind: 'undated', items })
          }
          return { lane, entries, parts }
        }),
      })),
    [ppy, page, MIN_YEAR],
  )

  const all = CHARTS.flatMap((c) => c.entries)
  const open = all.find((e) => e.id === openId) ?? null

  return (
    <div className="wc">
      <header className="wc-bar">
        <a className="wc-back" href={store.get<string>('rs-last', '') || '#Rev.1.1'} onClick={(e) => { e.preventDefault(); go(store.get<string>('rs-last', '') || '#Rev.1.1') }}>
          ← Back to reading
        </a>
        <h1>{cfg.title}</h1>
        {lists.lists.find((l) => l.id === listId) && (
          <span className="wc-listname" title="The charts you show or hide are remembered for this list">
            for {lists.lists.find((l) => l.id === listId)?.name}
          </span>
        )}
        <div className="wc-zoom" role="group" aria-label="Zoom">
          <button onClick={() => setZoom(ppy / 1.4)} aria-label="Zoom out">−</button>
          <input
            type="range" min={0.3} max={24} step={0.1} value={ppy}
            onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom"
          />
          <button onClick={() => setZoom(ppy * 1.4)} aria-label="Zoom in">+</button>
        </div>
        {page === 'chart' && <span className="wc-legend"><i className="shared-key" /> pale start = ruled jointly with the king before</span>}
        {page === 'chart' && (
          <button className="wc-print" aria-pressed={israelOn} title="A line of Israel and the promised line that stays in view as you scroll" onClick={() => { setIsraelOn(!israelOn); store.set('rs-wc-israel', !israelOn) }}>
            {israelOn ? 'Hide Israel line' : 'Israel line'}
          </button>
        )}
        <button className="wc-print" onClick={() => showNotes(!notesOpen)} aria-expanded={notesOpen}>
          {notesOpen ? 'Hide notes' : 'My notes'}
        </button>
        <select className="wc-pagesel" value={page} aria-label="Switch to another chart" onChange={(e) => go('#' + e.target.value)}>
          {PAGE_LIST.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
        </select>
        {CHARTS.length > 1 && <div className="wc-chips" role="tablist" aria-label="Jump to a chart">
          {CHARTS.filter((c) => single || !hidden.includes(c.id)).map((c) => (
            <button
              key={c.id}
              role="tab"
              className={c.id === active ? 'on' : ''}
              aria-selected={c.id === active}
              onClick={() => (single ? (setActive(c.id), setOpenId(null)) : jump(c.id))}
            >
              {c.tab}
            </button>
          ))}
          {!single && hidden.length > 0 && <span className="wc-hidden-label">Hidden:</span>}
          {CHARTS.filter((c) => !single && hidden.includes(c.id)).map((c) => (
            <button key={c.id} className="wc-restore" title="Show this chart again" onClick={() => toggle(c.id)}>
              + {c.tab}
            </button>
          ))}
        </div>}
      </header>

      <div className="wc-scroll" ref={scroller} onScroll={onScroll}>
        <div className="wc-canvas" style={{ width: width + (single ? 0 : pad) }}>
          <div className="wc-axis">
            {ticks.map((y) => (
              <span key={y} style={{ left: (y - MIN_YEAR) * ppy }}>{yearLabel(y)}</span>
            ))}
          </div>
          {showIsrael && (
            <div className="wc-israel" role="group" aria-label="Israel and the promised line" style={{ height: BAND }}>
              <i className="wc-israel-line" style={{ width }} />
              {ISRAEL_LINE.map((m) => (
                <span
                  key={m.label}
                  className={`wc-im${m.gold ? ' gold' : ''}${m.below ? ' below' : ''}${m.start ? ' start' : ''}${ppy < 0.5 ? ' compact' : ''}`}
                  style={{ left: (m.y - MIN_YEAR) * ppy }}
                  title={m.tip}
                >
                  <b />
                  <em>{m.label}</em>
                </span>
              ))}
            </div>
          )}
          <div className="wc-grid">
            {ticks.map((y) => (
              <i key={y} style={{ left: (y - MIN_YEAR) * ppy }} />
            ))}
          </div>

          {groups.filter((g) => (single ? g.chart.id === active : !hidden.includes(g.chart.id))).map(({ chart, lanes }) => (
            <section key={chart.id} id={'wc-sec-' + chart.id} className="wc-group">
              <h2>
                <span>
                  {chart.title}
                  {!single && <button className="wc-hide" title="Hide this chart" onClick={() => toggle(chart.id)}>Hide</button>}
                </span>
              </h2>
              {lanes.map(({ lane, entries, parts }) => (
                entries.length === 0 ? null : (
                  <div key={lane.id} className={`wc-lane${lane.spaceAfter ? ' space-after' : ''}`}>
                    <h3><span>{lane.title}</span></h3>
                    {parts.map((part, i) =>
                      part.kind === 'rows' ? (
                        part.rows === 0 ? null : (
                          <div key={i} className="wc-rows" style={{ height: part.rows * ROW_H }}>
                            {part.placed.map(({ e, x, w, row }) => (
                            <button
                              key={e.id}
                              className={`wc-item${e.uncertain ? ' uncertain' : ''}${lit(e) ? ' lit' : ''}${openId === e.id ? ' open' : ''}`}
                              style={{ left: x, top: row * ROW_H, minWidth: w }}
                              title={`${e.name} · ${e.dates}`}
                              onClick={() => setOpenId(openId === e.id ? null : e.id)}
                            >
                              <span
                                className={`wc-fill tl-bar lane-${e.lane}${e.end || chart.marks === 'lines' ? '' : ' dot'}${e.uncertain ? (chart.marks === 'lines' ? ' dashed' : ' uncertain') : ''}`}
                                style={{ width: e.end ? w : chart.marks === 'lines' ? SHORT : 8 }}
                              >
                                {e.sharedUntil && e.end ? (
                                  <i className="shared" style={{ width: `${((e.sharedUntil - e.start) / (e.end - e.start)) * 100}%` }} />
                                ) : null}
                              </span>
                              <span className="wc-name">{lit(e) ? '★ ' : ''}{e.name}</span>
                            </button>
                            ))}
                          </div>
                        )
                      ) : (
                        <p key={i} className="wc-undated">
                          {lane.undatedLabel ?? 'No agreed date:'}{' '}
                          {part.items.map((e) => (
                            <button key={e.id} className={lit(e) ? 'lit' : ''} onClick={() => setOpenId(openId === e.id ? null : e.id)}>
                              <i className={`tl-bar lane-${e.lane} wc-chipdot`} />
                              {lit(e) ? '★ ' : ''}{e.name}
                            </button>
                          ))}
                        </p>
                      ),
                    )}
                  </div>
                )
              ))}
            </section>
          ))}
        </div>
      </div>

      {notesOpen && <WallNotes api={lists} listId={listId} onPick={switchList} go={go} onClose={() => showNotes(false)} />}

      {open && (
        <aside className="wc-detail" role="dialog" aria-label={open.name}>
          <button className="wc-x" aria-label="Close" onClick={() => setOpenId(null)}>✕</button>
          <h2>{open.name}</h2>
          <p className="wc-dates">{open.where ? `${open.where} · ${open.dates}` : open.dates}</p>
          <p>{open.note}</p>
          <button className="wc-addnote" aria-pressed={lit(open)} onClick={() => toggleMark(open)}>
            {lit(open) ? '★ Highlighted (tap to remove)' : '☆ Highlight'}
          </button>
          <button
            className="wc-addnote"
            onClick={() => {
              const id = lists.lists.find((l) => l.id === listId)?.id ?? lists.lists[0]?.id ?? lists.addList('My notes')
              const line = `• ${open.name}: ${open.dates}${open.where ? ' · ' + open.where : ''}`
              const current = lists.lists.find((l) => l.id === id)?.note ?? ''
              lists.setListNote(id, current ? current.replace(/\s+$/, '') + '\n' + line : line)
              if (id !== listId) switchList(id)
              showNotes(true)
            }}
          >
            + Add to my notes
          </button>
          {open.refs.length > 0 && (
            <p className="tl-refs">
              {open.refs.map((ref) => (
                <a key={ref.hash + ref.label} href={ref.hash} onClick={(ev) => { ev.preventDefault(); go(ref.hash) }}>
                  {ref.label}
                </a>
              ))}
            </p>
          )}
        </aside>
      )}
    </div>
  )
}
