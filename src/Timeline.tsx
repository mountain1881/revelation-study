import { useEffect, useState, type ReactNode } from 'react'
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

export function Timeline({
  go,
  onClose,
  focus,
  defaultChart,
  near,
}: {
  go: (h: string) => void
  onClose: () => void
  focus: Target | null
  defaultChart: string
  near: { abbr: string; lo: number; hi: number }
}) {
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

  const chart = CHARTS.find((c) => c.id === chartId) ?? CHARTS[0]

  return (
    <div className="timeline-pop" role="region" aria-label="Timeline">
      <div className="lists-head">
        <div className="tl-tabs" role="tablist">
          {CHARTS.map((c) => (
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
  near: { abbr: string; lo: number; hi: number }
}) {
  const { start: axisStart, end: axisEnd, ticks } = chart.axis
  const pct = (year: number) => Math.min(100, Math.max(0, ((year - axisStart) / (axisEnd - axisStart)) * 100))

  const isNear = (e: TimelineEntry) =>
    (e.books?.includes(near.abbr) ?? false) ||
    e.refs.some((ref) => {
      const [abbr, ch] = ref.hash.slice(1).split('.')
      return abbr === near.abbr && Number(ch) >= near.lo && Number(ch) <= near.hi
    })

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
                        <small>{e.dates}</small>
                      </span>
                      <span className="tl-track">
                        {grid}
                        {e.undated ? (
                          <span className="tl-undated">order only</span>
                        ) : e.end ? (
                          <span
                            className={`tl-bar lane-${e.lane}${e.uncertain ? ' uncertain' : ''}`}
                            style={{ left: `${left}%`, width: `${width}%` }}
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
