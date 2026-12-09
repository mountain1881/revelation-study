import { useEffect, useState, type ReactNode } from 'react'

/** The Hebrew behind an English word: [Hebrew, how it is said, Strong's definition, KJV renderings]. */
type Entry = [string, string, string, string]

const base = import.meta.env.BASE_URL
const books = new Map<string, Promise<Record<string, string[]>>>()
let dictionary: Promise<Record<string, Entry>> | null = null

function loadBook(abbr: string) {
  if (!books.has(abbr)) {
    books.set(abbr, fetch(`${base}data/ot/${abbr}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})))
  }
  return books.get(abbr)!
}
function loadDictionary() {
  dictionary ??= fetch(`${base}data/strongs-heb.json`).then((r) => r.json())
  return dictionary
}

/**
 * A verse from the Old Testament with its Hebrew words behind them. Tap an underlined word to see the
 * Hebrew word, what it means in Strong's dictionary, and how the King James Bible renders it.
 * The tags come from the World English Bible's own file. Only the ones that match the dictionary are
 * kept, so a word with no underline has no reliable Hebrew word matched to it.
 */
export function OriginalVerse({
  abbr,
  chapter,
  verse,
  text,
}: {
  abbr: string
  chapter: number
  verse: number
  text: string
}) {
  const [tags, setTags] = useState<string[] | null>(null)
  const [dict, setDict] = useState<Record<string, Entry> | null>(null)
  const [pick, setPick] = useState<number | null>(null) // which tagged word, by position in the verse

  useEffect(() => {
    let live = true
    setTags(null)
    setPick(null)
    loadBook(abbr).then((b) => live && setTags(b[`${chapter}.${verse}`] ?? []))
    return () => { live = false }
  }, [abbr, chapter, verse])

  // Walk the verse and the tagged words together, so each tagged word is found where it is spoken.
  const parts: ReactNode[] = []
  const found: { word: string; num: string }[] = []
  if (tags && tags.length > 0) {
    let cursor = 0
    for (let i = 0; i < tags.length; i += 2) {
      const word = tags[i]
      const at = text.indexOf(word, cursor)
      if (at < 0) continue
      if (at > cursor) parts.push(text.slice(cursor, at))
      const index = found.length
      found.push({ word, num: tags[i + 1] })
      parts.push(
        <button
          key={at}
          type="button"
          className={`orig-word${pick === index ? ' on' : ''}`}
          onClick={(e) => {
            e.stopPropagation()
            setPick(pick === index ? null : index)
            if (!dict) loadDictionary().then(setDict).catch(() => undefined)
          }}
        >
          {text.slice(at, at + word.length)}
        </button>,
      )
      cursor = at + word.length
    }
    parts.push(text.slice(cursor))
  }

  const chosen = pick !== null ? found[pick] : null
  const entry = chosen && dict ? dict[chosen.num] : null

  return (
    <>
      <blockquote className="focus">{found.length > 0 ? parts : text}</blockquote>
      {found.length > 0 && pick === null && (
        <p className="orig-hint">Tap an underlined word to see the Hebrew behind it.</p>
      )}
      {chosen && (
        <aside className="orig-card" aria-label={`Hebrew word behind ${chosen.word}`}>
          <button className="orig-x" aria-label="Close" onClick={() => setPick(null)}>✕</button>
          {entry ? (
            <>
              <p className="orig-top">
                <span className="orig-heb" lang="he" dir="rtl">{entry[0]}</span>
                <span className="orig-say">{entry[1]}</span>
                <span className="orig-num">H{chosen.num}</span>
              </p>
              <p className="orig-eng">English here: <b>{chosen.word}</b></p>
              <p className="orig-def">{entry[2]}</p>
              {entry[3] && <p className="orig-kjv">King James renderings: {entry[3].replace(/\.$/, '')}</p>}
              <p className="orig-note">
                From Strong's dictionary, a starting point. A Hebrew word is often translated several ways, so the English here is one choice among them.
              </p>
            </>
          ) : (
            <p className="orig-def">Looking up the Hebrew…</p>
          )}
        </aside>
      )}
    </>
  )
}
