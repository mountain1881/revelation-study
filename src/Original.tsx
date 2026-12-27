import { useEffect, useState, type ReactNode } from 'react'
import type { Book } from './lib/bible'
import { WhereElse } from './Uses'
import { WORD_NOTES } from './Strongs'

/** The Hebrew or Greek behind an English word: [the word, how it is said, Strong's definition, KJV renderings]. */
type Entry = [string, string, string, string]

const base = import.meta.env.BASE_URL
const books = new Map<string, Promise<Record<string, string[]>>>()
const dictionaries = new Map<string, Promise<Record<string, Entry>>>()

function loadBook(abbr: string, greek: boolean) {
  const key = (greek ? 'nt/' : 'ot/') + abbr
  if (!books.has(key)) {
    books.set(key, fetch(`${base}data/${key}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})))
  }
  return books.get(key)!
}
function loadDictionary(greek: boolean) {
  const file = greek ? 'strongs-grk.json' : 'strongs-heb.json'
  if (!dictionaries.has(file)) dictionaries.set(file, fetch(`${base}data/${file}`).then((r) => r.json()))
  return dictionaries.get(file)!
}

/**
 * A verse with its Hebrew (Old Testament) or Greek (New Testament) words behind it. Tap an underlined word
 * to see the original word, what it means in Strong's dictionary, and how the King James Bible renders it.
 * The tags come from the World English Bible's own file. Only the ones that match the dictionary are
 * kept, so a word with no underline has no reliable original word matched to it.
 */
export function OriginalVerse({
  abbr,
  chapter,
  verse,
  text,
  greek,
  books,
  go,
  onLookup,
  placeFor,
}: {
  abbr: string
  chapter: number
  verse: number
  text: string
  /** The New Testament has Greek behind it, the Old Testament Hebrew. */
  greek: boolean
  books: Book[]
  go: (hash: string) => void
  onLookup?: (code: string) => void
  /** If the tapped English word is a place name, gives what opens its place card. */
  placeFor?: (word: string, key: string) => (() => void) | null
}) {
  const language = greek ? 'Greek' : 'Hebrew'
  const [tags, setTags] = useState<string[] | null>(null)
  const [dict, setDict] = useState<Record<string, Entry> | null>(null)
  const [pick, setPick] = useState<number | null>(null) // which tagged word, by position in the verse

  useEffect(() => {
    let live = true
    setTags(null)
    setPick(null)
    loadBook(abbr, greek).then((b) => live && setTags(b[`${chapter}.${verse}`] ?? []))
    return () => { live = false }
  }, [abbr, chapter, verse, greek])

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
            if (!dict) loadDictionary(greek).then(setDict).catch(() => undefined)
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
  const openPlace = chosen && placeFor ? placeFor(chosen.word, `${abbr}.${chapter}.${verse}`) : null

  return (
    <>
      <blockquote className="focus">{found.length > 0 ? parts : text}</blockquote>
      {found.length > 0 && pick === null && (
        <p className="orig-hint">Tap an underlined word to see the {language} behind it.</p>
      )}
      {chosen && (
        <aside className="orig-card" aria-label={`${language} word behind ${chosen.word}`}>
          <button className="orig-x" aria-label="Close" onClick={() => setPick(null)}>✕</button>
          {entry ? (
            <>
              <p className="orig-top">
                <span className="orig-heb" lang={greek ? 'el' : 'he'} dir={greek ? 'ltr' : 'rtl'}>{entry[0]}</span>
                <span className="orig-say">{entry[1]}</span>
                <button
                  className="orig-num orig-numlink"
                  title="Open in Strong's dictionary"
                  onClick={() => onLookup?.((greek ? 'G' : 'H') + chosen.num)}
                >{greek ? 'G' : 'H'}{chosen.num}</button>
              </p>
              <p className="orig-eng">English here: <b>{chosen.word}</b></p>
              {openPlace && <p className="orig-eng"><button className="orig-num orig-numlink" onClick={openPlace}>Where was {chosen.word}? Show the place and map</button></p>}
              <p className="orig-def">{entry[2]}</p>
              {entry[3] && <p className="orig-kjv">King James renderings: {entry[3].replace(/\.$/, '')}</p>}
              {WORD_NOTES[(greek ? 'G' : 'H') + chosen.num] && <p className="orig-note"><b>Note:</b> {WORD_NOTES[(greek ? 'G' : 'H') + chosen.num]}</p>}
              <p className="orig-note">
                From Strong's dictionary, a starting point. A {language} word is often translated several ways, so the English here is one choice among them.
              </p>
              <WhereElse lang={greek ? 'G' : 'H'} num={chosen.num} books={books} go={go} />
            </>
          ) : (
            <p className="orig-def">Looking up the {language}…</p>
          )}
        </aside>
      )}
    </>
  )
}
