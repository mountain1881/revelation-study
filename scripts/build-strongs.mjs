// Builds the Hebrew word data for the Old Testament, from two raw files in data/raw:
//   - the WEB text with Strong's tags (eBible.org USFX XML, already used by build-data.mjs)
//   - Strong's Hebrew dictionary (Open Scriptures JSON, CC-BY-SA):
//     https://github.com/openscriptures/strongs  ->  hebrew/strongs-hebrew-dictionary.js
//       saved as data/raw/strongs-hebrew-dictionary.js
// Output:
//   public/data/ot/<Abbr>.json   { "45.7": ["form","H3335", ...] }   one file per book
//   public/data/strongs-heb.json { "H3335": [lemma, transliteration, definition, KJV renderings] }
//
// The tags in the WEB file are loose: content words are mostly right, but small words often carry a
// neighbour's tag, and a few content words are wrong. So a tag is kept only when the English word
// shows up in that Strong's entry's own definition or KJV renderings. Anything else is left untagged
// and the app says so, instead of showing a wrong Hebrew word.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rawDir = join(root, 'data', 'raw');
const outDir = join(root, 'public', 'data');
mkdirSync(join(outDir, 'ot'), { recursive: true });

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
const abbrOf = new Map(OT);

// ---------- dictionary ----------
const dictSrc = readFileSync(join(rawDir, 'strongs-hebrew-dictionary.js'), 'utf8');
const dict = JSON.parse(dictSrc.slice(dictSrc.indexOf('{"H1"'), dictSrc.lastIndexOf('}') + 1));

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
  else if (t.length > 5 && t.endsWith('ed')) t = t.slice(0, -2);
  else if (t.length > 5 && t.endsWith('es')) t = t.slice(0, -2);
  else if (t.length > 4 && t.endsWith('s') && !t.endsWith('ss')) t = t.slice(0, -1);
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
const NAME_OK = { H3068: ['yahweh', 'lord', 'god'], H3069: ['yahweh', 'lord', 'god'] };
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
let total = 0;
let kept = 0;

const bookRe = /<book id="([A-Z0-9]+)">([\s\S]*?)<\/book>/g;
for (let m; (m = bookRe.exec(xml)); ) {
  const abbr = abbrOf.get(m[1]);
  if (!abbr) continue;
  const out = {};
  const verseRe = /<v id="([^"]+)" bcv="[A-Z0-9]+\.(\d+)\.(\d+)"\s*\/>([\s\S]*?)(?=<ve\s*\/>|<v id=)/g;
  for (let v; (v = verseRe.exec(m[2])); ) {
    const body = v[4].replace(/<f\b[\s\S]*?<\/f>/g, '').replace(/<x\b[\s\S]*?<\/x>/g, '');
    const list = [];
    for (const w of body.matchAll(/<w s="(H\d+)"[^>]*>([^<]*)<\/w>/g)) {
      total++;
      const word = w[2].replace(/&(amp|lt|gt|quot|apos);/g, (e) => ENT[e]).trim();
      if (!keep(word, w[1])) continue;
      kept++;
      used.add(w[1]);
      list.push(word, w[1].slice(1));
    }
    if (list.length) {
      const key = `${v[2]}.${v[3]}`;
      out[key] = out[key] ? out[key].concat(list) : list;
    }
  }
  writeFileSync(join(outDir, 'ot', `${abbr}.json`), JSON.stringify(out));
}

// ---------- only the dictionary entries that are used ----------
const small = {};
for (const num of used) {
  const e = dict[num];
  small[num.slice(1)] = [e.lemma ?? '', e.xlit ?? '', e.strongs_def ?? '', e.kjv_def ?? ''];
}
writeFileSync(join(outDir, 'strongs-heb.json'), JSON.stringify(small));
console.log(`tags: ${total}, kept: ${kept} (${Math.round((kept / total) * 100)}%), entries: ${used.size}`);
