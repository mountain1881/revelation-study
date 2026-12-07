// Hand-built chronologies for study. Years are signed: negative is BC, positive is AD.
// Every date is approximate. Scholars differ, and the ones that differ most are flagged
// "uncertain" and drawn with a dashed pattern.

export type Ref = { label: string; hash: string }

export type TimelineEntry = {
  id: string
  lane: string
  name: string
  start: number
  end?: number // omitted for a single moment
  dates: string // as shown to the reader
  uncertain?: boolean
  note: string
  refs: Ref[]
  books?: string[] // abbreviations; the row is marked whenever you read any chapter of these
}

export type Chart = {
  id: string
  tab: string
  title: string
  intro: string
  axis: { start: number; end: number; ticks: { year: number; label: string }[] }
  lanes: { id: string; title: string }[]
  entries: TimelineEntry[]
}

const r = (label: string, abbr: string, chapter: number, verse: number): Ref => ({
  label,
  hash: `#${abbr}.${chapter}.${verse}`,
})

// ---------------------------------------------------------------------------------------
// Exile and Persia (Daniel)
// ---------------------------------------------------------------------------------------

const exile: Chart = {
  id: 'exile',
  tab: 'Daniel and the exile',
  title: 'Daniel and the exile',
  intro: 'Dates are BC and approximate; scholars differ by a year or two. Rows for the chapters you are reading are marked.',
  axis: {
    start: -650,
    end: -320,
    ticks: [
      { year: -600, label: '600 BC' },
      { year: -550, label: '550' },
      { year: -500, label: '500' },
      { year: -450, label: '450' },
      { year: -400, label: '400' },
      { year: -350, label: '350' },
    ],
  },
  lanes: [
    { id: 'Judah', title: 'Kings of Judah' },
    { id: 'Babylon', title: 'Babylon' },
    { id: 'Persia', title: 'Persia and Media' },
    { id: 'Greece', title: 'Greece' },
    { id: 'Moments', title: 'Dated moments in Daniel and around it' },
  ],
  entries: [
    {
      id: 'jehoiakim',
      lane: 'Judah',
      name: 'Jehoiakim',
      start: -609,
      end: -598,
      dates: 'about 609–598 BC',
      note:
        'Put on the throne by Pharaoh Necho. Daniel 1:1 dates Nebuchadnezzar\'s first move on Jerusalem to his "third year" (about 606–605 BC). Jeremiah 25:1 calls the same year his fourth; the difference is usually explained by different ways of counting a king\'s first year.',
      refs: [r('Daniel 1:1', 'Dan', 1, 1), r('Jeremiah 25:1', 'Jer', 25, 1), r('2 Kings 24:1', '2Kgs', 24, 1)],
    },
    {
      id: 'jehoiachin',
      lane: 'Judah',
      name: 'Jehoiachin',
      start: -598,
      end: -597,
      dates: 'about 598–597 BC (three months)',
      note: 'Reigned only a few months before Nebuchadnezzar took him and many leaders to Babylon in 597 BC. Not named in Daniel.',
      refs: [r('2 Kings 24:8', '2Kgs', 24, 8), r('2 Kings 25:27', '2Kgs', 25, 27)],
    },
    {
      id: 'zedekiah',
      lane: 'Judah',
      name: 'Zedekiah',
      start: -597,
      end: -586,
      dates: 'about 597–586 BC',
      note: 'The last king of Judah. He rebelled against Babylon, and Jerusalem fell in his eleventh year. Not named in Daniel.',
      refs: [r('2 Kings 24:17', '2Kgs', 24, 17), r('Jeremiah 52:1', 'Jer', 52, 1)],
    },
    {
      id: 'nebuchadnezzar',
      lane: 'Babylon',
      name: 'Nebuchadnezzar II',
      start: -605,
      end: -562,
      dates: 'about 605–562 BC',
      note:
        'Daniel 1–4 take place in his reign. He defeated Egypt at Carchemish in 605 BC and moved on Judah. His dream of the statue comes in his "second year" (Daniel 2:1), about 603 BC.',
      refs: [r('Daniel 1:1', 'Dan', 1, 1), r('Daniel 2:1', 'Dan', 2, 1), r('Daniel 3:1', 'Dan', 3, 1), r('Daniel 4:1', 'Dan', 4, 1)],
    },
    {
      id: 'nabonidus',
      lane: 'Babylon',
      name: 'Nabonidus',
      start: -556,
      end: -539,
      dates: 'about 556–539 BC',
      note:
        'The last king of Babylon. He spent years away from the city and left his son Belshazzar in charge, which is often noted as a reason Belshazzar can offer only "third" place in the kingdom (Daniel 5:16). Nabonidus is not named in Daniel.',
      refs: [r('Daniel 5:16', 'Dan', 5, 16)],
    },
    {
      id: 'belshazzar',
      lane: 'Babylon',
      name: 'Belshazzar',
      start: -553,
      end: -539,
      dates: 'about 553–539 BC (co-ruler; dates uncertain)',
      uncertain: true,
      note:
        'Son of Nabonidus, ruling Babylon as co-regent (his start is often placed around 553 BC). Daniel 7 is dated to his first year and Daniel 8 to his third. He is killed the night Babylon falls (Daniel 5:30).',
      refs: [r('Daniel 5:1', 'Dan', 5, 1), r('Daniel 7:1', 'Dan', 7, 1), r('Daniel 8:1', 'Dan', 8, 1), r('Daniel 5:30', 'Dan', 5, 30)],
    },
    {
      id: 'cyrus',
      lane: 'Persia',
      name: 'Cyrus',
      start: -559,
      end: -530,
      dates: 'about 559–530 BC (over Babylon from 539)',
      note:
        'King of Persia, who took Babylon in 539 BC. Daniel 1:21 says Daniel lasted until Cyrus\'s first year (about 539–538). Daniel 10:1 is dated to his third year, about 536 BC. In Ezra 1:1 his first-year decree lets the exiles go home.',
      refs: [r('Daniel 1:21', 'Dan', 1, 21), r('Daniel 6:28', 'Dan', 6, 28), r('Daniel 10:1', 'Dan', 10, 1), r('Ezra 1:1', 'Ezra', 1, 1)],
    },
    {
      id: 'darius-mede',
      lane: 'Persia',
      name: 'Darius the Mede',
      start: -539,
      end: -537,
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
      start: -530,
      end: -465,
      dates: 'about 530–465 BC',
      note:
        'Daniel 11:2 speaks of three more kings in Persia and a fourth who is much richer. Readers differ on who is meant; one common view runs from Cambyses (530–522) and Darius I (522–486) to Xerxes I (486–465).',
      refs: [r('Daniel 11:2', 'Dan', 11, 2)],
    },
    {
      id: 'alexander',
      lane: 'Greece',
      name: 'Alexander the Great',
      start: -336,
      end: -323,
      dates: 'about 336–323 BC',
      note: 'Daniel 8:21 names Greece as the goat\'s kingdom, and many readers connect the "great horn" and the "mighty king" of Daniel 11:3 with Alexander.',
      refs: [r('Daniel 8:21', 'Dan', 8, 21), r('Daniel 11:3', 'Dan', 11, 3)],
    },
    {
      id: 'm-605',
      lane: 'Moments',
      name: 'Daniel taken to Babylon',
      start: -605,
      dates: 'about 605 BC',
      note: 'The first deportation, in the third year of Jehoiakim, after Babylon defeated Egypt at Carchemish.',
      refs: [r('Daniel 1:1', 'Dan', 1, 1), r('Daniel 1:3', 'Dan', 1, 3), r('Jeremiah 46:2', 'Jer', 46, 2)],
    },
    {
      id: 'm-603',
      lane: 'Moments',
      name: "Nebuchadnezzar's dream",
      start: -603,
      dates: 'about 603 BC (his second year)',
      note: 'The dream of the great statue.',
      refs: [r('Daniel 2:1', 'Dan', 2, 1)],
    },
    {
      id: 'm-597',
      lane: 'Moments',
      name: 'Second deportation',
      start: -597,
      dates: 'about 597 BC',
      note: 'Jehoiachin and the leading people, among them Ezekiel, are taken to Babylon.',
      refs: [r('2 Kings 24:12', '2Kgs', 24, 12), r('Ezekiel 1:2', 'Ezek', 1, 2)],
    },
    {
      id: 'm-586',
      lane: 'Moments',
      name: 'Jerusalem and the temple destroyed',
      start: -586,
      dates: 'about 586 BC (some date it 587)',
      note: 'The third deportation. Sources differ by a year on the date.',
      refs: [r('2 Kings 25:8', '2Kgs', 25, 8), r('Jeremiah 52:12', 'Jer', 52, 12)],
    },
    {
      id: 'm-553',
      lane: 'Moments',
      name: 'Vision of the four beasts',
      start: -553,
      dates: 'about 553 BC (first year of Belshazzar)',
      uncertain: true,
      note: "The date depends on when Belshazzar's co-rule began.",
      refs: [r('Daniel 7:1', 'Dan', 7, 1)],
    },
    {
      id: 'm-551',
      lane: 'Moments',
      name: 'Vision of the ram and goat',
      start: -551,
      dates: 'about 551 BC (third year of Belshazzar)',
      uncertain: true,
      note: "The date depends on when Belshazzar's co-rule began.",
      refs: [r('Daniel 8:1', 'Dan', 8, 1)],
    },
    {
      id: 'm-539',
      lane: 'Moments',
      name: 'Babylon falls',
      start: -539,
      dates: 'October 539 BC',
      note: 'The writing on the wall, and the kingdom passes to Darius the Mede.',
      refs: [r('Daniel 5:30', 'Dan', 5, 30), r('Daniel 5:31', 'Dan', 5, 31)],
    },
    {
      id: 'm-538',
      lane: 'Moments',
      name: "Daniel's prayer and the seventy weeks",
      start: -538,
      dates: 'about 539–538 BC (first year of Darius)',
      uncertain: true,
      note: 'Daniel reads that the desolation of Jerusalem was to last seventy years (Daniel 9:2).',
      refs: [r('Daniel 9:1', 'Dan', 9, 1), r('Daniel 9:2', 'Dan', 9, 2)],
    },
    {
      id: 'm-538b',
      lane: 'Moments',
      name: "Cyrus's decree to return",
      start: -538,
      dates: 'about 538 BC (first year of Cyrus)',
      note: 'Cyrus lets the exiles go back to Jerusalem.',
      refs: [r('Ezra 1:1', 'Ezra', 1, 1), r('Daniel 1:21', 'Dan', 1, 21)],
    },
    {
      id: 'm-536',
      lane: 'Moments',
      name: 'The last vision',
      start: -536,
      dates: 'about 536 BC (third year of Cyrus)',
      note: 'The long message of Daniel 10–12 is given.',
      refs: [r('Daniel 10:1', 'Dan', 10, 1)],
    },
  ],
}

// ---------------------------------------------------------------------------------------
// The New Testament world
// ---------------------------------------------------------------------------------------

const nt: Chart = {
  id: 'nt',
  tab: 'New Testament',
  title: 'The New Testament world',
  intro:
    'Dates are AD unless marked and approximate. The dates of the books are debated, so those rows are drawn dashed and show the usual traditional range. Rows for the book you are reading are marked.',
  axis: {
    start: -40,
    end: 110,
    ticks: [
      { year: -40, label: '40 BC' },
      { year: -20, label: '20' },
      { year: 1, label: 'AD 1' },
      { year: 20, label: '20' },
      { year: 40, label: '40' },
      { year: 60, label: '60' },
      { year: 80, label: '80' },
      { year: 100, label: '100' },
    ],
  },
  lanes: [
    { id: 'Rome', title: 'Roman emperors' },
    { id: 'Judea', title: 'Rulers in the land' },
    { id: 'Church', title: 'Jesus and the early church' },
    { id: 'Books', title: 'When the books were written (debated)' },
  ],
  entries: [
    // ---- Rome ----
    {
      id: 'augustus',
      lane: 'Rome',
      name: 'Augustus',
      start: -27,
      end: 14,
      dates: '27 BC – AD 14',
      note: 'Luke 2:1 begins the birth of Jesus with his decree that all the world be registered.',
      refs: [r('Luke 2:1', 'Luke', 2, 1)],
    },
    {
      id: 'tiberius',
      lane: 'Rome',
      name: 'Tiberius',
      start: 14,
      end: 37,
      dates: 'AD 14–37',
      note: 'Luke 3:1 dates the start of John the Baptist\'s ministry to the fifteenth year of Tiberius, about AD 28–29.',
      refs: [r('Luke 3:1', 'Luke', 3, 1)],
    },
    {
      id: 'caligula',
      lane: 'Rome',
      name: 'Caligula',
      start: 37,
      end: 41,
      dates: 'AD 37–41',
      note: 'Not named in the New Testament.',
      refs: [],
    },
    {
      id: 'claudius',
      lane: 'Rome',
      name: 'Claudius',
      start: 41,
      end: 54,
      dates: 'AD 41–54',
      note: 'Acts 11:28 places a great famine in his reign, and Acts 18:2 says he ordered the Jews out of Rome.',
      refs: [r('Acts 11:28', 'Acts', 11, 28), r('Acts 18:2', 'Acts', 18, 2)],
    },
    {
      id: 'nero',
      lane: 'Rome',
      name: 'Nero',
      start: 54,
      end: 68,
      dates: 'AD 54–68',
      note:
        'Not named in the New Testament, but Paul\'s appeal to Caesar (Acts 25:11) went to him. By early tradition, Peter and Paul died during his persecution of Christians.',
      refs: [r('Acts 25:11', 'Acts', 25, 11)],
    },
    {
      id: 'four-emperors',
      lane: 'Rome',
      name: 'Galba, Otho, Vitellius',
      start: 68,
      end: 69,
      dates: 'AD 68–69 (the year of four emperors)',
      note: 'A year of civil war after Nero died. Not named in the New Testament.',
      refs: [],
    },
    {
      id: 'vespasian',
      lane: 'Rome',
      name: 'Vespasian and Titus',
      start: 69,
      end: 81,
      dates: 'AD 69–81',
      note: 'Titus led the army that took Jerusalem in AD 70, during his father Vespasian\'s reign.',
      refs: [r('Luke 21:20', 'Luke', 21, 20)],
    },
    {
      id: 'domitian',
      lane: 'Rome',
      name: 'Domitian',
      start: 81,
      end: 96,
      dates: 'AD 81–96',
      note: 'The emperor under whom early Christian writers place the book of Revelation, when John was on Patmos.',
      refs: [r('Revelation 1:9', 'Rev', 1, 9)],
    },

    // ---- Judea ----
    {
      id: 'herod-great',
      lane: 'Judea',
      name: 'Herod the Great',
      start: -37,
      end: -4,
      dates: '37–4 BC',
      note: 'King of Judea when Jesus was born. Since he died in 4 BC by the usual count, Jesus was born before that.',
      refs: [r('Matthew 2:1', 'Matt', 2, 1), r('Luke 1:5', 'Luke', 1, 5)],
    },
    {
      id: 'herod-antipas',
      lane: 'Judea',
      name: 'Herod Antipas',
      start: -4,
      end: 39,
      dates: '4 BC – AD 39 (ruler of Galilee)',
      note: 'Son of Herod the Great. He had John the Baptist killed (Mark 6:17–29), and Jesus stood before him on the day of the crucifixion (Luke 23:7–11).',
      refs: [r('Mark 6:17', 'Mark', 6, 17), r('Luke 3:1', 'Luke', 3, 1), r('Luke 23:7', 'Luke', 23, 7)],
    },
    {
      id: 'pilate',
      lane: 'Judea',
      name: 'Pontius Pilate',
      start: 26,
      end: 36,
      dates: 'AD 26–36 (governor of Judea)',
      note: 'The Roman governor who sentenced Jesus.',
      refs: [r('Luke 3:1', 'Luke', 3, 1), r('John 18:29', 'John', 18, 29), r('Matthew 27:2', 'Matt', 27, 2)],
    },
    {
      id: 'agrippa-1',
      lane: 'Judea',
      name: 'Herod Agrippa I',
      start: 37,
      end: 44,
      dates: 'about AD 37–44',
      note: 'The "Herod" of Acts 12. He had James the brother of John killed, imprisoned Peter, and died suddenly (Acts 12:1–23).',
      refs: [r('Acts 12:1', 'Acts', 12, 1), r('Acts 12:23', 'Acts', 12, 23)],
    },
    {
      id: 'felix',
      lane: 'Judea',
      name: 'Felix',
      start: 52,
      end: 59,
      dates: 'about AD 52–59 (sources vary)',
      uncertain: true,
      note: 'Governor of Judea who held Paul for two years (Acts 24:27). Sources give his years differently, from about 52 to as late as 60.',
      refs: [r('Acts 23:24', 'Acts', 23, 24), r('Acts 24:27', 'Acts', 24, 27)],
    },
    {
      id: 'festus',
      lane: 'Judea',
      name: 'Festus',
      start: 59,
      end: 62,
      dates: 'about AD 59–62 (disputed)',
      uncertain: true,
      note: 'Succeeded Felix, and Paul appealed to Caesar before him. The date he took office is disputed; some scholars place it as late as the 60s.',
      refs: [r('Acts 25:1', 'Acts', 25, 1), r('Acts 25:11', 'Acts', 25, 11)],
    },
    {
      id: 'agrippa-2',
      lane: 'Judea',
      name: 'Herod Agrippa II',
      start: 50,
      end: 93,
      dates: 'from about AD 50 (end date uncertain)',
      uncertain: true,
      note: 'The "King Agrippa" before whom Paul spoke (Acts 25–26).',
      refs: [r('Acts 25:13', 'Acts', 25, 13), r('Acts 26:1', 'Acts', 26, 1)],
    },

    // ---- Church ----
    {
      id: 'c-birth',
      lane: 'Church',
      name: 'Birth of Jesus',
      start: -5,
      dates: 'about 6–4 BC',
      uncertain: true,
      note: 'Before the death of Herod the Great in 4 BC.',
      refs: [r('Matthew 2:1', 'Matt', 2, 1), r('Luke 2:1', 'Luke', 2, 1)],
    },
    {
      id: 'c-ministry',
      lane: 'Church',
      name: 'Jesus begins his ministry',
      start: 28,
      dates: 'about AD 27–29',
      uncertain: true,
      note: 'Luke 3:1 gives the fifteenth year of Tiberius, and Jesus was "about thirty years old" (Luke 3:23). The exact year depends on how the reign is counted.',
      refs: [r('Luke 3:1', 'Luke', 3, 1), r('Luke 3:23', 'Luke', 3, 23)],
    },
    {
      id: 'c-cross',
      lane: 'Church',
      name: 'Crucifixion and resurrection',
      start: 30,
      dates: 'AD 30 or 33 (debated)',
      uncertain: true,
      note: 'Under Pilate, at Passover. Most scholars choose AD 30 or AD 33. Pentecost follows fifty days later (Acts 2:1).',
      refs: [r('Luke 23:33', 'Luke', 23, 33), r('Acts 2:1', 'Acts', 2, 1)],
    },
    {
      id: 'c-paul-conv',
      lane: 'Church',
      name: "Paul's conversion",
      start: 34,
      dates: 'about AD 33–36',
      uncertain: true,
      note: 'On the road to Damascus. In Galatians 1:15–2:1 Paul counts years from it, which helps date his later life.',
      refs: [r('Acts 9:3', 'Acts', 9, 3), r('Galatians 1:15', 'Gal', 1, 15)],
    },
    {
      id: 'c-j1',
      lane: 'Church',
      name: "Paul's first journey",
      start: 46,
      end: 48,
      dates: 'about AD 46–48',
      uncertain: true,
      note: 'Cyprus and the cities of Galatia.',
      refs: [r('Acts 13:1', 'Acts', 13, 1)],
    },
    {
      id: 'c-council',
      lane: 'Church',
      name: 'Council at Jerusalem',
      start: 49,
      dates: 'about AD 49',
      uncertain: true,
      note: 'Whether non-Jewish believers must keep the law of Moses.',
      refs: [r('Acts 15:1', 'Acts', 15, 1), r('Galatians 2:1', 'Gal', 2, 1)],
    },
    {
      id: 'c-j2',
      lane: 'Church',
      name: "Paul's second journey",
      start: 49,
      end: 52,
      dates: 'about AD 49–52',
      uncertain: true,
      note: 'Macedonia, Athens, and a year and a half in Corinth.',
      refs: [r('Acts 15:36', 'Acts', 15, 36), r('Acts 18:11', 'Acts', 18, 11)],
    },
    {
      id: 'c-gallio',
      lane: 'Church',
      name: 'Paul before Gallio at Corinth',
      start: 52,
      dates: 'about AD 51–53 (sources vary)',
      uncertain: true,
      note: 'Gallio, governor of Achaia, is a rare fixed point from outside the Bible. His term is dated about 51–53, which anchors the rest of Paul\'s timeline.',
      refs: [r('Acts 18:12', 'Acts', 18, 12)],
    },
    {
      id: 'c-j3',
      lane: 'Church',
      name: "Paul's third journey",
      start: 53,
      end: 57,
      dates: 'about AD 53–57',
      uncertain: true,
      note: 'Mostly at Ephesus, then Macedonia and Greece.',
      refs: [r('Acts 18:23', 'Acts', 18, 23), r('Acts 19:10', 'Acts', 19, 10)],
    },
    {
      id: 'c-arrest',
      lane: 'Church',
      name: 'Paul arrested at Jerusalem',
      start: 57,
      dates: 'about AD 57',
      uncertain: true,
      note: 'He is held two years at Caesarea under Felix, then sent to Rome.',
      refs: [r('Acts 21:33', 'Acts', 21, 33)],
    },
    {
      id: 'c-rome',
      lane: 'Church',
      name: 'Paul under guard in Rome',
      start: 60,
      end: 62,
      dates: 'about AD 60–62',
      uncertain: true,
      note: 'Acts ends with Paul in Rome for two years.',
      refs: [r('Acts 28:30', 'Acts', 28, 30)],
    },
    {
      id: 'c-nero',
      lane: 'Church',
      name: 'Nero persecutes Christians',
      start: 64,
      dates: 'about AD 64',
      note: 'After the fire of Rome, according to the Roman historian Tacitus. Early tradition places the deaths of Peter and Paul around AD 64–68. Peter knew his death was near (2 Peter 1:14), and so did Paul (2 Timothy 4:6).',
      refs: [r('2 Peter 1:14', '2Pet', 1, 14), r('2 Timothy 4:6', '2Tim', 4, 6)],
    },
    {
      id: 'c-70',
      lane: 'Church',
      name: 'Jerusalem and the temple destroyed',
      start: 70,
      dates: 'AD 70',
      note: 'Rome crushes the Jewish revolt, as Jesus foretold.',
      refs: [r('Matthew 24:2', 'Matt', 24, 2), r('Luke 21:20', 'Luke', 21, 20)],
    },
    {
      id: 'c-patmos',
      lane: 'Church',
      name: 'John on Patmos',
      start: 95,
      dates: 'about AD 95 (some place it in the 60s)',
      uncertain: true,
      note: 'Most early writers put Revelation under Domitian, about AD 95–96. A minority view dates it to the time of Nero, about AD 64–68.',
      refs: [r('Revelation 1:9', 'Rev', 1, 9)],
    },

    // ---- Books ----
    {
      id: 'b-james',
      lane: 'Books',
      name: 'James',
      start: 45,
      end: 62,
      dates: 'about AD 45–62',
      uncertain: true,
      note: 'Dated very early by some and in the 60s by others.',
      refs: [r('James 1:1', 'Jas', 1, 1)],
      books: ['Jas'],
    },
    {
      id: 'b-gal',
      lane: 'Books',
      name: 'Galatians',
      start: 48,
      end: 55,
      dates: 'late 40s to mid 50s AD',
      uncertain: true,
      note: 'Among Paul\'s earliest letters. The date depends on which Jerusalem visit Galatians 2 describes.',
      refs: [r('Galatians 1:1', 'Gal', 1, 1)],
      books: ['Gal'],
    },
    {
      id: 'b-thess',
      lane: 'Books',
      name: '1–2 Thessalonians',
      start: 49,
      end: 52,
      dates: 'about AD 49–52',
      uncertain: true,
      note: 'Written from Corinth, on Paul\'s second journey.',
      refs: [r('1 Thessalonians 1:1', '1Thess', 1, 1), r('2 Thessalonians 1:1', '2Thess', 1, 1)],
      books: ['1Thess', '2Thess'],
    },
    {
      id: 'b-cor',
      lane: 'Books',
      name: '1–2 Corinthians',
      start: 53,
      end: 56,
      dates: 'about AD 53–56',
      uncertain: true,
      note: 'First Corinthians was written from Ephesus, and Second Corinthians a year or so later from Macedonia.',
      refs: [r('1 Corinthians 1:1', '1Cor', 1, 1), r('2 Corinthians 1:1', '2Cor', 1, 1)],
      books: ['1Cor', '2Cor'],
    },
    {
      id: 'b-rom',
      lane: 'Books',
      name: 'Romans',
      start: 56,
      end: 58,
      dates: 'about AD 57',
      note: 'Written near the end of the third journey.',
      refs: [r('Romans 1:1', 'Rom', 1, 1)],
      books: ['Rom'],
    },
    {
      id: 'b-prison',
      lane: 'Books',
      name: 'Ephesians, Philippians, Colossians, Philemon',
      start: 60,
      end: 62,
      dates: 'about AD 60–62',
      uncertain: true,
      note: 'Usually called the prison letters, written while Paul was under guard. Some place them earlier, during his time at Caesarea or Ephesus.',
      refs: [r('Ephesians 1:1', 'Eph', 1, 1), r('Philippians 1:1', 'Phil', 1, 1), r('Colossians 1:1', 'Col', 1, 1), r('Philemon 1:1', 'Phlm', 1, 1)],
      books: ['Eph', 'Phil', 'Col', 'Phlm'],
    },
    {
      id: 'b-mark',
      lane: 'Books',
      name: 'Mark',
      start: 55,
      end: 70,
      dates: 'about AD 55–70',
      uncertain: true,
      note: 'Many scholars place it around AD 70, and others earlier. It is usually seen as the first of the Gospels written.',
      refs: [r('Mark 1:1', 'Mark', 1, 1)],
      books: ['Mark'],
    },
    {
      id: 'b-matt',
      lane: 'Books',
      name: 'Matthew',
      start: 60,
      end: 85,
      dates: 'about AD 60–85',
      uncertain: true,
      note: 'Dated from the early 60s to the 80s, depending on whether it is thought to draw on Mark.',
      refs: [r('Matthew 1:1', 'Matt', 1, 1)],
      books: ['Matt'],
    },
    {
      id: 'b-luke',
      lane: 'Books',
      name: 'Luke and Acts',
      start: 60,
      end: 85,
      dates: 'about AD 60–85',
      uncertain: true,
      note: 'Acts ends with Paul in Rome about AD 62, which some take as the date of writing. Others place both books after AD 70.',
      refs: [r('Luke 1:1', 'Luke', 1, 1), r('Acts 1:1', 'Acts', 1, 1)],
      books: ['Luke', 'Acts'],
    },
    {
      id: 'b-heb',
      lane: 'Books',
      name: 'Hebrews',
      start: 60,
      end: 69,
      dates: 'about AD 60–69',
      uncertain: true,
      note: 'The author is unknown. Many place it before the temple fell in AD 70, since it speaks of the sacrifices in the present tense.',
      refs: [r('Hebrews 1:1', 'Heb', 1, 1)],
      books: ['Heb'],
    },
    {
      id: 'b-pastoral',
      lane: 'Books',
      name: '1 Timothy, Titus, 2 Timothy',
      start: 62,
      end: 67,
      dates: 'about AD 62–67 (traditional)',
      uncertain: true,
      note: 'On the traditional view, written by Paul near the end of his life. Many scholars date them later and doubt Paul wrote them.',
      refs: [r('1 Timothy 1:1', '1Tim', 1, 1), r('Titus 1:1', 'Titus', 1, 1), r('2 Timothy 1:1', '2Tim', 1, 1)],
      books: ['1Tim', 'Titus', '2Tim'],
    },
    {
      id: 'b-1pet',
      lane: 'Books',
      name: '1 Peter',
      start: 60,
      end: 65,
      dates: 'about AD 60–65',
      uncertain: true,
      note: 'Some who doubt Peter wrote it place it much later, around AD 85–90.',
      refs: [r('1 Peter 1:1', '1Pet', 1, 1)],
      books: ['1Pet'],
    },
    {
      id: 'b-2pet',
      lane: 'Books',
      name: '2 Peter',
      start: 64,
      end: 68,
      dates: 'about AD 64–68 (traditional)',
      uncertain: true,
      note:
        'Written by Peter shortly before his death (2 Peter 1:14), on the traditional view. Many scholars doubt Peter wrote it and place it as late as AD 80–90 or after. This is among the most debated dates in the New Testament.',
      refs: [r('2 Peter 1:1', '2Pet', 1, 1), r('2 Peter 1:14', '2Pet', 1, 14)],
      books: ['2Pet'],
    },
    {
      id: 'b-jude',
      lane: 'Books',
      name: 'Jude',
      start: 65,
      end: 80,
      dates: 'about AD 65–80',
      uncertain: true,
      note: 'Closely related to 2 Peter, and dated along with it.',
      refs: [r('Jude 1:1', 'Jude', 1, 1)],
      books: ['Jude'],
    },
    {
      id: 'b-john',
      lane: 'Books',
      name: 'John, 1–3 John',
      start: 85,
      end: 100,
      dates: 'about AD 85–100',
      uncertain: true,
      note: 'The Gospel and the three letters are usually dated late in the first century.',
      refs: [r('John 1:1', 'John', 1, 1), r('1 John 1:1', '1John', 1, 1)],
      books: ['John', '1John', '2John', '3John'],
    },
    {
      id: 'b-rev',
      lane: 'Books',
      name: 'Revelation',
      start: 95,
      dates: 'about AD 95 (some say 64–68)',
      uncertain: true,
      note: 'Most early writers date it to the reign of Domitian, about AD 95–96. A minority view places it before AD 70, in the time of Nero.',
      refs: [r('Revelation 1:1', 'Rev', 1, 1)],
      books: ['Rev'],
    },
  ],
}

export const CHARTS: Chart[] = [exile, nt]

/** Which chart opens first for the book you are reading. */
export function chartForBook(abbr: string, isNewTestament: boolean): string {
  const exileBooks = ['Dan', 'Jer', 'Ezek', '2Kgs', '2Chr', 'Ezra', 'Neh', 'Esth', 'Hag', 'Zech']
  if (exileBooks.includes(abbr)) return 'exile'
  return isNewTestament ? 'nt' : 'exile'
}

// ---------------------------------------------------------------------------------------
// Names in the text that open the timeline
// ---------------------------------------------------------------------------------------

export type Target = { chart: string; id: string }

export const NAME_PATTERN = /\b(Nebuchadnezzar|Belshazzar|Darius|Cyrus|Jehoiakim|Augustus|Tiberius|Claudius|Pilate|Herod|Felix|Festus|Agrippa|Gallio)\b/

/** What a name points to depends on where you are reading: there are several Herods. */
export function nameTarget(abbr: string, chapter: number, name: string): Target | null {
  const t = (chart: string, id: string): Target => ({ chart, id })
  if (abbr === 'Dan') {
    const map: Record<string, string> = {
      Nebuchadnezzar: 'nebuchadnezzar',
      Belshazzar: 'belshazzar',
      Darius: 'darius-mede',
      Cyrus: 'cyrus',
      Jehoiakim: 'jehoiakim',
    }
    return map[name] ? t('exile', map[name]) : null
  }
  switch (name) {
    case 'Augustus':
      return abbr === 'Luke' ? t('nt', 'augustus') : null
    case 'Tiberius':
      return abbr === 'Luke' ? t('nt', 'tiberius') : null
    case 'Claudius':
      // "Claudius Lysias" in Acts 23 is a Roman officer, not the emperor.
      return abbr === 'Acts' && (chapter === 11 || chapter === 18) ? t('nt', 'claudius') : null
    case 'Pilate':
      return t('nt', 'pilate')
    case 'Felix':
      return abbr === 'Acts' ? t('nt', 'felix') : null
    case 'Festus':
      return abbr === 'Acts' ? t('nt', 'festus') : null
    case 'Agrippa':
      return abbr === 'Acts' ? t('nt', 'agrippa-2') : null
    case 'Gallio':
      return abbr === 'Acts' ? t('nt', 'c-gallio') : null
    case 'Herod':
      if ((abbr === 'Matt' && chapter === 2) || (abbr === 'Luke' && chapter === 1)) return t('nt', 'herod-great')
      if (abbr === 'Acts' && chapter === 12) return t('nt', 'agrippa-1')
      if (abbr === 'Acts' && chapter === 23) return null
      return ['Matt', 'Mark', 'Luke', 'Acts'].includes(abbr) ? t('nt', 'herod-antipas') : null
    default:
      return null
  }
}
