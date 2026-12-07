import { useEffect, useState, type ReactNode } from 'react'
import { AXIS_END, AXIS_START, LANES, NAME_LINKS, TIMELINE, type TimelineEntry } from './lib/timeline'

const SPAN = AXIS_START - AXIS_END
const pct = (year: number) => ((AXIS_START - year) / SPAN) * 100
const TICKS = [600, 550, 500, 450, 400, 350]

/** Wraps the names in a verse of Daniel so tapping one opens the timeline at that king. */
export function linkNames(text: string, onName: (id: string) => void): ReactNode {
  const parts = text.split(/\b(Nebuchadnezzar|Belshazzar|Darius|Cyrus|Jehoiakim)\b/)
  return parts.map((p, i) =>
    Object.prototype.hasOwnProperty.call(NAME_LINKS, p) ? (
      <span
        key={i}
        className="name-link"
        role="link"
        tabIndex={0}
        title="See when he lived"
        onClick={(e) => { e.stopPropagation(); onName(NAME_LINKS[p]) }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            e.stopPropagation()
            onName(NAME_LINKS[p])
          }
        }}
      >
        {p}
      </span>
    ) : (
      p
    ),
  )
}

export function Timeline({
  go,
  onClose,
  focusId,
  near,
}: {
  go: (h: string) => void
  onClose: () => void
  focusId: string | null
  near: { abbr: string; lo: number; hi: number }
}) {
  const [openId, setOpenId] = useState<string | null>(focusId)

  useEffect(() => {
    setOpenId(focusId)
    if (focusId) {
      // wait a frame so the detail has rendered before scrolling to it
      requestAnimationFrame(() =>
        document.getElementById(`tl-${focusId}`)?.scrollIntoView({ block: 'center' }),
      )
    }
  }, [focusId])

  const isNear = (e: TimelineEntry) =>
    e.refs.some((ref) => {
      const [abbr, ch] = ref.hash.slice(1).split('.')
      return abbr === near.abbr && Number(ch) >= near.lo && Number(ch) <= near.hi
    })

  return (
    <div className="timeline-pop" role="region" aria-label="Timeline">
      <div className="lists-head">
        <strong>Timeline</strong>
        <button className="search-close" onClick={onClose} aria-label="Close timeline">✕</button>
      </div>
      <p className="tl-intro">
        Dates are BC and approximate; scholars differ by a year or two. Rows for the chapters you are reading are marked.
      </p>

      <div className="tl-scroll">
        <div className="tl-chart">
          <div className="tl-row tl-axis">
            <span className="tl-label" />
            <span className="tl-track">
              {TICKS.map((t) => (
                <span key={t} className="tl-tick" style={{ left: `${pct(t)}%` }}>{t}</span>
              ))}
            </span>
          </div>

          {LANES.map((lane) => (
            <section key={lane.id} className="tl-lane">
              <h4>{lane.title}</h4>
              {TIMELINE.filter((e) => e.lane === lane.id).map((e) => {
                const open = openId === e.id
                const left = pct(e.start)
                const width = e.end ? Math.max(pct(e.end) - pct(e.start), 0.8) : 0
                return (
                  <div key={e.id} id={`tl-${e.id}`} className={`tl-item${isNear(e) ? ' near' : ''}${open ? ' open' : ''}`}>
                    <button className="tl-row" onClick={() => setOpenId(open ? null : e.id)} aria-expanded={open}>
                      <span className="tl-label">
                        <b>{e.name}</b>
                        <small>{e.dates}</small>
                      </span>
                      <span className="tl-track">
                        {e.end ? (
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
                      </div>
                    )}
                  </div>
                )
              })}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
