import { useState } from 'react'
import { store } from './lib/store'
import type { ListsApi } from './listsStore'

/** Your lists, inside the wall chart, so you can write notes without leaving the timeline. */
export default function WallNotes({ api, go, onClose }: { api: ListsApi; go: (h: string) => void; onClose: () => void }) {
  const remembered = store.get<string>('rs-wc-list', '')
  const first = api.studying?.listId ?? api.lists[0]?.id ?? ''
  const [listId, setListId] = useState(api.lists.some((l) => l.id === remembered) ? remembered : first)
  const [newName, setNewName] = useState('')
  const list = api.lists.find((l) => l.id === listId) ?? api.lists[0]
  const studyingItem = list?.items.find((i) => i.id === api.studying?.itemId)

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

  return (
    <aside className="wc-notes" aria-label="My notes">
      <div className="wc-notes-head">
        <strong>My notes</strong>
        <button className="wc-x" aria-label="Close notes" onClick={onClose}>✕</button>
      </div>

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

      {list && (
        <>
          {studyingItem && (
            <p className="wc-notes-now">
              Studying:{' '}
              <a href={studyingItem.hash} onClick={(e) => { e.preventDefault(); go(studyingItem.hash) }}>
                {studyingItem.name || studyingItem.ref}
              </a>
            </p>
          )}
          <label className="wc-notes-label">Notes for this list</label>
          <textarea
            className="note-box"
            rows={7}
            maxLength={20000}
            value={list.note ?? ''}
            onChange={(e) => api.setListNote(list.id, e.target.value)}
            placeholder="Write or paste here. Tap a row on the chart, then press Add to notes, to drop it in."
            aria-label={`Notes for ${list.name}`}
          />
          {list.items.length > 0 && <label className="wc-notes-label">Verses in this list</label>}
          {list.items.map((it) => (
            <div key={it.id} className="wc-notes-item">
              <a href={it.hash} onClick={(e) => { e.preventDefault(); go(it.hash) }}>
                <b>{it.name || it.ref}</b>
                {it.name && <span> {it.ref}</span>}
              </a>
              <textarea
                className="note-box"
                rows={2}
                maxLength={20000}
                value={it.note}
                onChange={(e) => api.updateItem(list.id, it.id, { note: e.target.value })}
                placeholder="Note"
                aria-label={`Note for ${it.name || it.ref}`}
              />
            </div>
          ))}
        </>
      )}
    </aside>
  )
}
