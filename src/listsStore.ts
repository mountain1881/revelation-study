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
export type List = { id: string; name: string; items: Item[] }
type State = { lists: List[]; studying: { listId: string; itemId: string } | null }

export type ListsApi = {
  lists: List[]
  studying: State['studying']
  addList: (name: string) => string
  renameList: (id: string, name: string) => void
  deleteList: (id: string) => void
  addItem: (listId: string, item: Omit<Item, 'id'>) => void
  updateItem: (listId: string, itemId: string, patch: Partial<Pick<Item, 'name' | 'note'>>) => void
  removeItem: (listId: string, itemId: string) => void
  moveItem: (listId: string, itemId: string, dir: -1 | 1) => void
  setStudying: (listId: string, itemId: string) => void
  clearStudying: () => void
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
    }),
    [state, mapList],
  )
}
