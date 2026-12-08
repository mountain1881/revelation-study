import { useRef, useState } from 'react'
import { store } from './lib/store'
import type { Item, List, ListsApi } from './listsStore'

function copyText(text: string) {
  const fallback = () => {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    try { document.execCommand('copy') } catch { window.prompt('Copy this text:', text) }
    document.body.removeChild(ta)
  }
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).catch(fallback)
  else fallback()
}

const listAsText = (l: List) =>
  [l.name, ...(l.note ? [l.note] : []), ...l.items.map((i, n) => `${n + 1}. ${i.name || i.ref} (${i.ref})${i.note ? ` - ${i.note}` : ''}`)].join('\n')

export function ListsPanel({
  api,
  go,
  onClose,
}: {
  api: ListsApi
  go: (h: string) => void
  onClose: () => void
}) {
  const [newName, setNewName] = useState('')
  const [message, setMessage] = useState('')
  const picker = useRef<HTMLInputElement>(null)

  const saveFile = () => {
    const blob = new Blob([api.exportText()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `revelation-study-lists-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('Saved. Look in your Downloads folder.')
  }
  const loadFile = async (file: File | undefined) => {
    if (!file) return
    const result = api.importText(await file.text())
    setMessage(
      !result.ok
        ? result.error
        : result.items === 0
          ? 'Nothing new in that file. You already have all of it.'
          : `Added ${result.items} verse${result.items === 1 ? '' : 's'}${result.lists ? ` and ${result.lists} list${result.lists === 1 ? '' : 's'}` : ''}.`,
    )
    if (picker.current) picker.current.value = ''
  }
  const create = () => {
    const n = newName.trim()
    if (!n) return
    api.addList(n)
    setNewName('')
  }

  return (
    <div className="lists-pop" role="region" aria-label="My lists">
      <div className="lists-head">
        <strong>My lists</strong>
        <button className="search-close" onClick={onClose} aria-label="Close lists">✕</button>
      </div>

      <form className="lists-new" onSubmit={(e) => { e.preventDefault(); create() }}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New list, e.g. Beasts in Revelation"
          aria-label="New list name"
        />
        <button type="submit" className="more">+ New list</button>
      </form>

      <div className="lists-file">
        <button type="button" onClick={saveFile} disabled={api.lists.length === 0} title="Download all your lists as one file">
          Save to file
        </button>
        <button type="button" onClick={() => picker.current?.click()} title="Add the lists from a file you saved before">
          Load from file
        </button>
        <input ref={picker} type="file" accept=".json,application/json" hidden onChange={(e) => loadFile(e.target.files?.[0])} />
        {message && <span className="lists-msg" role="status">{message}</span>}
      </div>

      {api.lists.length === 0 && (
        <p className="empty">
          No lists yet. Open a verse and press "+ Add to list" to start one. Lists are kept in this browser.
        </p>
      )}

      {api.lists.map((l) => (
        <ListView key={l.id} list={l} api={api} go={(h) => { go(h); onClose() }} />
      ))}
    </div>
  )
}

function ListView({ list, api, go }: { list: List; api: ListsApi; go: (h: string) => void }) {
  const [open, setOpen] = useState(true)
  const [copied, setCopied] = useState(false)
  const [editingNote, setEditingNote] = useState(false)

  const rename = () => {
    const n = window.prompt('Rename list', list.name)?.trim()
    if (n) api.renameList(list.id, n)
  }
  const remove = () => {
    if (window.confirm(`Delete the list "${list.name}" and its ${list.items.length} entries?`)) api.deleteList(list.id)
  }

  return (
    <section className="list">
      <div className="list-head">
        <button className="list-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? '▾' : '▸'} {list.name} <span className="count">{list.items.length}</span>
        </button>
        <span className="list-tools">
          <button onClick={() => { copyText(listAsText(list)); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>
            {copied ? 'Copied ✓' : 'Copy as text'}
          </button>
          <button onClick={() => setEditingNote(!editingNote)}>{list.note ? 'Notes' : 'Add notes'}</button>
          <button onClick={rename}>Rename</button>
          <button onClick={remove}>Delete</button>
        </span>
      </div>
      {open && editingNote && (
        <div className="list-note-edit">
          <textarea
            className="note-box"
            rows={6}
            maxLength={20000}
            autoFocus
            value={list.note ?? ''}
            onChange={(e) => api.setListNote(list.id, e.target.value)}
            placeholder="Notes for this whole list. You can paste as much as you like."
            aria-label={`Notes for ${list.name}`}
          />
          <button onClick={() => setEditingNote(false)}>Done</button>
        </div>
      )}
      {open && !editingNote && list.note && <div className="item-note-full list-note">{list.note}</div>}
      {open && (
        <ol className="items">
          {list.items.length === 0 && <li className="empty">Empty. Add verses with "+ Add to list".</li>}
          {list.items.map((it, n) => (
            <ItemRow key={it.id} item={it} first={n === 0} last={n === list.items.length - 1} list={list} api={api} go={go} />
          ))}
        </ol>
      )}
    </section>
  )
}

function ItemRow({
  item,
  list,
  api,
  go,
  first,
  last,
}: {
  item: Item
  list: List
  api: ListsApi
  go: (h: string) => void
  first: boolean
  last: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(item.name)
  const [note, setNote] = useState(item.note)
  const isStudying = api.studying?.itemId === item.id

  if (editing) {
    return (
      <li className="item editing">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Name" />
        <textarea
          className="note-box"
          rows={8}
          maxLength={20000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note. You can paste as much as you like."
          aria-label="Note"
        />
        <div className="item-tools">
          <button onClick={() => { api.updateItem(list.id, item.id, { name: name.trim(), note: note.trim() }); setEditing(false) }}>Save</button>
          <button onClick={() => { setName(item.name); setNote(item.note); setEditing(false) }}>Cancel</button>
        </div>
      </li>
    )
  }

  return (
    <li className={`item${isStudying ? ' studying-now' : ''}`}>
      <a href={item.hash} onClick={(e) => { e.preventDefault(); go(item.hash) }}>
        <b>{item.name || item.ref}</b>
        {item.name && <span className="item-ref"> {item.ref}</span>}
      </a>
      {item.note && <div className="item-note-full">{item.note}</div>}
      {isStudying && <span className="now-tag">studying now</span>}
      <div className="item-tools">
        <button
          onClick={() => {
            if (isStudying) return api.clearStudying()
            api.setStudying(list.id, item.id)
            store.set("rs-wc-list", list.id) // the full-page chart opens on this list
            go(item.hash) // marking it also takes you there
          }}
          title={isStudying ? 'Stop marking this as the one you are studying' : 'Mark as the one you are studying now'}
        >
          {isStudying ? '★ Done' : '☆ Studying'}
        </button>
        <button onClick={() => setEditing(true)}>Edit</button>
        <button disabled={first} onClick={() => api.moveItem(list.id, item.id, -1)} aria-label="Move up">▲</button>
        <button disabled={last} onClick={() => api.moveItem(list.id, item.id, 1)} aria-label="Move down">▼</button>
        <button onClick={() => api.removeItem(list.id, item.id)} aria-label="Remove">✕</button>
      </div>
    </li>
  )
}

export function AddToList({
  api,
  verse,
}: {
  api: ListsApi
  verse: { key: string; hash: string; ref: string; text: string }
}) {
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState('') // '' = first list, or 'new'
  const [listName, setListName] = useState('')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [added, setAdded] = useState<string | null>(null)

  const choice = target || (api.lists[0]?.id ?? 'new')

  const add = () => {
    let id = choice
    let listLabel: string
    if (choice === 'new') {
      listLabel = listName.trim() || 'My list'
      id = api.addList(listLabel)
    } else {
      listLabel = api.lists.find((l) => l.id === choice)?.name ?? 'list'
    }
    api.addItem(id, { ...verse, name: name.trim(), note: note.trim() })
    store.set('rs-wc-list', id) // the full-page chart follows the list you are adding to
    setAdded(listLabel)
    setOpen(false)
    setName('')
    setNote('')
    setListName('')
    setTarget('')
  }

  if (!open) {
    return (
      <div className="addlist">
        <button className="more" onClick={() => { setOpen(true); setAdded(null) }}>+ Add to list</button>
        {added && <span className="added">Added to "{added}" ✓</span>}
      </div>
    )
  }

  return (
    <form className="addlist-form" onSubmit={(e) => { e.preventDefault(); add() }}>
      <label>
        List
        <select value={choice} onChange={(e) => setTarget(e.target.value)}>
          {api.lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          <option value="new">New list…</option>
        </select>
      </label>
      {choice === 'new' && (
        <input value={listName} onChange={(e) => setListName(e.target.value)} placeholder="List name, e.g. Beasts" autoFocus />
      )}
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (optional), e.g. Scarlet beast" />
      <textarea
        className="note-box"
        rows={4}
        maxLength={20000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Note (optional). You can paste as much as you like."
      />
      <div className="item-tools">
        <button type="submit">Add</button>
        <button type="button" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  )
}
