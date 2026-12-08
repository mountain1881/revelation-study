import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { store } from './lib/store'
import type { ListsApi } from './listsStore'

type Pos = { x: number; y: number }
type Size = { w: number; h: number }

const isPhone = () => window.matchMedia('(max-width: 860px)').matches

/** A box that grows to show everything in it, up to most of the window's height. */
function GrowBox({
  value,
  onChange,
  minRows,
  tick,
  ...rest
}: {
  value: string
  onChange: (v: string) => void
  minRows: number
  tick: unknown
  placeholder?: string
  'aria-label': string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight + 2, window.innerHeight * 0.62)}px`
  }, [value, tick])
  return (
    <textarea
      ref={ref}
      className="note-box"
      rows={minRows}
      maxLength={20000}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  )
}

/**
 * Your lists, inside the wall chart, so you can write notes without leaving the timeline.
 * The panel can be dragged by its title and resized by its corner. When it is wide enough,
 * the list's own note and its verses sit side by side, so you can read one and write the other.
 */
export default function WallNotes({ api, go, onClose }: { api: ListsApi; go: (h: string) => void; onClose: () => void }) {
  const remembered = store.get<string>('rs-wc-list', '')
  const first = api.studying?.listId ?? api.lists[0]?.id ?? ''
  const [listId, setListId] = useState(api.lists.some((l) => l.id === remembered) ? remembered : first)
  const [newName, setNewName] = useState('')
  const list = api.lists.find((l) => l.id === listId) ?? api.lists[0]
  const studyingItem = list?.items.find((i) => i.id === api.studying?.itemId)

  // Where the panel sits and how big it is are remembered.
  const panel = useRef<HTMLElement>(null)
  const grab = useRef<{ dx: number; dy: number } | null>(null)
  const resizing = useRef(false)
  const clamp = (p: Pos): Pos => ({
    x: Math.min(Math.max(0, p.x), Math.max(0, window.innerWidth - 140)),
    y: Math.min(Math.max(0, p.y), Math.max(0, window.innerHeight - 60)),
  })
  const [pos, setPos] = useState<Pos | null>(() => {
    const p = store.get<Pos | null>('rs-wc-notes-pos', null)
    return p ? clamp(p) : null
  })
  const [size, setSize] = useState<Size | null>(() => store.get<Size | null>('rs-wc-notes-size', null))

  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (isPhone() || (e.target as HTMLElement).closest('button')) return
    const rect = panel.current?.getBoundingClientRect()
    if (!rect) return
    grab.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!grab.current) return
    const next = clamp({ x: e.clientX - grab.current.dx, y: e.clientY - grab.current.dy })
    setPos(next)
    store.set('rs-wc-notes-pos', next)
  }
  const endDrag = () => {
    grab.current = null
  }
  const reset = () => {
    setPos(null)
    setSize(null)
    store.set('rs-wc-notes-pos', null)
    store.set('rs-wc-notes-size', null)
    if (panel.current) {
      panel.current.style.width = ''
      panel.current.style.height = ''
    }
  }

  // The corner is the browser's own resize handle. Note the size when the mouse lets go of it.
  const downOnPanel = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    resizing.current = !isPhone() && e.clientX > r.right - 26 && e.clientY > r.bottom - 26
  }
  useEffect(() => {
    const el = panel.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      if (!resizing.current) return
      const next = { w: el.offsetWidth, h: el.offsetHeight }
      setSize(next)
      store.set('rs-wc-notes-size', next)
    })
    ro.observe(el)
    const release = () => { setTimeout(() => { resizing.current = false }, 50) }
    window.addEventListener('pointerup', release)
    window.addEventListener('mouseup', release)
    return () => {
      ro.disconnect()
      window.removeEventListener('pointerup', release)
      window.removeEventListener('mouseup', release)
    }
  }, [])

  const pick = (id: string) => {
    setListId(id)
    store.set('rs-wc-list', id)
  }
  const create = () => {
    const n = newName.trim()
    if (!n) return
    const id = api.addList(n)
    setNewName('')
    pick(id)
  }

  const style =
    !isPhone() && (pos || size)
      ? {
          ...(pos ? { left: pos.x, top: pos.y, right: 'auto' } : {}),
          ...(size ? { width: size.w, height: size.h, maxHeight: 'none' } : {}),
        }
      : undefined

  return (
    <aside
      ref={panel}
      className="wc-notes"
      aria-label="My notes"
      style={style}
      onPointerDown={downOnPanel}
    >
      <div
        className="wc-notes-head"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest('button')) reset() }}
        title="Drag to move. Drag the bottom-right corner to resize. Double-click to put it back."
      >
        <strong>My notes</strong>
        <button className="wc-x" aria-label="Close notes" onClick={onClose}>✕</button>
      </div>

      <div className="wc-notes-top">
        {api.lists.length === 0 ? (
          <p className="empty">No lists yet. Start one here, or from the reading page with "+ Add to list".</p>
        ) : (
          <label className="wc-notes-pick">
            List
            <select value={list?.id} onChange={(e) => pick(e.target.value)}>
              {api.lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </label>
        )}
        <form className="wc-notes-new" onSubmit={(e) => { e.preventDefault(); create() }}>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New list…" aria-label="New list name" />
          <button type="submit">+ New</button>
        </form>
        {studyingItem && (
          <p className="wc-notes-now">
            Studying:{' '}
            <a href={studyingItem.hash} onClick={(e) => { e.preventDefault(); go(studyingItem.hash) }}>
              {studyingItem.name || studyingItem.ref}
            </a>
          </p>
        )}
      </div>

      {list && (
        <div className="wc-notes-cols">
          <section>
            <label className="wc-notes-label">Notes for this list</label>
            <GrowBox
              value={list.note ?? ''}
              onChange={(v) => api.setListNote(list.id, v)}
              minRows={7}
              tick={size}
              placeholder="Write or paste here. Tap a row on the chart, then press Add to my notes, to drop it in."
              aria-label={`Notes for ${list.name}`}
            />
          </section>
          {list.items.length > 0 && (
            <section>
              <label className="wc-notes-label">Verses in this list</label>
              {list.items.map((it) => (
                <div key={it.id} className="wc-notes-item">
                  <a href={it.hash} onClick={(e) => { e.preventDefault(); go(it.hash) }}>
                    <b>{it.name || it.ref}</b>
                    {it.name && <span> {it.ref}</span>}
                  </a>
                  <GrowBox
                    value={it.note}
                    onChange={(v) => api.updateItem(list.id, it.id, { note: v })}
                    minRows={3}
                    tick={size}
                    placeholder="Note"
                    aria-label={`Note for ${it.name || it.ref}`}
                  />
                </div>
              ))}
            </section>
          )}
        </div>
      )}
    </aside>
  )
}
