import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { store } from './lib/store'
import { CHARTS, NAME_PATTERN, type Chart, type Target, type TimelineEntry } from './lib/timeline'

/** Wraps the names in a verse so tapping one opens the timeline at that person. */
export function linkNames(
  text: string,
  onName: (t: Target) => void,
  resolve: (name: string) => Target | null,
): ReactNode {
  // A global copy of the pattern, split with a capture group: odd positions are the names.
  const parts = text.split(new RegExp(NAME_PATTERN.source))
  return parts.map((p, i) => {
    const target = i % 2 === 1 ? resolve(p) : null
    if (!target) return p
    return (
      <span
        key={i}
        className="name-link"
        role="link"
        tabIndex={0}
        title="See when this was"
        onClick={(e) => { e.stopPropagation(); onName(target) }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            e.stopPropagation()
            onName(target)
          }
        }}
      >
        {p}
      </span>
    )
  })
}

/** What you are reading: the book, the chapters on screen, and the verse you picked, if any. */
export type Near = { abbr: string; name: string; lo: number; hi: number; chapter: number; verse: number | null }

/** Verse ranges a row names for one book, from text like "Daniel 8:14; 12:11–12". */
function whereRanges(where: string, bookName: string): { ch: number; from: number; to: number }[] {
  const out: { ch: number; from: number; to: number }[] = []
  let current = ''
  for (const seg of where.split(';')) {
    const s = seg.trim()
    const named = s.match(/^((?:[1-3] )?[A-Za-z][A-Za-z ]*?)\s+\d/)
    if (named) current = named[1]
    if (current !== bookName) continue
    for (const m of s.matchAll(/(\d+):(\d+)(?:[–-](\d+))?/g)) {
      out.push({ ch: Number(m[1]), from: Number(m[2]), to: Number(m[3] ?? m[2]) })
    }
  }
  return out
}

export function Timeline({
  go,
  onClose,
  focus,
  defaultChart,
  near,
  charts,
  fullHref,
  picker,
}: {
  go: (h: string) => void
  onClose: () => void
  focus: Target | null
  defaultChart: string
  near: Near
  /** Which charts to show. The history charts if left out. */
  charts?: Chart[]
  /** Where the Full page link goes. */
  fullHref?: string
  /** Pick the chart from a list instead of a row of tabs, for when there are many. */
  picker?: boolean
}) {
  const list = charts ?? CHARTS
  const [chartId, setChartId] = useState(focus?.chart ?? defaultChart)
  const [openId, setOpenId] = useState<string | null>(focus?.id ?? null)

  useEffect(() => {
    if (!focus) return
    setChartId(focus.chart)
    setOpenId(focus.id)
    // wait a frame so the chart has rendered before scrolling to the row
    requestAnimationFrame(() =>
      document.getElementById(`tl-${focus.id}`)?.scrollIntoView({ block: 'center' }),
    )
  }, [focus])

  const chart = list.find((c) => c.id === chartId) ?? list[0]

  // On wide screens the box can be dragged by its title bar (double-click it to put it back).
  // Its position is remembered. On phones it stays a slide-up sheet.
  const popRef = useRef<HTMLDivElement>(null)
  const grab = useRef<{ dx: number; dy: number } | null>(null)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(() =>
    store.get<{ x: number; y: number } | null>('rs-tl-pos', null),
  )
  const isPhone = () => window.matchMedia('(max-width: 860px)').matches
  const clampPos = (x: number, y: number) => ({
    x: Math.min(Math.max(0, x), Math.max(0, window.innerWidth - 120)),
    y: Math.min(Math.max(0, y), Math.max(0, window.innerHeight - 60)),
  })

  useEffect(() => {
    // a saved position may be off screen if the window is now smaller
    setPos((p) => (p ? clampPos(p.x, p.y) : p))
  }, [])

  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (isPhone() || (e.target as HTMLElement).closest('button, a')) return
    const rect = popRef.current?.getBoundingClientRect()
    if (!rect) return
    grab.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!grab.current) return
    setPos(clampPos(e.clientX - grab.current.dx, e.clientY - grab.current.dy))
  }
  const endDrag = () => {
    if (!grab.current) return
    grab.current = null
    if (pos) store.set('rs-tl-pos', pos)
  }
  const resetPos = () => {
    setPos(null)
    store.set('rs-tl-pos', null)
  }

  return (
    <div
      className="timeline-pop"
      role="region"
      aria-label="Timeline"
      ref={popRef}
      style={pos && !isPhone() ? { position: 'fixed', left: pos.x, top: pos.y, right: 'auto' } : undefined}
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
        {picker ? (
          <select
            className="tl-pick"
            aria-label="Choose a chart"
            value={chart.id}
            onChange={(e) => { setChartId(e.target.value); setOpenId(null) }}
          >
            {list.map((c) => <option key={c.id} value={c.id}>{c.tab}</option>)}
          </select>
        ) : (
        <div className="tl-tabs" role="tablist">
          {list.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={c.id === chart.id}
              className={c.id === chart.id ? 'active' : ''}
              onClick={() => { setChartId(c.id); setOpenId(null) }}
            >
              {c.tab}
            </button>
          ))}
        </div>
        )}
        <a className="tl-full" href={fullHref ?? '#chart'} onClick={() => store.set("rs-wc-start", chart.id)} title="Open every chart on one full page">Full page ↗</a>
        <button className="search-close" onClick={onClose} aria-label="Close timeline">✕</button>
      </div>
      <ChartView chart={chart} openId={openId} setOpenId={setOpenId} go={go} onClose={onClose} near={near} />
    </div>
  )
}

function ChartView({
  chart,
  openId,
  setOpenId,
  go,
  onClose,
  near,
}: {
  chart: Chart
  openId: string | null
  setOpenId: (id: string | null) => void
  go: (h: string) => void
  onClose: () => void
  near: Near
}) {
  const { start: axisStart, end: axisEnd, ticks } = chart.axis
  const pct = (year: number) => Math.min(100, Math.max(0, ((year - axisStart) / (axisEnd - axisStart)) * 100))

  const isNear = (e: TimelineEntry) => {
    // With a verse picked, a row that names verses is marked only when your verse is one of them.
    if (near.verse && e.where) {
      const ranges = whereRanges(e.where, near.name)
      if (ranges.length) return ranges.some((x) => x.ch === near.chapter && near.verse! >= x.from && near.verse! <= x.to)
    }
    return (e.books?.includes(near.abbr) ?? false) ||
    e.refs.some((ref) => {
      const [abbr, ch] = ref.hash.slice(1).split('.')
      return abbr === near.abbr && Number(ch) >= near.lo && Number(ch) <= near.hi
    })
  }

  const grid = (
    <>
      {ticks.map((t) => (
        <span key={t.year} className="tl-gridline" style={{ left: `${pct(t.year)}%` }} />
      ))}
    </>
  )

  return (
    <>
      <p className="tl-intro">{chart.intro}</p>
      <div className="tl-scroll">
        <div className="tl-chart">
          <div className="tl-row tl-axis">
            <span className="tl-label" />
            <span className="tl-track">
              {ticks.map((t) => (
                <span key={t.year} className="tl-tick" style={{ left: `${pct(t.year)}%` }}>{t.label}</span>
              ))}
            </span>
          </div>

          {chart.lanes.map((lane) => (
            <section key={lane.id} className="tl-lane">
              <h4>{lane.title}</h4>
              {chart.entries.filter((e) => e.lane === lane.id).map((e) => {
                const open = openId === e.id
                const left = pct(e.start)
                const width = e.end ? Math.max(pct(e.end) - left, 0.8) : 0
                return (
                  <div key={e.id} id={`tl-${e.id}`} className={`tl-item${isNear(e) ? ' near' : ''}${open ? ' open' : ''}`}>
                    <button className="tl-row" onClick={() => setOpenId(open ? null : e.id)} aria-expanded={open}>
                      <span className="tl-label">
                        <b>{e.name}</b>
                        <small>{e.where ? `${e.where} · ${e.dates}` : e.dates}</small>
                      </span>
                      <span className="tl-track">
                        {grid}
                        {e.undated ? (
                          <span className="tl-undated">no agreed date</span>
                        ) : e.end ? (
                          <span
                            className={`tl-bar lane-${e.lane}${e.uncertain ? (chart.marks === 'lines' ? ' dashed' : ' uncertain') : ''}`}
                            style={{ left: `${left}%`, width: `${width}%` }}
                          >
                            {e.sharedUntil && e.end ? (
                              <i className="shared" style={{ width: `${((e.sharedUntil - e.start) / (e.end - e.start)) * 100}%` }} />
                            ) : null}
                          </span>
                        ) : chart.marks === 'lines' ? (
                          <span
                            className={`tl-bar lane-${e.lane}${e.uncertain ? ' dashed' : ''}`}
                            style={{ left: `calc(${left}% - 14px)`, width: 28 }}
                          />
                        ) : (
                          <span className={`tl-dot${e.uncertain ? ' uncertain' : ''}`} style={{ left: `${left}%` }} />
                        )}
                      </span>
                    </button>
                    {open && (
                      <div className="tl-detail">
                        <p>{e.note}</p>
                        {e.refs.length > 0 && (
                          <p className="tl-refs">
                            {e.refs.map((ref) => (
                              <a
                                key={ref.hash + ref.label}
                                href={ref.hash}
                                onClick={(ev) => { ev.preventDefault(); go(ref.hash); onClose() }}
                              >
                                {ref.label}
                              </a>
                            ))}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
