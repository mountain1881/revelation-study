import { store } from './store'
import { PLACES } from './places'

// Places named in the Bible, from the OpenBible.info Bible Geocoding data (CC BY 4.0, https://www.openbible.info/geo/).
// Each has one or more proposed modern sites, with a score out of 1000 for how sure scholars are.

/** [latitude, longitude, score, the modern place] */
export type Cand = [number, number, number, string]
export type GPlace = {
  i: string
  n: string
  t: string
  k: Cand[]
  u?: string[]
  r: string
}
export type Gaz = { list: GPlace[]; byId: Map<string, GPlace>; byVerse: Map<string, GPlace[]> }

let loading: Promise<Gaz> | null = null

export function loadGaz(): Promise<Gaz> {
  if (!loading) {
    loading = fetch(`${import.meta.env.BASE_URL}data/places.json`)
      .then((r) => r.json() as Promise<{ p: GPlace[] }>)
      .then(({ p }) => {
        const byId = new Map<string, GPlace>()
        const byVerse = new Map<string, GPlace[]>()
        for (const g of p) {
          byId.set(g.i, g)
          for (const o of g.r.split(' ')) {
            const l = byVerse.get(o)
            if (l) l.push(g)
            else byVerse.set(o, [g])
          }
        }
        return { list: p, byId, byVerse }
      })
    loading.catch(() => { loading = null })
  }
  return loading
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const cache = new WeakMap<GPlace, RegExp>()
const regexOf = (g: GPlace) => {
  let re = cache.get(g)
  if (!re) {
    re = new RegExp('\\b(' + [g.n, ...(g.u ?? [])].sort((a, b) => b.length - a.length).map(esc).join('|') + ')\\b', 'g')
    cache.set(g, re)
  }
  return re
}

export type Hit = { start: number; end: number; place: GPlace }

/** The places this verse names, found in the verse text. Where two overlap, the longer name wins. */
export function placeHits(text: string, verseKey: string, gaz: Gaz): Hit[] {
  const here = gaz.byVerse.get(verseKey)
  if (!here) return []
  const found: Hit[] = []
  for (const place of here) {
    const re = regexOf(place)
    re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = re.exec(text))) found.push({ start: m.index, end: m.index + m[0].length, place })
  }
  found.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start))
  const out: Hit[] = []
  for (const h of found) if (!out.length || h.start >= out[out.length - 1].end) out.push(h)
  return out
}

/** How sure scholars are of the best site. */
export function sureness(g: GPlace): string {
  const s = g.k[0]?.[2] ?? 0
  const many = g.k.length > 1
  if (s >= 800) return 'Well established.'
  if (s >= 500) return many ? 'Likely, though other sites are proposed.' : 'Likely.'
  if (s >= 250) return 'Uncertain. Other sites are proposed.'
  return 'Very uncertain. Scholars have proposed several sites.'
}

/** The edges of the map in latitude and longitude. */
export const onMap = (lat: number, lon: number) => lon >= -10 && lon <= 58 && lat >= 12 && lat <= 56

const km = (a: [number, number], b: [number, number]) => {
  const dLat = ((b[0] - a[0]) * Math.PI) / 180
  const dLon = ((b[1] - a[1]) * Math.PI) / 180
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(x))
}

/** A place already drawn on the map by hand that is this one (same name, nearby) or sits right beside it. */
export function curatedFor(g: GPlace): { id: string; name: string; same: boolean } | null {
  const best = g.k[0]
  if (!best) return null
  let near: { id: string; name: string; same: boolean } | null = null
  for (const p of PLACES) {
    const d = km([p.lat, p.lon], [best[0], best[1]])
    if (d < 300 && p.aliases.some((a) => a === g.n || (g.u ?? []).includes(a))) return { id: p.id, name: p.name, same: true }
    if (d < 12 && !near) near = { id: p.id, name: p.name, same: false }
  }
  return near
}

// ---- Places you pin to your own map. They stay on your device. ----
export const readPins = (): string[] => store.get<string[]>('rs-map-pins', [])
export const writePins = (ids: string[]) => store.set('rs-map-pins', ids)

const BOOK_NAMES: Record<string, string> = {
  Gen: 'Genesis', Exod: 'Exodus', Lev: 'Leviticus', Num: 'Numbers', Deut: 'Deuteronomy', Josh: 'Joshua', Judg: 'Judges', Ruth: 'Ruth',
  '1Sam': '1 Samuel', '2Sam': '2 Samuel', '1Kgs': '1 Kings', '2Kgs': '2 Kings', '1Chr': '1 Chronicles', '2Chr': '2 Chronicles',
  Ezra: 'Ezra', Neh: 'Nehemiah', Esth: 'Esther', Job: 'Job', Ps: 'Psalm', Prov: 'Proverbs', Eccl: 'Ecclesiastes', Song: 'Song of Songs',
  Isa: 'Isaiah', Jer: 'Jeremiah', Lam: 'Lamentations', Ezek: 'Ezekiel', Dan: 'Daniel', Hos: 'Hosea', Joel: 'Joel', Amos: 'Amos',
  Obad: 'Obadiah', Jonah: 'Jonah', Mic: 'Micah', Nah: 'Nahum', Hab: 'Habakkuk', Zeph: 'Zephaniah', Hag: 'Haggai', Zech: 'Zechariah',
  Mal: 'Malachi', Matt: 'Matthew', Mark: 'Mark', Luke: 'Luke', John: 'John', Acts: 'Acts', Rom: 'Romans', '1Cor': '1 Corinthians',
  '2Cor': '2 Corinthians', Gal: 'Galatians', Eph: 'Ephesians', Phil: 'Philippians', Col: 'Colossians', '1Thess': '1 Thessalonians',
  '2Thess': '2 Thessalonians', '1Tim': '1 Timothy', '2Tim': '2 Timothy', Titus: 'Titus', Phlm: 'Philemon', Heb: 'Hebrews', Jas: 'James',
  '1Pet': '1 Peter', '2Pet': '2 Peter', '1John': '1 John', '2John': '2 John', '3John': '3 John', Jude: 'Jude', Rev: 'Revelation',
}
/** "Gen.2.11" as "Genesis 2:11". */
export function verseLabel(osis: string): string {
  const [b, c, v] = osis.split('.')
  return `${BOOK_NAMES[b] ?? b} ${c}:${v}`
}
