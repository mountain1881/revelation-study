import { useEffect, useState } from 'react'
import { posToHash, type Book } from './lib/bible'

type Uses = { w: string[]; u: number[] } // u: book, chapter, verse, word, book, chapter, verse, word ...
type Lang = 'H' | 'G'

const base = import.meta.env.BASE_URL
const files = new Map<Lang, Promise<Record<string, Uses>>>()
const load = (lang: Lang) => {
  if (!files.has(lang)) {
    files.set(lang, fetch(`${base}data/uses-${lang === 'G' ? 'grk' : 'heb'}.json`).then((r) => r.json()))
  }
  return files.get(lang)!
}

const SHOWN = 30
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s)

/**
 * Where else a Hebrew or Greek word is used, with the English word each verse uses for it.
 * Only the verses where the word could be matched with confidence are listed, so it can miss some.
 */
export function WhereElse({ lang, num, books, go }: { lang: Lang; num: string; books: Book[]; go: (hash: string) => void }) {
  const [open, setOpen] = useState(false)
  const [uses, setUses] = useState<Uses | null | undefined>(undefined) // undefined: not asked, null: none
  const [more, setMore] = useState(false)

  useEffect(() => { setOpen(false); setUses(undefined); setMore(false) }, [lang, num])

  const show = () => {
    setOpen(true)
    if (uses === undefined) load(lang).then((all) => setUses(all[num] ?? null)).catch(() => setUses(null))
  }

  if (!open) {
    return <button className="orig-where" onClick={show}>Where else is this word used?</button>
  }
  if (uses === undefined) return <p className="orig-def">Looking…</p>
  if (!uses) return <p className="orig-def">No verses could be matched with confidence. This word may not be tagged in the Bible text the lists come from, so this does not mean it is rare.</p>

  const rows: { book: number; ch: number; v: number; word: string }[] = []
  for (let i = 0; i < uses.u.length; i += 4) {
    rows.push({ book: uses.u[i], ch: uses.u[i + 1], v: uses.u[i + 2], word: uses.w[uses.u[i + 3]] })
  }
  // How the English has rendered it, most common first.
  const counts = new Map<string, number>()
  for (const r of rows) counts.set(r.word, (counts.get(r.word) ?? 0) + 1)
  const ways = [...counts.entries()].sort((a, b) => b[1] - a[1])
  const verses = new Set(rows.map((r) => `${r.book}.${r.ch}.${r.v}`)).size
  const list = more ? rows : rows.slice(0, SHOWN)

  return (
    <div className="orig-uses">
      <p className="orig-def"><b>{verses} verses</b> use this word. The English here renders it as:</p>
      <p className="orig-ways">
        {ways.slice(0, 12).map(([w, n]) => <span key={w}>{w} <i>{n}</i></span>)}
        {ways.length > 12 && <span>and {ways.length - 12} more</span>}
      </p>
      <ul className="orig-verses">
        {list.map((r, i) => {
          const text = books[r.book]?.chapters[r.ch - 1]?.[r.v - 1] ?? ''
          const hash = posToHash(books, { book: r.book, chapter: r.ch, verse: r.v })
          return (
            <li key={i}>
              <a href={hash} onClick={(e) => { e.preventDefault(); go(hash) }}>
                <b>{books[r.book]?.name} {r.ch}:{r.v}</b> <em>{r.word}</em>
                <span>{clip(text, 110)}</span>
              </a>
            </li>
          )
        })}
      </ul>
      {rows.length > SHOWN && !more && <button className="orig-where" onClick={() => setMore(true)}>Show all {rows.length}</button>}
    </div>
  )
}
