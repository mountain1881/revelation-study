// Builds the app's data files from the raw downloads in data/raw:
//   - World English Bible (public domain), eBible.org USFX XML
//   - OpenBible.info cross-references (CC-BY)
// Output: public/data/bible.json and public/data/xrefs.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rawDir = join(root, 'data', 'raw');
const outDir = join(root, 'public', 'data');
mkdirSync(outDir, { recursive: true });

// [USFX id, OpenBible abbreviation, display name], in canonical order.
const BOOKS = [
  ['GEN', 'Gen', 'Genesis'], ['EXO', 'Exod', 'Exodus'], ['LEV', 'Lev', 'Leviticus'],
  ['NUM', 'Num', 'Numbers'], ['DEU', 'Deut', 'Deuteronomy'], ['JOS', 'Josh', 'Joshua'],
  ['JDG', 'Judg', 'Judges'], ['RUT', 'Ruth', 'Ruth'], ['1SA', '1Sam', '1 Samuel'],
  ['2SA', '2Sam', '2 Samuel'], ['1KI', '1Kgs', '1 Kings'], ['2KI', '2Kgs', '2 Kings'],
  ['1CH', '1Chr', '1 Chronicles'], ['2CH', '2Chr', '2 Chronicles'], ['EZR', 'Ezra', 'Ezra'],
  ['NEH', 'Neh', 'Nehemiah'], ['EST', 'Esth', 'Esther'], ['JOB', 'Job', 'Job'],
  ['PSA', 'Ps', 'Psalms'], ['PRO', 'Prov', 'Proverbs'], ['ECC', 'Eccl', 'Ecclesiastes'],
  ['SNG', 'Song', 'Song of Solomon'], ['ISA', 'Isa', 'Isaiah'], ['JER', 'Jer', 'Jeremiah'],
  ['LAM', 'Lam', 'Lamentations'], ['EZK', 'Ezek', 'Ezekiel'], ['DAN', 'Dan', 'Daniel'],
  ['HOS', 'Hos', 'Hosea'], ['JOL', 'Joel', 'Joel'], ['AMO', 'Amos', 'Amos'],
  ['OBA', 'Obad', 'Obadiah'], ['JON', 'Jonah', 'Jonah'], ['MIC', 'Mic', 'Micah'],
  ['NAM', 'Nah', 'Nahum'], ['HAB', 'Hab', 'Habakkuk'], ['ZEP', 'Zeph', 'Zephaniah'],
  ['HAG', 'Hag', 'Haggai'], ['ZEC', 'Zech', 'Zechariah'], ['MAL', 'Mal', 'Malachi'],
  ['MAT', 'Matt', 'Matthew'], ['MRK', 'Mark', 'Mark'], ['LUK', 'Luke', 'Luke'],
  ['JHN', 'John', 'John'], ['ACT', 'Acts', 'Acts'], ['ROM', 'Rom', 'Romans'],
  ['1CO', '1Cor', '1 Corinthians'], ['2CO', '2Cor', '2 Corinthians'], ['GAL', 'Gal', 'Galatians'],
  ['EPH', 'Eph', 'Ephesians'], ['PHP', 'Phil', 'Philippians'], ['COL', 'Col', 'Colossians'],
  ['1TH', '1Thess', '1 Thessalonians'], ['2TH', '2Thess', '2 Thessalonians'],
  ['1TI', '1Tim', '1 Timothy'], ['2TI', '2Tim', '2 Timothy'], ['TIT', 'Titus', 'Titus'],
  ['PHM', 'Phlm', 'Philemon'], ['HEB', 'Heb', 'Hebrews'], ['JAS', 'Jas', 'James'],
  ['1PE', '1Pet', '1 Peter'], ['2PE', '2Pet', '2 Peter'], ['1JN', '1John', '1 John'],
  ['2JN', '2John', '2 John'], ['3JN', '3John', '3 John'], ['JUD', 'Jude', 'Jude'],
  ['REV', 'Rev', 'Revelation'],
];
const byUsfx = new Map(BOOKS.map((b, i) => [b[0], { idx: i, abbr: b[1] }]));
const byAbbr = new Map(BOOKS.map((b, i) => [b[1], i]));

// ---------- Bible text ----------
const xml = readFileSync(join(rawDir, 'web', 'eng-web_usfx.xml'), 'utf8');
const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };

function cleanVerse(raw) {
  return raw
    .replace(/<f\b[\s\S]*?<\/f>/g, '') // footnotes
    .replace(/<x\b[\s\S]*?<\/x>/g, '') // cross-ref notes embedded in the text
    .replace(/<[^>]+>/g, '') // all remaining tags (word tags, poetry, etc.)
    .replace(/&(amp|lt|gt|quot|apos);/g, (m) => ENT[m])
    .replace(/\s+/g, ' ')
    .trim();
}

// bible[bookIdx][chapter-1][verse-1] = text   (verse arrays may have gaps -> '')
const bible = BOOKS.map(() => []);
let verseCount = 0;

const bookRe = /<book id="([A-Z0-9]+)">([\s\S]*?)<\/book>/g;
for (let m; (m = bookRe.exec(xml)); ) {
  const info = byUsfx.get(m[1]);
  if (!info) continue; // front matter, deuterocanon, glossary
  const body = m[2];
  const verseRe = /<v id="([^"]+)" bcv="[A-Z0-9]+\.(\d+)\.(\d+)"\s*\/>([\s\S]*?)(?=<ve\s*\/>|<v id=)/g;
  for (let v; (v = verseRe.exec(body)); ) {
    const ch = Number(v[2]);
    const vs = Number(v[3]);
    const text = cleanVerse(v[4]);
    if (!text) continue;
    const chapters = bible[info.idx];
    while (chapters.length < ch) chapters.push([]);
    const verses = chapters[ch - 1];
    while (verses.length < vs) verses.push('');
    // A verse can span paragraph breaks; join if we see the same number twice.
    verses[vs - 1] = verses[vs - 1] ? `${verses[vs - 1]} ${text}` : text;
    verseCount++;
  }
}

writeFileSync(
  join(outDir, 'bible.json'),
  JSON.stringify({
    translation: 'World English Bible (public domain)',
    books: BOOKS.map((b, i) => ({ abbr: b[1], name: b[2], chapters: bible[i] })),
  }),
);

// ---------- Cross-references ----------
// Reference format: "Gen.1.1" or a range "Ps.148.4-Ps.148.5".
// Compact output: xrefs[fromKey] = [[toKey, votes], ...] sorted by votes desc,
// where a key is "bookIdx.chapter.verse" and a range is "bookIdx.c.v-bookIdx.c.v".
function parseRef(s) {
  const one = (p) => {
    const [b, c, v] = p.split('.');
    const idx = byAbbr.get(b);
    if (idx === undefined) throw new Error(`Unknown book in "${s}"`);
    return `${idx}.${Number(c)}.${Number(v)}`;
  };
  return s.split('-').map(one).join('-');
}

const lines = readFileSync(join(rawDir, 'cross_references.txt'), 'utf8').split(/\r?\n/);
const xrefs = {};
let linkCount = 0;
let skippedNegative = 0;
for (const line of lines.slice(1)) {
  if (!line.trim()) continue;
  const [from, to, votes] = line.split('\t');
  const n = Number(votes);
  if (n < 0) { skippedNegative++; continue; } // people voted these as poor matches
  // "from" is always a single verse; "to" may be a range.
  const fromKey = parseRef(from);
  (xrefs[fromKey] ??= []).push([parseRef(to), n]);
  linkCount++;
}
for (const k of Object.keys(xrefs)) xrefs[k].sort((a, b) => b[1] - a[1]);

writeFileSync(
  join(outDir, 'xrefs.json'),
  JSON.stringify({ source: 'OpenBible.info cross-references (CC-BY)', xrefs }),
);

console.log(`Bible: ${verseCount} verses`);
console.log(`Cross-references: ${linkCount} links from ${Object.keys(xrefs).length} verses (${skippedNegative} negative-vote links skipped)`);
