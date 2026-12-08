import { useCallback, useEffect, useMemo, useState } from 'react'
import { store } from './lib/store'

export type Item = {
  id: string
  key: string // posKey of the verse, so we can tell what it is
  hash: string // link to the verse
  ref: string // "Revelation 17:3"
  text: string // the verse text
  name: string // what you call it, e.g. "Scarlet beast"
  note: string
}
export type List = { id: string; name: string; note?: string; items: Item[] }
type State = { lists: List[]; studying: { listId: string; itemId: string } | null }

export type ListsApi = {
  lists: List[]
  studying: State['studying']
  addList: (name: string) => string
  renameList: (id: string, name: string) => void
  setListNote: (id: string, note: string) => void
  deleteList: (id: string) => void
  addItem: (listId: string, item: Omit<Item, 'id'>) => void
  updateItem: (listId: string, itemId: string, patch: Partial<Pick<Item, 'name' | 'note'>>) => void
  removeItem: (listId: string, itemId: string) => void
  moveItem: (listId: string, itemId: string, dir: -1 | 1) => void
  setStudying: (listId: string, itemId: string) => void
  clearStudying: () => void
  /** The lists as a file's text, to keep or move to another browser. */
  exportText: () => string
  /** Adds lists from a saved file's text. Nothing already here is changed or removed. */
  importText: (text: string) => { ok: true; lists: number; items: number } | { ok: false; error: string }
}

const FORMAT = 'revelation-study-lists'
const VERIFY_HASH = /^#[A-Za-z0-9]{1,8}\.\d{1,3}(\.\d{1,3})?$/
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

/** Reads a saved file and keeps only well-formed lists and items. */
function readFile(text: string): State | null {
  let data: unknown
  try { data = JSON.parse(text) } catch { return null }
  const d = data as { format?: unknown; lists?: unknown; studying?: unknown }
  if (!d || d.format !== FORMAT || !Array.isArray(d.lists)) return null
  const lists: List[] = []
  for (const raw of d.lists as Partial<List>[]) {
    if (!raw || typeof raw !== 'object') continue
    const items: Item[] = []
    for (const it of Array.isArray(raw.items) ? (raw.items as Partial<Item>[]) : []) {
      if (!it || typeof it.hash !== 'string' || !VERIFY_HASH.test(it.hash)) continue
      items.push({
        id: str(it.id, 40) || uid(),
        key: str(it.key, 20),
        hash: it.hash,
        ref: str(it.ref, 80),
        text: str(it.text, 2000),
        name: str(it.name, 200),
        note: str(it.note, 20000),
      })
    }
    lists.push({ id: str(raw.id, 40) || uid(), name: str(raw.name, 200) || 'Imported list', note: str(raw.note, 20000), items })
  }
  const st = d.studying as { listId?: unknown; itemId?: unknown } | null
  const studying = st && typeof st.listId === 'string' && typeof st.itemId === 'string' ? { listId: st.listId, itemId: st.itemId } : null
  return { lists, studying }
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

const load = (): State => {
  const s = store.get<State>('rs-lists', { lists: [], studying: null })
  return { lists: Array.isArray(s.lists) ? s.lists : [], studying: s.studying ?? null }
}

export function useLists(): ListsApi {
  const [state, setState] = useState<State>(load)
  useEffect(() => { store.set('rs-lists', state) }, [state])

  const mapList = useCallback(
    (id: string, fn: (l: List) => List) =>
      setState((s) => ({ ...s, lists: s.lists.map((l) => (l.id === id ? fn(l) : l)) })),
    [],
  )

  return useMemo<ListsApi>(
    () => ({
      lists: state.lists,
      studying: state.studying,
      addList(name) {
        const id = uid()
        setState((s) => ({ ...s, lists: [...s.lists, { id, name, items: [] }] }))
        return id
      },
      renameList: (id, name) => mapList(id, (l) => ({ ...l, name })),
      setListNote: (id, note) => mapList(id, (l) => ({ ...l, note })),
      deleteList: (id) =>
        setState((s) => ({
          lists: s.lists.filter((l) => l.id !== id),
          studying: s.studying?.listId === id ? null : s.studying,
        })),
      addItem: (listId, item) => mapList(listId, (l) => ({ ...l, items: [...l.items, { ...item, id: uid() }] })),
      updateItem: (listId, itemId, patch) =>
        mapList(listId, (l) => ({ ...l, items: l.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) })),
      removeItem: (listId, itemId) => {
        mapList(listId, (l) => ({ ...l, items: l.items.filter((i) => i.id !== itemId) }))
        setState((s) => (s.studying?.itemId === itemId ? { ...s, studying: null } : s))
      },
      moveItem: (listId, itemId, dir) =>
        mapList(listId, (l) => {
          const i = l.items.findIndex((x) => x.id === itemId)
          const j = i + dir
          if (i < 0 || j < 0 || j >= l.items.length) return l
          const items = [...l.items]
          ;[items[i], items[j]] = [items[j], items[i]]
          return { ...l, items }
        }),
      setStudying: (listId, itemId) => setState((s) => ({ ...s, studying: { listId, itemId } })),
      clearStudying: () => setState((s) => ({ ...s, studying: null })),
      exportText: () =>
        JSON.stringify({ format: FORMAT, version: 1, exported: new Date().toISOString(), lists: state.lists, studying: state.studying }, null, 2),
      importText(text) {
        const file = readFile(text)
        if (!file) return { ok: false, error: 'That file is not a Revelation Study lists file.' }
        // Merge by id, so loading the same file twice adds nothing the second time.
        let addedLists = 0
        let addedItems = 0
        const merged = state.lists.map((l) => ({ ...l, items: [...l.items] }))
        for (const incoming of file.lists) {
          const mine = merged.find((l) => l.id === incoming.id)
          if (!mine) {
            merged.push(incoming)
            addedLists++
            addedItems += incoming.items.length
          } else {
            if (!mine.note && incoming.note) mine.note = incoming.note
            for (const it of incoming.items) {
              if (!mine.items.some((x) => x.id === it.id)) {
                mine.items.push(it)
                addedItems++
              }
            }
          }
        }
        setState((s) => ({ lists: merged, studying: s.studying ?? file.studying }))
        return { ok: true, lists: addedLists, items: addedItems }
      },
    }),
    [state, mapList],
  )
}
