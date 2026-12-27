// Builds the Hebrew and Greek word data, from raw files in data/raw:
//   - the WEB text with Strong's tags (eBible.org USFX XML, already used by build-data.mjs)
//   - Strong's dictionaries (Open Scriptures JSON, CC-BY-SA), from https://github.com/openscriptures/strongs
//       hebrew/strongs-hebrew-dictionary.js  ->  data/raw/strongs-hebrew-dictionary.js
//       greek/strongs-greek-dictionary.js    ->  data/raw/strongs-greek-dictionary.js
// Output:
//   public/data/ot/<Abbr>.json and public/data/nt/<Abbr>.json   { "45.7": ["form","3335", ...] }, one file per book
//   public/data/strongs-heb.json and strongs-grk.json            { "3335": [word, how it is said, definition, KJV renderings] }
//   public/data/uses-heb.json and uses-grk.json                  where each word is used, for the "where else" list
//   public/data/dict-heb.json and dict-grk.json                  the same, for every entry, for the Strong's lookup box
//
// The tags in the WEB file are loose: content words are mostly right, but small words often carry a
// neighbour's tag, and a few content words are wrong. So a tag is kept only when the English word
// shows up in that Strong's entry's own definition or KJV renderings. Anything else is left untagged
// and the app says so, instead of showing a wrong original word.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rawDir = join(root, 'data', 'raw');
const outDir = join(root, 'public', 'data');
mkdirSync(join(outDir, 'ot'), { recursive: true });
mkdirSync(join(outDir, 'nt'), { recursive: true });

// USFX id -> app abbreviation, Old Testament only
const OT = [
  ['GEN', 'Gen'], ['EXO', 'Exod'], ['LEV', 'Lev'], ['NUM', 'Num'], ['DEU', 'Deut'], ['JOS', 'Josh'],
  ['JDG', 'Judg'], ['RUT', 'Ruth'], ['1SA', '1Sam'], ['2SA', '2Sam'], ['1KI', '1Kgs'], ['2KI', '2Kgs'],
  ['1CH', '1Chr'], ['2CH', '2Chr'], ['EZR', 'Ezra'], ['NEH', 'Neh'], ['EST', 'Esth'], ['JOB', 'Job'],
  ['PSA', 'Ps'], ['PRO', 'Prov'], ['ECC', 'Eccl'], ['SNG', 'Song'], ['ISA', 'Isa'], ['JER', 'Jer'],
  ['LAM', 'Lam'], ['EZK', 'Ezek'], ['DAN', 'Dan'], ['HOS', 'Hos'], ['JOL', 'Joel'], ['AMO', 'Amos'],
  ['OBA', 'Obad'], ['JON', 'Jonah'], ['MIC', 'Mic'], ['NAM', 'Nah'], ['HAB', 'Hab'], ['ZEP', 'Zeph'],
  ['HAG', 'Hag'], ['ZEC', 'Zech'], ['MAL', 'Mal'],
];
const NT = [
  ['MAT', 'Matt'], ['MRK', 'Mark'], ['LUK', 'Luke'], ['JHN', 'John'], ['ACT', 'Acts'], ['ROM', 'Rom'],
  ['1CO', '1Cor'], ['2CO', '2Cor'], ['GAL', 'Gal'], ['EPH', 'Eph'], ['PHP', 'Phil'], ['COL', 'Col'],
  ['1TH', '1Thess'], ['2TH', '2Thess'], ['1TI', '1Tim'], ['2TI', '2Tim'], ['TIT', 'Titus'], ['PHM', 'Phlm'],
  ['HEB', 'Heb'], ['JAS', 'Jas'], ['1PE', '1Pet'], ['2PE', '2Pet'], ['1JN', '1John'], ['2JN', '2John'],
  ['3JN', '3John'], ['JUD', 'Jude'], ['REV', 'Rev'],
];
const folderOf = new Map([...OT.map((b) => [b[0], 'ot']), ...NT.map((b) => [b[0], 'nt'])]);
const abbrOf = new Map([...OT, ...NT]);

// ---------- dictionary ----------
function readDict(file, first) {
  const src = readFileSync(join(rawDir, file), 'utf8');
  return JSON.parse(src.slice(src.indexOf('{"' + first), src.lastIndexOf('}') + 1));
}
const dict = { ...readDict('strongs-hebrew-dictionary.js', 'H1"'), ...readDict('strongs-greek-dictionary.js', 'G') };

// ---------- matching an English word to a Strong's entry ----------
const STOP = new Set(
  ('the a an of and in on to for with by is was were be been are am i he she it they we you his her their them him ' +
    'that which who whom as at from not but or my your our us me will shall have has had do does did may must ' +
    'this these those there then than so if when what upon into out up unto thy thee thou ye also').split(' '),
);
// Shorten a word so "created" and "create", or "heavens" and "heaven", meet. Short words are left alone,
// so "God" never turns into "go".
function stem(w) {
  let t = w.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z]/g, '');
  if (t.length > 4 && t.endsWith('ies')) t = t.slice(0, -3) + 'y';
  else if (t.length > 5 && t.endsWith('ing')) t = t.slice(0, -3);
  else if (t.length > 4 && t.endsWith('ed')) t = t.slice(0, -2);
  else if (t.length > 5 && t.endsWith('es')) t = t.slice(0, -2);
  else if (t.length > 4 && t.endsWith('s') && !t.endsWith('ss')) t = t.slice(0, -1);
  if (t.length > 7 && t.endsWith('ation')) t = t.slice(0, -3);
  if (t.length > 3 && t.endsWith('e')) t = t.slice(0, -1);
  return t;
}
const tokenCache = new Map();
function defTokens(num) {
  let t = tokenCache.get(num);
  if (!t) {
    const e = dict[num] ?? {};
    t = new Set(`${e.strongs_def ?? ''} ${e.kjv_def ?? ''}`.toLowerCase().split(/[^a-z]+/).filter(Boolean).map(stem));
    tokenCache.set(num, t);
  }
  return t;
}
// The name of the LORD is printed "Yahweh" here, and "Jehovah" or "LORD" in Strong's.
const NAME_OK = { H3068: ['yahweh', 'lord'], H3069: ['yahweh', 'lord'] };

// The source text never tags the word God with its own Hebrew word (Elohim), and often tags it with a
// neighbour's number (in Genesis 1:1 it is the number for "heavens"). So in the Old Testament the English
// word "God" is matched here by rule: Elohim (H430), or El (H410) in "God Almighty" (El Shaddai).
// Parts of Ezra, Daniel and Jeremiah are in Aramaic, where the word differs, so they are left unmarked.
const ARAMAIC = {
  EZR: (c, v) => (c === 4 && v >= 8) || c === 5 || (c === 6 && v <= 18) || (c === 7 && v >= 12 && v <= 26),
  DAN: (c, v) => (c === 2 && v >= 5) || (c >= 3 && c <= 7),
  JER: (c, v) => c === 10 && v === 11,
};
// The source file does not tag the word "earth" with its Hebrew word: it is left bare, or carries a neighbour's number
// (in Genesis 1:1 it carries the number for "heavens", and in "dust of the earth" the number for "dust"). So in the
// Old Testament the English word "earth" is matched by rule to erets (H776), whatever the source says. A few verses
// use another word and the English still says "earth": adamah (H127, "ground") and aphar (H6083, "dust, soil").
// They are listed by verse and by which "earth" in the verse it is (1 is the first). This list is the ones that are
// certain, not every one there is. In the Aramaic parts the source's own tag is kept if it fits, and nothing is added.
const ADAMAH_EARTH = {
  'GEN.12.3': [1], 'GEN.28.14': [2], 'EXO.20.24': [1], '2SA.1.2': [1], '2SA.15.32': [1],
  'AMO.3.2': [1], 'AMO.9.8': [1], 'EZK.38.20': [1, 2], 'ISA.24.21': [1, 2], 'DAN.12.2': [1],
};
const APHAR_EARTH = {
  'GEN.26.15': [1], 'JOB.8.19': [1], 'JOB.19.25': [1], 'JOB.28.2': [1], 'JOB.30.6': [1], 'JOB.38.38': [1], 'ISA.2.19': [1],
};
const translit = (e) => e.xlit ?? e.translit ?? '';
function keep(word, num) {
  const lower = word.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z]/g, '');
  if (!lower || STOP.has(lower)) return false;
  if (!dict[num]) return false;
  if (NAME_OK[num]?.includes(lower)) return true;
  return defTokens(num).has(stem(word));
}

// ---------- read the tagged text ----------
const xml = readFileSync(join(rawDir, 'web', 'eng-web_usfx.xml'), 'utf8');
const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
const used = new Set();
// Where each word is used: uses['H7451'] = { w: [English words], u: [book, chapter, verse, word, ...] }
const ORDER = [...OT, ...NT].map((b) => b[0]);
const uses = {};
let total = 0;
let kept = 0;

const bookRe = /<book id="([A-Z0-9]+)">([\s\S]*?)<\/book>/g;
for (let m; (m = bookRe.exec(xml)); ) {
  const abbr = abbrOf.get(m[1]);
  if (!abbr) continue;
  const out = {};
  const verseRe = /<v id="([^"]+)" bcv="[A-Z0-9]+\.(\d+)\.(\d+)"\s*\/>([\s\S]*?)(?=<ve\s*\/>|<v id=)/g;
  for (let v; (v = verseRe.exec(m[2])); ) {
    // Luke 14:26: this Bible prints "disregard" with a footnote "or, hate" and leaves the word untagged; the Greek is miseo.
    const fix = m[1] === 'LUK' && v[2] === '14' && v[3] === '26' ? v[4].replace('disregard<', '<w s="G3404">disregard</w><') : v[4];
    const body = fix.replace(/<f\b[\s\S]*?<\/f>/g, '').replace(/<x\b[\s\S]*?<\/x>/g, '');
    const list = [];
    const isOT = OT.some((b) => b[0] === m[1]);
    const aramaic = ARAMAIC[m[1]]?.(Number(v[2]), Number(v[3])) ?? false;
    const items = [];
    for (const w of body.matchAll(/<w s="([HG]\d+)"[^>]*>([^<]*)<\/w>|<[^>]+>|([^<]+)/g)) {
      if (w[1]) {
        items.push({ num: w[1], word: w[2].replace(/&(amp|lt|gt|quot|apos);/g, (e) => ENT[e]).trim() });
      } else if (w[3] && isOT) {
        for (const g of w[3].matchAll(/\b(gods?|earth)\b/gi)) items.push({ num: /^earth$/i.test(g[0]) ? 'H776' : 'H430', word: g[0], plain: true });
      }
    }
    let earthN = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      let num = it.num;
      const word = it.word;
      if (isOT && /^earth$/i.test(word)) {
        earthN++;
        const where = `${m[1]}.${v[2]}.${v[3]}`;
        if (aramaic) {
          if (it.plain) continue;
        } else if (ADAMAH_EARTH[where]?.includes(earthN)) num = 'H127';
        else if (APHAR_EARTH[where]?.includes(earthN)) num = 'H6083';
        else num = 'H776';
      }
      if (isOT && /^god(s|[’']s)?$/i.test(word)) {
        if (aramaic) continue;
        num = word === 'God' && /^Almighty$/.test(items[i + 1]?.word ?? '') ? 'H410' : 'H430';
      }
      total++;
      if (!(num === 'G3404' && word === 'disregard') && !keep(word, num)) continue;
      kept++;
      used.add(num);
      list.push(word, num.slice(1));
      const bookIdx = ORDER.indexOf(m[1]);
      const u = (uses[num] ??= { w: [], u: [], seen: new Set() });
      const english = word.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z]/g, '');
      const mark = bookIdx + '.' + v[2] + '.' + v[3] + '.' + english;
      if (!u.seen.has(mark)) {
        u.seen.add(mark);
        let wi = u.w.indexOf(english);
        if (wi < 0) wi = u.w.push(english) - 1;
        u.u.push(bookIdx, Number(v[2]), Number(v[3]), wi);
      }
    }
    if (list.length) {
      const key = `${v[2]}.${v[3]}`;
      out[key] = out[key] ? out[key].concat(list) : list;
    }
  }
  writeFileSync(join(outDir, folderOf.get(m[1]), `${abbr}.json`), JSON.stringify(out));
}

// ---------- only the dictionary entries that are used ----------
for (const [letter, file] of [['H', 'strongs-heb.json'], ['G', 'strongs-grk.json']]) {
  const small = {};
  for (const num of used) {
    if (num[0] !== letter) continue;
    const e = dict[num];
    small[num.slice(1)] = [e.lemma ?? '', translit(e), (e.strongs_def ?? '').trim(), e.kjv_def ?? ''];
  }
  writeFileSync(join(outDir, file), JSON.stringify(small));
}

// Where each word is used, for the "where else" list.
for (const [letter, file] of [['H', 'uses-heb.json'], ['G', 'uses-grk.json']]) {
  const out = {};
  for (const [num, u] of Object.entries(uses)) {
    if (num[0] === letter) out[num.slice(1)] = { w: u.w, u: u.u };
  }
  writeFileSync(join(outDir, file), JSON.stringify(out));
}

// The whole of each dictionary, for the Strong's lookup box.
for (const [letter, file] of [['H', 'dict-heb.json'], ['G', 'dict-grk.json']]) {
  const all = {};
  for (const [num, e] of Object.entries(dict)) {
    if (num[0] !== letter) continue;
    all[num.slice(1)] = [e.lemma ?? '', translit(e), (e.strongs_def ?? '').trim(), e.kjv_def ?? ''];
  }
  writeFileSync(join(outDir, file), JSON.stringify(all));
}
console.log(`tags: ${total}, kept: ${kept} (${Math.round((kept / total) * 100)}%), entries: ${used.size}`);
