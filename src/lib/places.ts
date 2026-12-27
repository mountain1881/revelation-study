import { MAP_W, MAP_H } from './mapGeo'

export { MAP_W, MAP_H }

// Same projection as the outline in mapGeo.ts.
const W = -10
const N = 56
const K = 40
const C = Math.cos((32 * Math.PI) / 180)
export const project = (lat: number, lon: number): [number, number] => [(lon - W) * C * K, (N - lat) * K]

export type Emp = 'ottoman' | 'modern' | 'sumer' | 'hittite' | 'judah' | 'assyria' | 'babylon' | 'persia' | 'greek' | 'rome' | 'parthia' | 'egypt' | 'media' | 'elam' | 'other'
export const EMPIRES: Record<Emp, { label: string; color: string }> = {
  ottoman: { label: 'Ottoman Empire', color: '#5b7f3a' },
  modern: { label: 'Today\u2019s country', color: '#4d5f70' },
  sumer: { label: 'Sumer and Ur', color: '#8b6d2f' },
  hittite: { label: 'Hittites', color: '#3f7f8c' },
  judah: { label: 'Judah', color: '#222222' },
  assyria: { label: 'Assyria', color: '#9a4a2a' },
  babylon: { label: 'Babylon', color: '#2f66a8' },
  persia: { label: 'Persia', color: '#7a4fa3' },
  greek: { label: 'Greek kingdoms', color: '#1f8a70' },
  rome: { label: 'Rome', color: '#c0392b' },
  parthia: { label: 'Parthia', color: '#b8860b' },
  egypt: { label: 'Egypt', color: '#a07a00' },
  media: { label: 'Media', color: '#5d8a3a' },
  elam: { label: 'Elam', color: '#7d6b57' },
  other: { label: 'Other or unclear', color: '#8a8a8a' },
}

// Five snapshots in time. The place stays where it is; who ruled it, and what it was called, changes.
export const SNAPS = [
  { key: 'b700', label: 'about 700 BC', year: -700 },
  { key: 'b580', label: 'about 580 BC', year: -580 },
  { key: 'b500', label: 'about 500 BC', year: -500 },
  { key: 'b300', label: 'about 300 BC', year: -300 },
  { key: 'a30', label: 'about AD 30', year: 30 },
  { key: 'a135', label: 'about AD 135', year: 135 },
  { key: 'a1900', label: 'about AD 1900', year: 1900 },
  { key: 'now', label: 'today', year: 2026 },
] as const
export type SnapKey = (typeof SNAPS)[number]['key']

export type Place = {
  id: string
  name: string
  modern: string
  lat: number
  lon: number
  /** Words in the chart notes that mean this place. */
  aliases: string[]
  note: string
  refs: { label: string; hash: string }[]
  disputed?: boolean
  /** One of the seven churches of Revelation: drawn as a small grey marker that can be switched off. */
  church?: boolean
  /** Not named in the Bible. Kept in a group that can be switched off. */
  extra?: boolean
  /** Drawn as a little mountain instead of a dot. */
  mount?: boolean
  /** The Tower of Babel: drawn as a little stepped tower. */
  tower?: boolean
  /** Drawn this many screen pixels off its true spot, when it would sit on top of a neighbour. */
  nudge?: [number, number]
  /** Pergamum, where Satan's throne is: marked out from the other six. */
  throne?: boolean
  /** Not built yet before this year. */
  from?: number
  rule: Partial<Record<SnapKey, [Emp, string]>>
}

const ref = (label: string, abbr: string, c: number, v: number) => ({ label, hash: `#${abbr}.${c}.${v}` })

export const PLACES: Place[] = [
  {
    id: 'jerusalem', name: 'Jerusalem', modern: 'Jerusalem, Israel', lat: 31.78, lon: 35.23,
    aliases: ['Jerusalem', 'Zion', 'Moriah'],
    note: 'The temple stood on Mount Moriah, just north of the old City of David. The first temple, the second temple and Herod\u2019s temple were all on the same site. The temple was destroyed in AD 70. Jews lived in Jerusalem only in small numbers for most of the next 1,800 years, and there was no Jewish state there until Israel was declared in 1948. The rows below show who held the city at each time.',
    refs: [ref('2 Samuel 24:18', '2Sam', 24, 18), ref('2 Chronicles 3:1', '2Chr', 3, 1), ref('Daniel 6:10', 'Dan', 6, 10)],
    rule: {
      b700: ['judah', 'Kingdom of Judah (it paid tribute to Assyria)'],
      b580: ['babylon', 'Babylon (the temple was burned in 586 BC)'],
      b500: ['persia', 'Persia (the second temple was finished in 515 BC)'],
      b300: ['greek', 'Greek kingdoms (the Ptolemies of Egypt took it about 301 BC)'],
      a30: ['rome', 'Rome (the province of Judea)'],
      a135: ['rome', 'Rome (Hadrian rebuilt it as Aelia Capitolina after the Bar Kokhba revolt and barred Jews from the city)'],
      a1900: ['ottoman', 'Ottoman Empire (Turkish rule since 1517; Muslims, Jews and Christians lived there)'],
      now: ['modern', 'Israel (declared in 1948; the final status of the city is disputed)'],
    },
  },
  {
    id: 'babylon', name: 'Babylon', modern: 'near Hillah, Iraq, about 55 miles south of Baghdad', lat: 32.54, lon: 44.42,
    aliases: ['Babylon', 'Babel', 'Chaldea'],
    note: 'On the Euphrates. Nebuchadnezzar\u2019s capital, where Daniel served. Genesis 11 calls the same land Shinar.',
    refs: [ref('Daniel 1:1', 'Dan', 1, 1), ref('Daniel 2:1', 'Dan', 2, 1), ref('Daniel 4:30', 'Dan', 4, 30), ref('Genesis 11:9', 'Gen', 11, 9)],
    rule: {
      b700: ['assyria', 'Assyria (Sennacherib destroyed the city in 689 BC; it was rebuilt)'],
      b580: ['babylon', 'Babylon (Nebuchadnezzar\u2019s capital)'],
      b500: ['persia', 'Persia'],
      b300: ['greek', 'Greek kingdoms (Alexander died here in 323 BC; then the Seleucids)'],
      a30: ['parthia', 'Parthia (the city was mostly deserted)'],
      a135: ['parthia', 'Parthia'],
      a1900: ['ottoman', 'Ottoman Empire (German excavations of the ruins began in 1899)'],
      now: ['modern', 'Iraq'],
    },
  },
  {
    id: 'susa', name: 'Susa (Shushan)', modern: 'Shush, southwestern Iran, about 220 miles east of Babylon', lat: 32.19, lon: 48.25,
    aliases: ['Susa', 'Shushan', 'Elam'],
    note: 'The chief city of Elam, and later a royal city of the Persian kings. Daniel saw the vision of the ram and the goat \u201cin Susa the citadel, which is in the province of Elam.\u201d Esther and Nehemiah are set here too.',
    refs: [ref('Daniel 8:2', 'Dan', 8, 2), ref('Esther 1:2', 'Esth', 1, 2), ref('Nehemiah 1:1', 'Neh', 1, 1)],
    rule: {
      b700: ['elam', 'Elam (an independent kingdom; Assyria sacked Susa about 646 BC)'],
      b580: ['other', 'Elam region (who ruled it is unclear)'],
      b500: ['persia', 'Persia (a royal city of the Persian kings)'],
      b300: ['greek', 'Greek kingdoms (the Seleucids)'],
      a30: ['parthia', 'Parthia'],
      a135: ['parthia', 'Parthia'],
      a1900: ['persia', 'Qajar Persia (French excavations began in 1884)'],
      now: ['modern', 'Iran'],
    },
  },
  {
    id: 'nineveh', name: 'Nineveh', modern: 'Mosul, Iraq (ruins on the east bank of the Tigris)', lat: 36.36, lon: 43.15,
    aliases: ['Nineveh'],
    note: 'The capital of Assyria in its last century. Jonah was sent here, and Nahum foretold its fall, which came in 612 BC.',
    refs: [ref('Jonah 1:2', 'Jonah', 1, 2), ref('Nahum 1:1', 'Nah', 1, 1)],
    rule: {
      b700: ['assyria', 'Assyria (the capital under Sennacherib)'],
      b580: ['babylon', 'Babylon (Nineveh fell in 612 BC and lay in ruins)'],
      b500: ['persia', 'Persia'],
      b300: ['greek', 'Greek kingdoms'],
      a30: ['parthia', 'Parthia'],
      a135: ['parthia', 'Parthia'],
      a1900: ['ottoman', 'Ottoman Empire (the city of Mosul faces the ruins)'],
      now: ['modern', 'Iraq'],
    },
  },
  {
    id: 'persia', name: 'Persia (Persepolis)', modern: 'near Shiraz, Iran', lat: 29.93, lon: 52.89,
    aliases: ['Persia'],
    note: 'The Persian heartland. Persepolis was a ceremonial capital built by Darius and is not named in the Bible. The Bible\u2019s Persia is the empire that took Babylon in 539 BC.',
    refs: [ref('Daniel 8:20', 'Dan', 8, 20), ref('Daniel 10:1', 'Dan', 10, 1), ref('Ezra 1:1', 'Ezra', 1, 1)],
    rule: {
      b700: ['other', 'Persians (a small people, not yet an empire)'],
      b580: ['media', 'Persians (under the Medes)'],
      b500: ['persia', 'Persia (the empire\u2019s heartland)'],
      b300: ['greek', 'Greek kingdoms (Alexander burned Persepolis in 330 BC)'],
      a30: ['parthia', 'Parthia'],
      a135: ['parthia', 'Parthia'],
      a1900: ['persia', 'Qajar Persia (Iran)'],
      now: ['modern', 'Iran'],
    },
  },
  {
    id: 'ecbatana', name: 'Ecbatana (Media)', modern: 'Hamadan, Iran', lat: 34.8, lon: 48.51,
    aliases: ['Ecbatana', 'Achmetha', 'Media', 'Mede', 'Medes'],
    note: 'The capital of Media. Daniel 8:20 names \u201cMedia and Persia\u201d as the ram. Ezra 6:2 records Cyrus\u2019s decree here.',
    refs: [ref('Ezra 6:2', 'Ezra', 6, 2), ref('Daniel 5:31', 'Dan', 5, 31), ref('Daniel 8:20', 'Dan', 8, 20)],
    rule: {
      b700: ['media', 'Medes (a new kingdom, rising)'],
      b580: ['media', 'Medes (allied with Babylon after Assyria fell)'],
      b500: ['persia', 'Persia'],
      b300: ['greek', 'Greek kingdoms (the Seleucids)'],
      a30: ['parthia', 'Parthia'],
      a135: ['parthia', 'Parthia'],
      a1900: ['persia', 'Qajar Persia (Iran)'],
      now: ['modern', 'Iran'],
    },
  },
  {
    id: 'egypt', name: 'Egypt (Memphis)', modern: 'near Cairo, Egypt', lat: 29.85, lon: 31.25,
    aliases: ['Egypt', 'Egyptian', 'Egyptians', 'Memphis', 'Noph'],
    note: 'Memphis was the old capital, where the Nile divides into the delta. Israel was in Egypt from Joseph to the Exodus.',
    refs: [ref('Genesis 41:41', 'Gen', 41, 41), ref('Exodus 12:31', 'Exod', 12, 31), ref('Hosea 11:1', 'Hos', 11, 1)],
    rule: {
      b700: ['egypt', 'Egypt (ruled by Kushite pharaohs)'],
      b580: ['egypt', 'Egypt'],
      b500: ['persia', 'Persia (it conquered Egypt in 525 BC)'],
      b300: ['greek', 'Greek kingdoms (Ptolemy I, from Alexandria)'],
      a30: ['rome', 'Rome (a province)'],
      a135: ['rome', 'Rome (a province)'],
      a1900: ['other', 'Ottoman in name, but Britain had held it since 1882'],
      now: ['modern', 'Egypt'],
    },
  },
  {
    id: 'sinai', name: 'Mount Sinai (disputed)', modern: 'Jebel Musa, southern Sinai (the traditional site)', lat: 28.54, lon: 33.97,
    disputed: true, aliases: ['Sinai', 'Horeb'],
    note: 'The Bible does not say where Sinai is, so the site is debated. Jebel Musa has been the traditional site since early Christian times, and other places have been proposed, including in Arabia.',
    refs: [ref('Exodus 19:1', 'Exod', 19, 1), ref('Galatians 4:25', 'Gal', 4, 25)],
    rule: {},
  },
  {
    id: 'tyre', name: 'Tyre', modern: 'Sour, Lebanon', lat: 33.27, lon: 35.2,
    aliases: ['Tyre'],
    note: 'A Phoenician port, built partly on an island. Ezekiel 26 foretold its fall.',
    refs: [ref('Ezekiel 26:1', 'Ezek', 26, 1), ref('1 Kings 5:1', '1Kgs', 5, 1)],
    rule: {
      b700: ['assyria', 'Phoenician city (it paid tribute to Assyria)'],
      b580: ['babylon', 'Phoenician city (Nebuchadnezzar besieged it for years)'],
      b500: ['persia', 'Persia'],
      b300: ['greek', 'Greek kingdoms (Alexander took it in 332 BC after a seven-month siege)'],
      a30: ['rome', 'Rome'],
      a135: ['rome', 'Rome'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Lebanon'],
    },
  },
  {
    id: 'damascus', name: 'Damascus', modern: 'Damascus, Syria', lat: 33.51, lon: 36.29,
    aliases: ['Damascus', 'Aram'],
    note: 'The chief city of Aram (Syria). Paul was struck down on the road to Damascus.',
    refs: [ref('2 Kings 16:9', '2Kgs', 16, 9), ref('Acts 9:3', 'Acts', 9, 3)],
    rule: {
      b700: ['assyria', 'Assyria (it took the city in 732 BC)'],
      b580: ['babylon', 'Babylon'],
      b500: ['persia', 'Persia'],
      b300: ['greek', 'Greek kingdoms'],
      a30: ['rome', 'Rome (the province of Syria)'],
      a135: ['rome', 'Rome (the province of Syria)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Syria'],
    },
  },
  {
    id: 'samaria', name: 'Samaria', modern: 'Sebastia, West Bank', lat: 32.28, lon: 35.19,
    aliases: ['Samaria'],
    note: 'The capital of the northern kingdom of Israel. Assyria took it in 722 BC and carried the people into exile.',
    refs: [ref('1 Kings 16:24', '1Kgs', 16, 24), ref('2 Kings 17:5', '2Kgs', 17, 5)],
    rule: {
      b700: ['assyria', 'Assyria (it fell in 722 BC)'],
      b580: ['babylon', 'Babylon'],
      b500: ['persia', 'Persia'],
      b300: ['greek', 'Greek kingdoms'],
      a30: ['rome', 'Rome (Herod rebuilt it as Sebaste)'],
      a135: ['rome', 'Rome'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'West Bank'],
    },
  },
  {
    id: 'haran', name: 'Haran', modern: 'Harran, Turkey', lat: 36.86, lon: 39.03,
    aliases: ['Haran'],
    note: 'Where Terah\u2019s family stopped on the way from Ur. Abram left from here for Canaan.',
    refs: [ref('Genesis 11:31', 'Gen', 11, 31), ref('Genesis 12:4', 'Gen', 12, 4)],
    rule: {
      b700: ['assyria', 'Assyria'],
      b580: ['babylon', 'Babylon'],
      b500: ['persia', 'Persia'],
      b300: ['greek', 'Greek kingdoms (the Seleucids)'],
      a30: ['parthia', 'Parthia (a border kingdom, Osroene)'],
      a135: ['other', 'A border kingdom (Osroene) between Rome and Parthia'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey'],
    },
  },
  {
    id: 'ur', name: 'Ur of the Chaldeans', modern: 'Tell el-Muqayyar, southern Iraq', lat: 30.96, lon: 46.1,
    aliases: ['Ur'],
    note: 'Abraham\u2019s home city. It stood near the Euphrates, which has since moved.',
    refs: [ref('Genesis 11:28', 'Gen', 11, 28), ref('Genesis 15:7', 'Gen', 15, 7)],
    rule: {
      b700: ['assyria', 'Assyria (Babylonia was ruled from Nineveh on and off)'],
      b580: ['babylon', 'Babylon'],
      b500: ['persia', 'Persia'],
      b300: ['greek', 'Greek kingdoms'],
      a30: ['parthia', 'Parthia'],
      a135: ['parthia', 'Parthia'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Iraq'],
    },
  },
  {
    id: 'athens', name: 'Greece (Athens)', modern: 'Athens, Greece', lat: 37.98, lon: 23.73,
    aliases: ['Greece', 'Javan', 'Athens'],
    note: 'Daniel\u2019s goat is \u201cthe king of Greece\u201d (8:21). The Hebrew name for Greece is Javan.',
    refs: [ref('Daniel 8:21', 'Dan', 8, 21), ref('Daniel 10:20', 'Dan', 10, 20), ref('Acts 17:22', 'Acts', 17, 22)],
    rule: {
      b700: ['other', 'Greek city-states'],
      b580: ['other', 'Greek city-states'],
      b500: ['other', 'Greek city-states (they fought Persia in 490 and 480 BC)'],
      b300: ['greek', 'Macedon and the successors of Alexander'],
      a30: ['rome', 'Rome (the province of Achaia)'],
      a135: ['rome', 'Rome (the province of Achaia)'],
      a1900: ['other', 'Kingdom of Greece (independent since 1830)'],
      now: ['modern', 'Greece'],
    },
  },
  {
    id: 'antioch', name: 'Antioch in Syria', modern: 'Antakya, Turkey', lat: 36.2, lon: 36.16,
    aliases: ['Antioch'],
    from: -300,
    note: 'Founded about 300 BC by Seleucus I, and the Seleucid capital that Antiochus IV ruled from. Believers were first called Christians here.',
    refs: [ref('Acts 11:26', 'Acts', 11, 26), ref('Acts 13:1', 'Acts', 13, 1)],
    rule: {
      b300: ['greek', 'Greek kingdoms (founded by Seleucus I)'],
      a30: ['rome', 'Rome (the capital of the province of Syria)'],
      a135: ['rome', 'Rome (the capital of the province of Syria)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey (Antakya)'],
    },
  },
  {
    id: 'constantinople', name: 'Byzantium (Constantinople)', modern: 'Istanbul, Turkey', lat: 41.01, lon: 28.98,
    aliases: ['Constantinople', 'Byzantium'],
    extra: true,
    note: 'Not named in the Bible. It was the Greek city of Byzantium on the strait between the Black Sea and the Sea of Marmara. In AD 330 the emperor Constantine made it his capital and called it Constantinople. It was the capital of the eastern, Byzantine, empire for over a thousand years, until the Ottomans took it in 1453, and it was the Ottoman capital until 1922. Today it is Istanbul.',
    refs: [],
    rule: {
      a30: ['rome', 'Rome (the Greek city of Byzantium, in the empire)'],
      a135: ['rome', 'Rome (the Greek city of Byzantium, in the empire)'],
      a1900: ['ottoman', 'Ottoman Empire (the capital)'],
      now: ['modern', 'Turkey (Istanbul)'],
    },
  },
  {
    id: 'cassius', name: 'Mount Cassius (Zaphon)', modern: 'Jebel Aqra, Turkey', lat: 35.95, lon: 35.97,
    aliases: ['Mount Cassius', 'Mount Casius'],
    extra: true, mount: true,
    note: 'Not named in the Bible. A mountain on the Mediterranean coast, on today\u2019s border of Turkey and Syria, near the mouth of the Orontes and a little south of Antioch. In the texts from Ugarit the storm god Baal lives on Mount Zaphon, and most scholars take that to be this mountain. Zaphon is also the Hebrew word for \u201cnorth,\u201d and some readers link it to Psalm 48:2 (\u201cMount Zion, on the north sides\u201d) and Isaiah 14:13 (\u201cthe mountain of assembly, in the far north\u201d). Others read those verses as only a direction.',
    refs: [ref('Psalm 48:2', 'Ps', 48, 2), ref('Isaiah 14:13', 'Isa', 14, 13)],
    rule: {
      a30: ['rome', 'Rome (the province of Syria)'],
      a135: ['rome', 'Rome (the province of Syria)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey (Hatay), on the Syrian border'],
    },
  },
  {
    id: 'babel', name: 'Tower of Babel', modern: 'near Hillah, Iraq (the ruins of Babylon)', lat: 32.54, lon: 44.42,
    aliases: ['Tower of Babel'],
    tower: true, nudge: [-15, -15],
    note: 'Genesis 11:1\u20139. After the flood, people settled in the plain of Shinar and began to build a city and a tower \u201cwhose top reaches to the sky.\u201d God confused their language and scattered them, \u201cand therefore its name was called Babel.\u201d Babel is the Hebrew name of Babylon. The usual guess for the tower is the great stepped temple tower of Babylon, called Etemenanki, though some point to the one at nearby Borsippa. It is drawn beside Babylon here only so the two do not sit on top of each other. Others hold that the story is not about one particular ziggurat at all.',
    refs: [ref('Genesis 10:10', 'Gen', 10, 10), ref('Genesis 11:4', 'Gen', 11, 4), ref('Genesis 11:9', 'Gen', 11, 9)],
    rule: {
      b700: ['assyria', 'Assyria (the city of Babylon; Sennacherib destroyed it in 689 BC)'],
      b580: ['babylon', 'Babylon (Nebuchadnezzar rebuilt the great tower here)'],
      b500: ['persia', 'Persia'],
      b300: ['greek', 'Greek kingdoms'],
      a30: ['parthia', 'Parthia (the city was mostly deserted)'],
      a135: ['parthia', 'Parthia'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Iraq'],
    },
  },
  {
    id: 'rome', name: 'Rome', modern: 'Rome, Italy', lat: 41.9, lon: 12.5,
    aliases: ['Rome'],
    note: 'The capital of the empire in the New Testament. Paul wrote his letter to the Romans to the believers here before he came, and he arrived as a prisoner and lived two years under guard, preaching to all who came to him (Acts 28:14\u201316, 30\u201331).',
    refs: [ref('Acts 28:14', 'Acts', 28, 14),ref('Romans 1:7', 'Rom', 1, 7)],
    rule: {
      a30: ['rome', 'Rome (the capital of the empire)'],
      a135: ['rome', 'Rome (the capital of the empire)'],
      a1900: ['other', 'Kingdom of Italy (Rome became its capital in 1871)'],
      now: ['modern', 'Italy'],
    },
  },
  {
    id: 'corinth', name: 'Corinth', modern: 'Corinth, Greece', lat: 37.91, lon: 22.88,
    aliases: ['Corinth'],
    note: 'Paul started the church here on his second journey and stayed a year and a half (Acts 18:1\u201311). He wrote two letters to it.',
    refs: [ref('Acts 18:1', 'Acts', 18, 1),ref('1 Corinthians 1:2', '1Cor', 1, 2)],
    rule: {
      a30: ['rome', 'Rome (the capital of the province of Achaia)'],
      a135: ['rome', 'Rome (the capital of the province of Achaia)'],
      a1900: ['other', 'Kingdom of Greece (independent since 1830)'],
      now: ['modern', 'Greece'],
    },
  },
  {
    id: 'thessalonica', name: 'Thessalonica', modern: 'Thessaloniki, Greece', lat: 40.64, lon: 22.94,
    aliases: ['Thessalonica'],
    note: 'Paul preached in the synagogue here for three Sabbaths, and a crowd drove him out (Acts 17:1\u201310). He wrote two letters to the church.',
    refs: [ref('Acts 17:1', 'Acts', 17, 1),ref('1 Thessalonians 1:1', '1Thess', 1, 1)],
    rule: {
      a30: ['rome', 'Rome (the capital of the province of Macedonia)'],
      a135: ['rome', 'Rome (the capital of the province of Macedonia)'],
      a1900: ['ottoman', 'Ottoman Empire (Salonica)'],
      now: ['modern', 'Greece'],
    },
  },
  {
    id: 'philippi', name: 'Philippi', modern: 'Near Kavala, Greece', lat: 41.01, lon: 24.29,
    aliases: ['Philippi'],
    note: 'The first city in Europe where Paul preached, after a vision of a man of Macedonia (Acts 16:9\u201312). Lydia and the jailer believed here. He later wrote the letter to the Philippians.',
    refs: [ref('Acts 16:12', 'Acts', 16, 12),ref('Philippians 1:1', 'Phil', 1, 1)],
    rule: {
      a30: ['rome', 'Rome (a Roman colony in Macedonia)'],
      a135: ['rome', 'Rome (a Roman colony in Macedonia)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Greece'],
    },
  },
  {
    id: 'tarsus', name: 'Tarsus', modern: 'Tarsus, Turkey', lat: 36.92, lon: 34.89,
    aliases: ['Tarsus'],
    note: 'Paul\u2019s home city. He says, \u201cI am a Jew from Tarsus in Cilicia, a citizen of no insignificant city\u201d (Acts 21:39).',
    refs: [ref('Acts 21:39', 'Acts', 21, 39),ref('Acts 22:3', 'Acts', 22, 3)],
    rule: {
      a30: ['rome', 'Rome (the province of Cilicia)'],
      a135: ['rome', 'Rome (the province of Cilicia)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey'],
    },
  },
  {
    id: 'malta', name: 'Malta', modern: 'Malta', lat: 35.9, lon: 14.5,
    aliases: ['Malta','Melita'],
    note: 'Paul\u2019s ship ran aground here on the way to Rome, and he spent the winter on the island (Acts 27:39\u201328:11). The viper that fastened on his hand is in Acts 28:3\u20135.',
    refs: [ref('Acts 27:39', 'Acts', 27, 39),ref('Acts 28:1', 'Acts', 28, 1)],
    rule: {
      a30: ['rome', 'Rome (part of the empire)'],
      a135: ['rome', 'Rome (part of the empire)'],
      a1900: ['other', 'British colony (since 1814)'],
      now: ['modern', 'Malta'],
    },
  },
  {
    id: 'spain', name: 'Spain (Tarraco)', modern: 'Tarragona, Spain', lat: 41.12, lon: 1.25,
    aliases: ['Spain'],
    note: 'Paul planned to go to Spain after Rome: \u201cwhenever I travel to Spain, I will come to you\u201d (Romans 15:24, 28). The Bible does not say whether he reached it. Some early writings suggest he did. The dot is at Tarraco, the Roman capital of that part of Spain.',
    refs: [ref('Romans 15:24', 'Rom', 15, 24),ref('Romans 15:28', 'Rom', 15, 28)],
    rule: {
      a30: ['rome', 'Rome (the province of Hispania)'],
      a135: ['rome', 'Rome (the province of Hispania)'],
      a1900: ['other', 'Kingdom of Spain'],
      now: ['modern', 'Spain'],
    },
  },
  {
    id: 'ephesus', name: 'Ephesus', modern: 'Near Selçuk, Turkey', lat: 37.94, lon: 27.34, church: true,
    aliases: ['Ephesus'],
    note: 'The first of the seven churches (Revelation 2:1\u20137). Christ commends their work and their patience but says, \u201cyou left your first love.\u201d Paul taught here about three years (Acts 19; 20:31).',
    refs: [ref('Revelation 2:1', 'Rev', 2, 1),ref('Revelation 2:4', 'Rev', 2, 4),ref('Acts 19:1', 'Acts', 19, 1)],
    rule: {
      a30: ['rome', 'Rome (the province of Asia)'],
      a135: ['rome', 'Rome (the province of Asia)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey'],
    },
  },
  {
    id: 'smyrna', name: 'Smyrna', modern: 'Izmir, Turkey', lat: 38.42, lon: 27.14, church: true,
    aliases: ['Smyrna'],
    note: 'The second church (Revelation 2:8\u201311). Christ has nothing against it. He says, \u201cBe faithful to death, and I will give you the crown of life\u201d (2:10).',
    refs: [ref('Revelation 2:8', 'Rev', 2, 8),ref('Revelation 2:10', 'Rev', 2, 10)],
    rule: {
      a30: ['rome', 'Rome (the province of Asia)'],
      a135: ['rome', 'Rome (the province of Asia)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey'],
    },
  },
  {
    id: 'pergamum', name: 'Pergamum (Satan\u2019s throne)', modern: 'Bergama, Turkey', lat: 39.12, lon: 27.18, church: true, throne: true,
    aliases: ['Pergamum','Pergamos'],
    note: 'The third church (Revelation 2:12\u201317). Christ says, \u201cI know your works and where you dwell, where Satan\u2019s throne is\u201d (2:13), and names Antipas, \u201cmy faithful one, who was killed among you.\u201d The text does not say what the throne was. Readers have pointed to the great altar of Zeus on the hill, to the worship of the Roman emperor (Pergamum had the first temple to the emperor in Asia), or to the city as the centre of pagan worship in general.',
    refs: [ref('Revelation 2:12', 'Rev', 2, 12),ref('Revelation 2:13', 'Rev', 2, 13)],
    rule: {
      a30: ['rome', 'Rome (the province of Asia)'],
      a135: ['rome', 'Rome (the province of Asia)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey'],
    },
  },
  {
    id: 'thyatira', name: 'Thyatira', modern: 'Akhisar, Turkey', lat: 38.92, lon: 27.84, church: true,
    aliases: ['Thyatira'],
    note: 'The fourth church (Revelation 2:18\u201329). Christ commends its love and service but says it tolerates \u201cthe woman Jezebel\u201d who leads his servants astray (2:20). Lydia, the seller of purple whom Paul met at Philippi, was from this city (Acts 16:14).',
    refs: [ref('Revelation 2:18', 'Rev', 2, 18),ref('Revelation 2:20', 'Rev', 2, 20),ref('Acts 16:14', 'Acts', 16, 14)],
    rule: {
      a30: ['rome', 'Rome (the province of Asia)'],
      a135: ['rome', 'Rome (the province of Asia)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey'],
    },
  },
  {
    id: 'sardis', name: 'Sardis', modern: 'Sart, near Salihli, Turkey', lat: 38.49, lon: 28.04, church: true,
    aliases: ['Sardis'],
    note: 'The fifth church (Revelation 3:1\u20136). Christ says, \u201cyou have a reputation of being alive, but you are dead.\u201d Sardis had been the capital of Lydia, until Cyrus of Persia took it about 547 BC.',
    refs: [ref('Revelation 3:1', 'Rev', 3, 1)],
    rule: {
      b580: ['other', 'Lydia (Sardis was its capital)'],
      b500: ['persia', 'Persia (taken by Cyrus about 547 BC)'],
      a30: ['rome', 'Rome (the province of Asia)'],
      a135: ['rome', 'Rome (the province of Asia)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey'],
    },
  },
  {
    id: 'philadelphia', name: 'Philadelphia', modern: 'Alaşehir, Turkey', lat: 38.35, lon: 28.52, church: true,
    aliases: ['Philadelphia'],
    note: 'The sixth church (Revelation 3:7\u201313). Christ has nothing against it. He says, \u201cbehold, I have set before you an open door, which no one can shut\u201d (3:8), and that it has \u201ca little power\u201d but kept his word.',
    refs: [ref('Revelation 3:7', 'Rev', 3, 7),ref('Revelation 3:8', 'Rev', 3, 8)],
    rule: {
      a30: ['rome', 'Rome (the province of Asia)'],
      a135: ['rome', 'Rome (the province of Asia)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey'],
    },
  },
  {
    id: 'laodicea', name: 'Laodicea', modern: 'Near Denizli, Turkey', lat: 37.84, lon: 29.11, church: true,
    aliases: ['Laodicea'],
    note: 'The seventh church (Revelation 3:14\u201322). Christ says, \u201cyou are neither cold nor hot\u2026 because you are lukewarm\u201d (3:15\u201316), and then, \u201cBehold, I stand at the door and knock\u201d (3:20). Paul also wrote about this city (Colossians 4:13\u201316).',
    refs: [ref('Revelation 3:14', 'Rev', 3, 14),ref('Revelation 3:20', 'Rev', 3, 20),ref('Colossians 4:16', 'Col', 4, 16)],
    rule: {
      a30: ['rome', 'Rome (the province of Asia)'],
      a135: ['rome', 'Rome (the province of Asia)'],
      a1900: ['ottoman', 'Ottoman Empire'],
      now: ['modern', 'Turkey'],
    },
  },
]

export const placeById = (id: string) => PLACES.find((p) => p.id === id)

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const MATCHERS = PLACES.map((p) => ({ id: p.id, re: new RegExp('\\b(' + p.aliases.map(esc).join('|') + ')\\b') }))

/** The places on the map that a chart row names in its title, location or note. */
export function placesIn(...texts: (string | undefined)[]): string[] {
  const t = texts.filter(Boolean).join(' ')
  return MATCHERS.filter((m) => m.re.test(t)).map((m) => m.id)
}
