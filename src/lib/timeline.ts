// A hand-built chronology for studying Daniel. All years are BC and approximate: scholars
// differ by a year or two on several of these, so every date is shown with "about".

export type Lane = 'Judah' | 'Babylon' | 'Persia' | 'Greece' | 'Moments'

export type Ref = { label: string; hash: string }

export type TimelineEntry = {
  id: string
  lane: Lane
  name: string
  start: number // BC
  end?: number // BC; omitted for a single moment
  dates: string // as shown to the reader
  uncertain?: boolean // drawn dashed: dates or identity are disputed
  note: string
  refs: Ref[]
}

export const AXIS_START = 650
export const AXIS_END = 320

export const LANES: { id: Lane; title: string }[] = [
  { id: 'Judah', title: 'Kings of Judah' },
  { id: 'Babylon', title: 'Babylon' },
  { id: 'Persia', title: 'Persia and Media' },
  { id: 'Greece', title: 'Greece' },
  { id: 'Moments', title: 'Dated moments in Daniel and around it' },
]

const r = (label: string, abbr: string, chapter: number, verse: number): Ref => ({
  label,
  hash: `#${abbr}.${chapter}.${verse}`,
})

export const TIMELINE: TimelineEntry[] = [
  // ---- Judah ----
  {
    id: 'jehoiakim',
    lane: 'Judah',
    name: 'Jehoiakim',
    start: 609,
    end: 598,
    dates: 'about 609–598 BC',
    note:
      'Put on the throne by Pharaoh Necho. Daniel 1:1 dates Nebuchadnezzar\'s first move on Jerusalem to his "third year" (about 606–605 BC). Jeremiah 25:1 calls the same year his fourth; the difference is usually explained by different ways of counting a king\'s first year.',
    refs: [r('Daniel 1:1', 'Dan', 1, 1), r('Jeremiah 25:1', 'Jer', 25, 1), r('2 Kings 24:1', '2Kgs', 24, 1)],
  },
  {
    id: 'jehoiachin',
    lane: 'Judah',
    name: 'Jehoiachin',
    start: 598,
    end: 597,
    dates: 'about 598–597 BC (three months)',
    note: 'Reigned only a few months before Nebuchadnezzar took him and many leaders to Babylon in 597 BC. Not named in Daniel.',
    refs: [r('2 Kings 24:8', '2Kgs', 24, 8), r('2 Kings 25:27', '2Kgs', 25, 27)],
  },
  {
    id: 'zedekiah',
    lane: 'Judah',
    name: 'Zedekiah',
    start: 597,
    end: 586,
    dates: 'about 597–586 BC',
    note: 'The last king of Judah. He rebelled against Babylon, and Jerusalem fell in his eleventh year. Not named in Daniel.',
    refs: [r('2 Kings 24:17', '2Kgs', 24, 17), r('Jeremiah 52:1', 'Jer', 52, 1)],
  },

  // ---- Babylon ----
  {
    id: 'nebuchadnezzar',
    lane: 'Babylon',
    name: 'Nebuchadnezzar II',
    start: 605,
    end: 562,
    dates: 'about 605–562 BC',
    note:
      'Daniel 1–4 take place in his reign. He defeated Egypt at Carchemish in 605 BC and moved on Judah. His dream of the statue comes in his "second year" (Daniel 2:1), about 603 BC.',
    refs: [
      r('Daniel 1:1', 'Dan', 1, 1),
      r('Daniel 2:1', 'Dan', 2, 1),
      r('Daniel 3:1', 'Dan', 3, 1),
      r('Daniel 4:1', 'Dan', 4, 1),
    ],
  },
  {
    id: 'nabonidus',
    lane: 'Babylon',
    name: 'Nabonidus',
    start: 556,
    end: 539,
    dates: 'about 556–539 BC',
    note:
      'The last king of Babylon. He spent years away from the city and left his son Belshazzar in charge, which is often noted as a reason Belshazzar can offer only "third" place in the kingdom (Daniel 5:16). Nabonidus is not named in Daniel.',
    refs: [r('Daniel 5:16', 'Dan', 5, 16)],
  },
  {
    id: 'belshazzar',
    lane: 'Babylon',
    name: 'Belshazzar',
    start: 553,
    end: 539,
    dates: 'about 553–539 BC (co-ruler; dates uncertain)',
    uncertain: true,
    note:
      'Son of Nabonidus, ruling Babylon as co-regent (his start is often placed around 553 BC). Daniel 7 is dated to his first year and Daniel 8 to his third. He is killed the night Babylon falls (Daniel 5:30).',
    refs: [
      r('Daniel 5:1', 'Dan', 5, 1),
      r('Daniel 7:1', 'Dan', 7, 1),
      r('Daniel 8:1', 'Dan', 8, 1),
      r('Daniel 5:30', 'Dan', 5, 30),
    ],
  },

  // ---- Persia and Media ----
  {
    id: 'cyrus',
    lane: 'Persia',
    name: 'Cyrus',
    start: 559,
    end: 530,
    dates: 'about 559–530 BC (over Babylon from 539)',
    note:
      'King of Persia, who took Babylon in 539 BC. Daniel 1:21 says Daniel lasted until Cyrus\'s first year (about 539–538). Daniel 10:1 is dated to his third year, about 536 BC. In Ezra 1:1 his first-year decree lets the exiles go home.',
    refs: [r('Daniel 1:21', 'Dan', 1, 21), r('Daniel 6:28', 'Dan', 6, 28), r('Daniel 10:1', 'Dan', 10, 1), r('Ezra 1:1', 'Ezra', 1, 1)],
  },
  {
    id: 'darius-mede',
    lane: 'Persia',
    name: 'Darius the Mede',
    start: 539,
    end: 537,
    dates: 'from about 539 BC (length of reign unknown)',
    uncertain: true,
    note:
      'Receives the kingdom when Babylon falls (Daniel 5:31); the lions\' den is in his reign (chapter 6), and Daniel 9:1 and 11:1 are dated to his first year. Who he was is disputed. Proposals include Gubaru or Gobryas (a governor under Cyrus), Cyaxares II, or another name for Cyrus himself. There are no agreed dates, so the bar is only a rough placement.',
    refs: [r('Daniel 5:31', 'Dan', 5, 31), r('Daniel 6:1', 'Dan', 6, 1), r('Daniel 9:1', 'Dan', 9, 1), r('Daniel 11:1', 'Dan', 11, 1)],
  },
  {
    id: 'persian-kings',
    lane: 'Persia',
    name: 'Persian kings after Cyrus',
    start: 530,
    end: 465,
    dates: 'about 530–465 BC',
    note:
      'Daniel 11:2 speaks of three more kings in Persia and a fourth who is much richer. Readers differ on who is meant; one common view runs from Cambyses (530–522) and Darius I (522–486) to Xerxes I (486–465).',
    refs: [r('Daniel 11:2', 'Dan', 11, 2)],
  },

  // ---- Greece ----
  {
    id: 'alexander',
    lane: 'Greece',
    name: 'Alexander the Great',
    start: 336,
    end: 323,
    dates: 'about 336–323 BC',
    note:
      'Daniel 8:21 names Greece as the goat\'s kingdom, and many readers connect the "great horn" and the "mighty king" of Daniel 11:3 with Alexander.',
    refs: [r('Daniel 8:21', 'Dan', 8, 21), r('Daniel 11:3', 'Dan', 11, 3)],
  },

  // ---- Dated moments ----
  {
    id: 'm-605',
    lane: 'Moments',
    name: 'Daniel taken to Babylon',
    start: 605,
    dates: 'about 605 BC',
    note: 'The first deportation, in the third year of Jehoiakim, after Babylon defeated Egypt at Carchemish.',
    refs: [r('Daniel 1:1', 'Dan', 1, 1), r('Daniel 1:3', 'Dan', 1, 3), r('Jeremiah 46:2', 'Jer', 46, 2)],
  },
  {
    id: 'm-603',
    lane: 'Moments',
    name: "Nebuchadnezzar's dream",
    start: 603,
    dates: 'about 603 BC (his second year)',
    note: 'The dream of the great statue.',
    refs: [r('Daniel 2:1', 'Dan', 2, 1)],
  },
  {
    id: 'm-597',
    lane: 'Moments',
    name: 'Second deportation',
    start: 597,
    dates: 'about 597 BC',
    note: 'Jehoiachin and the leading people, among them Ezekiel, are taken to Babylon.',
    refs: [r('2 Kings 24:12', '2Kgs', 24, 12), r('Ezekiel 1:2', 'Ezek', 1, 2)],
  },
  {
    id: 'm-586',
    lane: 'Moments',
    name: 'Jerusalem and the temple destroyed',
    start: 586,
    dates: 'about 586 BC (some date it 587)',
    note: 'The third deportation. Sources differ by a year on the date.',
    refs: [r('2 Kings 25:8', '2Kgs', 25, 8), r('Jeremiah 52:12', 'Jer', 52, 12)],
  },
  {
    id: 'm-553',
    lane: 'Moments',
    name: 'Vision of the four beasts',
    start: 553,
    dates: 'about 553 BC (first year of Belshazzar)',
    uncertain: true,
    note: 'The date depends on when Belshazzar\'s co-rule began.',
    refs: [r('Daniel 7:1', 'Dan', 7, 1)],
  },
  {
    id: 'm-551',
    lane: 'Moments',
    name: 'Vision of the ram and goat',
    start: 551,
    dates: 'about 551 BC (third year of Belshazzar)',
    uncertain: true,
    note: 'The date depends on when Belshazzar\'s co-rule began.',
    refs: [r('Daniel 8:1', 'Dan', 8, 1)],
  },
  {
    id: 'm-539',
    lane: 'Moments',
    name: 'Babylon falls',
    start: 539,
    dates: 'October 539 BC',
    note: 'The writing on the wall, and the kingdom passes to Darius the Mede.',
    refs: [r('Daniel 5:30', 'Dan', 5, 30), r('Daniel 5:31', 'Dan', 5, 31)],
  },
  {
    id: 'm-538',
    lane: 'Moments',
    name: "Daniel's prayer and the seventy weeks",
    start: 538,
    dates: 'about 539–538 BC (first year of Darius)',
    uncertain: true,
    note: 'Daniel reads that the desolation of Jerusalem was to last seventy years (Daniel 9:2).',
    refs: [r('Daniel 9:1', 'Dan', 9, 1), r('Daniel 9:2', 'Dan', 9, 2)],
  },
  {
    id: 'm-538b',
    lane: 'Moments',
    name: "Cyrus's decree to return",
    start: 538,
    dates: 'about 538 BC (first year of Cyrus)',
    note: 'Cyrus lets the exiles go back to Jerusalem.',
    refs: [r('Ezra 1:1', 'Ezra', 1, 1), r('Daniel 1:21', 'Dan', 1, 21)],
  },
  {
    id: 'm-536',
    lane: 'Moments',
    name: 'The last vision',
    start: 536,
    dates: 'about 536 BC (third year of Cyrus)',
    note: 'The long message of Daniel 10–12 is given.',
    refs: [r('Daniel 10:1', 'Dan', 10, 1)],
  },
]

/** Names in Daniel's text that open the timeline, mapped to the entry they open. */
export const NAME_LINKS: Record<string, string> = {
  Nebuchadnezzar: 'nebuchadnezzar',
  Belshazzar: 'belshazzar',
  Darius: 'darius-mede',
  Cyrus: 'cyrus',
  Jehoiakim: 'jehoiakim',
}
