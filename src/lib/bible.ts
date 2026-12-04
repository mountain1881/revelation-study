export type Book = { abbr: string; name: string; chapters: string[][] };

// A reference is "bookIdx.chapter.verse", or a range "bookIdx.c.v-bookIdx.c.v".
export type XrefMap = Record<string, [string, number][]>;

export type BibleData = { books: Book[]; xrefs: XrefMap };

export type Pos = { book: number; chapter: number; verse: number };

export const REVELATION = 65;
export const OT_BOOKS = 39;

export async function loadData(): Promise<BibleData> {
  const base = import.meta.env.BASE_URL;
  const [bible, xr] = await Promise.all([
    fetch(`${base}data/bible.json`).then((r) => r.json()),
    fetch(`${base}data/xrefs.json`).then((r) => r.json()),
  ]);
  return { books: bible.books, xrefs: xr.xrefs };
}

export function parsePos(key: string): Pos {
  const [book, chapter, verse] = key.split('.').map(Number);
  return { book, chapter, verse };
}

export function posKey(p: Pos): string {
  return `${p.book}.${p.chapter}.${p.verse}`;
}

export function verseText(books: Book[], p: Pos): string {
  return books[p.book]?.chapters[p.chapter - 1]?.[p.verse - 1] ?? '';
}

/** Every verse in a single reference or range, in order (chapter boundaries respected). */
export function versesInRef(books: Book[], ref: string): { pos: Pos; text: string }[] {
  const [a, b] = ref.split('-');
  const start = parsePos(a);
  const end = b ? parsePos(b) : start;
  const out: { pos: Pos; text: string }[] = [];
  if (start.book !== end.book) return out; // not expected; ranges stay within a book
  const chapters = books[start.book].chapters;
  for (let c = start.chapter; c <= end.chapter; c++) {
    const verses = chapters[c - 1] ?? [];
    const from = c === start.chapter ? start.verse : 1;
    const to = c === end.chapter ? end.verse : verses.length;
    for (let v = from; v <= to; v++) {
      const text = verses[v - 1];
      if (text) out.push({ pos: { book: start.book, chapter: c, verse: v }, text });
    }
  }
  return out;
}

/** "Daniel 7:13" or "Daniel 7:23–25" or "Isaiah 52:13–53:1". */
export function refLabel(books: Book[], ref: string): string {
  const [a, b] = ref.split('-');
  const s = parsePos(a);
  const name = books[s.book].name;
  if (!b) return `${name} ${s.chapter}:${s.verse}`;
  const e = parsePos(b);
  if (s.chapter === e.chapter) {
    return s.verse === e.verse
      ? `${name} ${s.chapter}:${s.verse}`
      : `${name} ${s.chapter}:${s.verse}–${e.verse}`;
  }
  return `${name} ${s.chapter}:${s.verse}–${e.chapter}:${e.verse}`;
}

// ---- URL hash: "#Rev.13.1" (verse) or "#Rev.13" (chapter) ----

export function posToHash(books: Book[], p: { book: number; chapter: number; verse?: number | null }): string {
  const base = `${books[p.book].abbr}.${p.chapter}`;
  return p.verse ? `#${base}.${p.verse}` : `#${base}`;
}

export function hashToPos(
  books: Book[],
  hash: string,
): { book: number; chapter: number; verse: number | null } {
  const fallback = { book: REVELATION, chapter: 1, verse: null };
  const [abbr, ch, vs] = hash.replace(/^#/, '').split('.');
  const book = books.findIndex((b) => b.abbr === abbr);
  if (book < 0) return fallback;
  const chapter = Number(ch);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > books[book].chapters.length) {
    return { book, chapter: 1, verse: null };
  }
  const verse = vs ? Number(vs) : null;
  const count = books[book].chapters[chapter - 1].length;
  return { book, chapter, verse: verse && verse >= 1 && verse <= count ? verse : null };
}
