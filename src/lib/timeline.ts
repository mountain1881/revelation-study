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
  undated?: boolean // shown in order only, with no bar
  where?: string // where to read it in the Bible, shown beside the dates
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

// ---------------------------------------------------------------------------------------
// Creation to the conquest
// ---------------------------------------------------------------------------------------

const origins: Chart = {
  id: 'origins',
  tab: 'Creation to the conquest',
  title: 'Creation to the conquest',
  intro:
    'Dates are BC and very approximate. Nothing before Abraham can be dated, so those rows show the order of events only. The Exodus has two main dates, and both are drawn; scholars are divided on which is right. Dashed means disputed.',
  axis: {
    start: -2200,
    end: -1100,
    ticks: [
      { year: -2200, label: '2200 BC' },
      { year: -2000, label: '2000' },
      { year: -1800, label: '1800' },
      { year: -1600, label: '1600' },
      { year: -1400, label: '1400' },
      { year: -1200, label: '1200' },
    ],
  },
  lanes: [
    { id: 'Before', title: 'Genesis 1–11: before Abraham (order only, no dates)' },
    { id: 'Patriarchs', title: 'Genesis 12–50: the patriarchs' },
    { id: 'Egypt', title: 'Genesis 46 – Exodus 12: Israel in Egypt (two views)' },
    { id: 'Exodus', title: 'Exodus – Joshua: the Exodus and conquest (two views)' },
    { id: 'Moses', title: 'Exodus – Deuteronomy: Moses (two views)' },
    { id: 'World', title: 'Leaders of the world around them' },
  ],
  entries: [
    {
      id: 'o-creation',
      lane: 'Before',
      name: 'Creation',
      start: 0,
      undated: true,
      dates: 'no agreed date',
      note:
        'The Bible gives no calendar date for creation. Genesis 5 and 11 list ages that some readers add up to reach a date, while others hold that the lists skip generations. The answers differ by thousands of years, so no date is shown.',
      refs: [r('Genesis 1:1', 'Gen', 1, 1), r('Genesis 2:4', 'Gen', 2, 4)],
      books: ['Gen'],
    },
    {
      id: 'o-fall',
      lane: 'Before',
      name: 'The fall',
      start: 0,
      undated: true,
      dates: 'no agreed date',
      note: 'Adam and Eve and the garden.',
      refs: [r('Genesis 3:1', 'Gen', 3, 1)],
    },
    {
      id: 'o-cain',
      lane: 'Before',
      name: 'Cain and Abel',
      start: 0,
      undated: true,
      dates: 'no agreed date',
      note: 'The first murder, and the line of Cain.',
      refs: [r('Genesis 4:1', 'Gen', 4, 1)],
    },
    {
      id: 'o-flood',
      lane: 'Before',
      name: 'The flood and Noah',
      start: 0,
      undated: true,
      dates: 'no agreed date',
      note: 'Readers differ on whether the flood was worldwide or regional, and on when it was, so no date is shown.',
      refs: [r('Genesis 6:5', 'Gen', 6, 5), r('Genesis 7:11', 'Gen', 7, 11)],
    },
    {
      id: 'o-nations',
      lane: 'Before',
      name: 'The table of nations',
      start: 0,
      undated: true,
      dates: 'no agreed date',
      note: 'The peoples descended from Noah\'s sons.',
      refs: [r('Genesis 10:1', 'Gen', 10, 1)],
    },
    {
      id: 'o-babel',
      lane: 'Before',
      name: 'Babel',
      start: 0,
      undated: true,
      dates: 'no agreed date',
      note: 'The scattering of the peoples.',
      refs: [r('Genesis 11:1', 'Gen', 11, 1)],
    },
    {
      id: 'o-shem',
      lane: 'Before',
      name: 'From Shem to Abram',
      start: 0,
      undated: true,
      dates: 'no agreed date',
      note: 'The genealogy that leads to Abram. This is where the story first connects to dated history.',
      refs: [r('Genesis 11:10', 'Gen', 11, 10), r('Genesis 11:27', 'Gen', 11, 27)],
    },
    {
      id: 'o-abraham',
      lane: 'Patriarchs',
      name: 'Abraham',
      start: -2000,
      end: -1825,
      dates: 'about 2000–1825 BC (very approximate)',
      uncertain: true,
      note:
        'The dates for all four patriarchs are very approximate. They follow the lifespans in Genesis (Abraham 175, Isaac 180, Jacob 147, Joseph 110) and the ages at which each son was born, placed in the early second millennium BC, where most scholars set them. Counting the biblical numbers strictly back from an early Exodus date would put Abraham about two centuries earlier.',
      refs: [r('Genesis 12:1', 'Gen', 12, 1), r('Genesis 25:7', 'Gen', 25, 7)],
    },
    {
      id: 'o-isaac',
      lane: 'Patriarchs',
      name: 'Isaac',
      start: -1900,
      end: -1720,
      dates: 'about 1900–1720 BC (very approximate)',
      uncertain: true,
      note: 'Born when Abraham was a hundred (Genesis 21:5), and he lived 180 years (Genesis 35:28).',
      refs: [r('Genesis 21:5', 'Gen', 21, 5), r('Genesis 35:28', 'Gen', 35, 28)],
    },
    {
      id: 'o-jacob',
      lane: 'Patriarchs',
      name: 'Jacob (Israel)',
      start: -1840,
      end: -1693,
      dates: 'about 1840–1693 BC (very approximate)',
      uncertain: true,
      note: 'Born when Isaac was sixty (Genesis 25:26). He was 130 when he stood before Pharaoh (Genesis 47:9), and he died in Egypt at 147.',
      refs: [r('Genesis 25:26', 'Gen', 25, 26), r('Genesis 47:9', 'Gen', 47, 9), r('Genesis 47:28', 'Gen', 47, 28)],
    },
    {
      id: 'o-joseph',
      lane: 'Patriarchs',
      name: 'Joseph',
      start: -1749,
      end: -1639,
      dates: 'about 1749–1639 BC (very approximate)',
      uncertain: true,
      note: 'Sold into Egypt at seventeen (Genesis 37:2), made ruler at thirty (Genesis 41:46), and he died at 110 (Genesis 50:26).',
      refs: [r('Genesis 37:2', 'Gen', 37, 2), r('Genesis 41:46', 'Gen', 41, 46), r('Genesis 50:26', 'Gen', 50, 26)],
    },
    {
      id: 'o-egypt-early',
      lane: 'Egypt',
      name: 'In Egypt: early-date view',
      start: -1876,
      end: -1446,
      dates: 'about 1876–1446 BC (430 years)',
      uncertain: true,
      note: 'Exodus 12:40 gives 430 years. Counted back from an Exodus in about 1446 BC, Jacob\'s family would have entered Egypt about 1876 BC.',
      refs: [r('Exodus 12:40', 'Exod', 12, 40), r('Genesis 46:3', 'Gen', 46, 3)],
    },
    {
      id: 'o-egypt-late',
      lane: 'Egypt',
      name: 'In Egypt: late-date view',
      start: -1690,
      end: -1260,
      dates: 'about 1690–1260 BC (if 430 years)',
      uncertain: true,
      note: 'Those who date the Exodus to about 1260 BC often read the 430 years more loosely, or count them differently.',
      refs: [r('Exodus 12:40', 'Exod', 12, 40), r('Exodus 1:11', 'Exod', 1, 11)],
    },
    {
      id: 'o-exodus-early',
      lane: 'Exodus',
      name: 'Exodus: early date',
      start: -1446,
      dates: 'about 1446 BC',
      uncertain: true,
      note:
        'Counted from 1 Kings 6:1, which puts the Exodus 480 years before Solomon began the temple in his fourth year (about 966 BC). Supporters add that Jephthah speaks of 300 years of Israelite settlement in Judges 11:26. Critics point out that the sum depends on Solomon\'s exact dates and ignore "Rameses" in Exodus 1:11.',
      refs: [r('1 Kings 6:1', '1Kgs', 6, 1), r('Judges 11:26', 'Judg', 11, 26), r('Exodus 12:37', 'Exod', 12, 37)],
      books: ['Exod'],
    },
    {
      id: 'o-exodus-late',
      lane: 'Exodus',
      name: 'Exodus: late date',
      start: -1260,
      dates: 'about 1260 BC',
      uncertain: true,
      note:
        'Argued from Egyptian history and the city "Rameses" (Exodus 1:11), which points to the reign of Ramesses II, and from destruction layers at Canaanite cities in the 1200s. Critics note that the Merneptah Stele (about 1210 BC) already lists Israel in Canaan, which leaves little room after 1260.',
      refs: [r('Exodus 1:11', 'Exod', 1, 11)],
    },
    {
      id: 'o-wild-early',
      lane: 'Exodus',
      name: 'Wilderness: early view',
      start: -1446,
      end: -1406,
      dates: 'about 1446–1406 BC (40 years)',
      uncertain: true,
      note: 'Forty years from the Exodus to the crossing of the Jordan.',
      refs: [r('Numbers 14:33', 'Num', 14, 33), r('Deuteronomy 2:7', 'Deut', 2, 7)],
      books: ['Num', 'Deut'],
    },
    {
      id: 'o-wild-late',
      lane: 'Exodus',
      name: 'Wilderness: late view',
      start: -1260,
      end: -1220,
      dates: 'about 1260–1220 BC (40 years)',
      uncertain: true,
      note: 'The same forty years, on the later date.',
      refs: [r('Numbers 14:33', 'Num', 14, 33)],
    },
    {
      id: 'o-conq-early',
      lane: 'Exodus',
      name: 'Conquest begins: early view',
      start: -1406,
      dates: 'about 1406 BC',
      uncertain: true,
      note: 'Joshua leads Israel across the Jordan.',
      refs: [r('Joshua 1:1', 'Josh', 1, 1), r('Joshua 3:14', 'Josh', 3, 14)],
      books: ['Josh'],
    },
    {
      id: 'o-conq-late',
      lane: 'Exodus',
      name: 'Conquest begins: late view',
      start: -1220,
      dates: 'about 1220 BC',
      uncertain: true,
      note: 'The same crossing, on the later date.',
      refs: [r('Joshua 3:14', 'Josh', 3, 14)],
    },
    {
      id: 'o-merneptah',
      lane: 'Exodus',
      name: 'Merneptah Stele',
      start: -1210,
      dates: 'about 1210 BC',
      note: 'An Egyptian monument that names "Israel" among the peoples of Canaan. It is the earliest known mention of Israel outside the Bible, and it limits how late the Exodus can be.',
      refs: [],
    },
    {
      id: 'o-moses-early',
      lane: 'Moses',
      name: 'Moses: early-date view',
      start: -1526,
      end: -1406,
      dates: 'about 1526–1406 BC (120 years)',
      uncertain: true,
      note: 'Eighty at the Exodus (Exodus 7:7) and a hundred and twenty when he died on the edge of the land (Deuteronomy 34:7).',
      refs: [r('Exodus 7:7', 'Exod', 7, 7), r('Deuteronomy 34:7', 'Deut', 34, 7)],
    },
    {
      id: 'o-moses-late',
      lane: 'Moses',
      name: 'Moses: late-date view',
      start: -1340,
      end: -1220,
      dates: 'about 1340–1220 BC (120 years)',
      uncertain: true,
      note: 'The same lifespan, with the Exodus about 1260 BC.',
      refs: [r('Exodus 7:7', 'Exod', 7, 7), r('Deuteronomy 34:7', 'Deut', 34, 7)],
    },
    {
      id: 'w-hammurabi',
      lane: 'World',
      name: 'Hammurabi of Babylon',
      start: -1792,
      end: -1750,
      dates: 'about 1792–1750 BC',
      note: 'The Babylonian king known for his law code, who lived in the time usually given to the patriarchs. He is not named in the Bible.',
      refs: [],
    },
    {
      id: 'w-thutmose',
      lane: 'World',
      name: 'Thutmose III of Egypt',
      start: -1479,
      end: -1425,
      dates: 'about 1479–1425 BC',
      note: 'A great conqueror, reigning when the early-date view puts the Exodus. Some supporters of the early date point to him or to his successor Amenhotep II as the pharaoh involved. The Bible does not name the pharaoh.',
      refs: [],
    },
    {
      id: 'w-ramesses',
      lane: 'World',
      name: 'Ramesses II of Egypt',
      start: -1279,
      end: -1213,
      dates: 'about 1279–1213 BC',
      note: 'The long-reigning pharaoh most associated with the late-date view of the Exodus, since Exodus 1:11 names the store city Rameses. The Bible does not name the pharaoh.',
      refs: [r('Exodus 1:11', 'Exod', 1, 11)],
    },
  ],
}

// ---------------------------------------------------------------------------------------
// Judges and kings
// ---------------------------------------------------------------------------------------

const kings: Chart = {
  id: 'kings',
  tab: 'Judges and kings',
  title: 'Judges and kings',
  intro:
    'Dates are BC and approximate. Reigns of the divided kingdom follow the widely used chronology of Edwin Thiele; other scholars differ by a few years. The firmest dates come from Assyrian and Babylonian records, listed under "Fixed points". Dashed means disputed.',
  axis: {
    start: -1250,
    end: -580,
    ticks: [
      { year: -1200, label: '1200 BC' },
      { year: -1100, label: '1100' },
      { year: -1000, label: '1000' },
      { year: -900, label: '900' },
      { year: -800, label: '800' },
      { year: -700, label: '700' },
      { year: -600, label: '600' },
    ],
  },
  lanes: [
    { id: 'United', title: 'Judges and the united kingdom' },
    { id: 'Judah', title: 'Kings of Judah' },
    { id: 'Israel', title: 'Kings of Israel (the north)' },
    { id: 'Prophets', title: 'Prophets (approximate)' },
    { id: 'Fixed', title: 'Fixed points from outside records' },
  ],
  entries: [
    {
      id: 'k-judges',
      lane: 'United',
      name: 'The judges',
      start: -1250,
      end: -1050,
      dates: 'to about 1050 BC (starts about 1380 or 1200)',
      uncertain: true,
      note: 'The start depends on the Exodus date: about 1380 BC on the early view, about 1200 on the late one. The bar is cut off at the left edge of this chart. The period ends when Saul becomes king.',
      refs: [r('Judges 2:16', 'Judg', 2, 16), r('1 Samuel 8:5', '1Sam', 8, 5)],
      books: ['Judg', 'Ruth'],
    },
    {
      id: 'saul',
      lane: 'United',
      name: 'Saul',
      start: -1050,
      end: -1010,
      dates: 'about 1050–1010 BC',
      uncertain: true,
      note: 'The first king of Israel. His dates and David\'s are less exact than Solomon\'s, because the Bible does not say precisely when each reign began.',
      refs: [r('1 Samuel 10:1', '1Sam', 10, 1), r('1 Samuel 31:6', '1Sam', 31, 6)],
      books: ['1Sam'],
    },
    {
      id: 'david',
      lane: 'United',
      name: 'David',
      start: -1010,
      end: -970,
      dates: 'about 1010–970 BC (40 years)',
      uncertain: true,
      note: 'He reigned seven years at Hebron and thirty-three at Jerusalem (2 Samuel 5:4–5).',
      refs: [r('2 Samuel 5:4', '2Sam', 5, 4), r('1 Kings 2:11', '1Kgs', 2, 11)],
      books: ['2Sam', '1Chr'],
    },
    {
      id: 'solomon',
      lane: 'United',
      name: 'Solomon',
      start: -970,
      end: -931,
      dates: 'about 970–931 BC',
      note: 'He began the temple in his fourth year, about 966 BC (1 Kings 6:1). The kingdom split when he died.',
      refs: [r('1 Kings 6:1', '1Kgs', 6, 1), r('1 Kings 11:42', '1Kgs', 11, 42), r('2 Chronicles 9:30', '2Chr', 9, 30)],
    },
    {
      id: 'rehoboam',
      lane: 'Judah',
      name: 'Rehoboam',
      start: -931,
      end: -913,
      dates: 'about 931–913 BC',
      note: 'Solomon\'s son. The northern tribes broke away under Jeroboam. In his fifth year Shishak of Egypt attacked Jerusalem (1 Kings 14:25).',
      refs: [r('1 Kings 12:1', '1Kgs', 12, 1), r('1 Kings 14:21', '1Kgs', 14, 21)],
    },
    {
      id: 'asa',
      lane: 'Judah',
      name: 'Asa',
      start: -911,
      end: -870,
      dates: 'about 911–870 BC',
      note: 'A king who removed idols and relied on treaties in his later years.',
      refs: [r('1 Kings 15:9', '1Kgs', 15, 9)],
    },
    {
      id: 'jehoshaphat',
      lane: 'Judah',
      name: 'Jehoshaphat',
      start: -873,
      end: -848,
      dates: 'about 873–848 BC',
      note: 'Allied with Ahab of Israel, and shared rule with his son at the end.',
      refs: [r('1 Kings 22:41', '1Kgs', 22, 41), r('2 Chronicles 17:1', '2Chr', 17, 1)],
    },
    {
      id: 'uzziah',
      lane: 'Judah',
      name: 'Uzziah (Azariah)',
      start: -792,
      end: -740,
      dates: 'about 792–740 BC',
      note: 'A long and prosperous reign. Isaiah\'s call came "in the year that King Uzziah died" (Isaiah 6:1).',
      refs: [r('2 Kings 15:1', '2Kgs', 15, 1), r('2 Chronicles 26:1', '2Chr', 26, 1), r('Isaiah 6:1', 'Isa', 6, 1)],
    },
    {
      id: 'hezekiah',
      lane: 'Judah',
      name: 'Hezekiah',
      start: -715,
      end: -686,
      dates: 'about 715–686 BC',
      note: 'He faced the Assyrian invasion of 701 BC (2 Kings 18–19). The dates of his reign are among the most debated in the books of Kings.',
      refs: [r('2 Kings 18:1', '2Kgs', 18, 1), r('Isaiah 36:1', 'Isa', 36, 1)],
    },
    {
      id: 'manasseh',
      lane: 'Judah',
      name: 'Manasseh',
      start: -697,
      end: -642,
      dates: 'about 697–642 BC (shared rule at first)',
      note: 'The longest reign of any king of Judah, fifty-five years (2 Kings 21:1). He ruled with his father at the start.',
      refs: [r('2 Kings 21:1', '2Kgs', 21, 1), r('2 Chronicles 33:1', '2Chr', 33, 1)],
    },
    {
      id: 'josiah',
      lane: 'Judah',
      name: 'Josiah',
      start: -640,
      end: -609,
      dates: 'about 640–609 BC',
      note: 'A reforming king. The book of the law was found in his eighteenth year (2 Kings 22:3), about 622 BC. He was killed at Megiddo in 609.',
      refs: [r('2 Kings 22:1', '2Kgs', 22, 1), r('2 Chronicles 34:1', '2Chr', 34, 1)],
    },
    {
      id: 'jeroboam-1',
      lane: 'Israel',
      name: 'Jeroboam I',
      start: -931,
      end: -910,
      dates: 'about 931–910 BC',
      note: 'The first king of the northern kingdom, who set up golden calves at Bethel and Dan.',
      refs: [r('1 Kings 11:26', '1Kgs', 11, 26), r('1 Kings 12:28', '1Kgs', 12, 28)],
    },
    {
      id: 'ahab',
      lane: 'Israel',
      name: 'Ahab',
      start: -874,
      end: -853,
      dates: 'about 874–853 BC',
      note: 'Married Jezebel and clashed with Elijah. An Assyrian record names him at the battle of Qarqar in 853 BC, which is one of the fixed points in this chronology.',
      refs: [r('1 Kings 16:29', '1Kgs', 16, 29), r('1 Kings 22:37', '1Kgs', 22, 37)],
    },
    {
      id: 'jehu',
      lane: 'Israel',
      name: 'Jehu',
      start: -841,
      end: -814,
      dates: 'about 841–814 BC',
      note: 'Took the throne by killing the house of Ahab. An Assyrian monument shows him paying tribute to Shalmaneser III.',
      refs: [r('2 Kings 9:1', '2Kgs', 9, 1), r('2 Kings 10:36', '2Kgs', 10, 36)],
    },
    {
      id: 'jeroboam-2',
      lane: 'Israel',
      name: 'Jeroboam II',
      start: -793,
      end: -753,
      dates: 'about 793–753 BC',
      note: 'Israel\'s borders and wealth grew in his reign, the time of Amos, Hosea and Jonah.',
      refs: [r('2 Kings 14:23', '2Kgs', 14, 23), r('Amos 1:1', 'Amos', 1, 1)],
    },
    {
      id: 'p-samuel',
      lane: 'Prophets',
      name: 'Samuel',
      start: -1105,
      end: -1015,
      dates: 'about 1105–1015 BC',
      uncertain: true,
      note: 'The last judge, who anointed both Saul and David.',
      refs: [r('1 Samuel 3:20', '1Sam', 3, 20), r('1 Samuel 16:13', '1Sam', 16, 13)],
      books: ['1Sam'],
    },
    {
      id: 'p-elijah',
      lane: 'Prophets',
      name: 'Elijah and Elisha',
      start: -875,
      end: -800,
      dates: 'about 875–800 BC',
      uncertain: true,
      note: 'Elijah in the days of Ahab, and Elisha after him, into the reign of Jehu\'s family.',
      refs: [r('1 Kings 17:1', '1Kgs', 17, 1), r('2 Kings 2:9', '2Kgs', 2, 9)],
    },
    {
      id: 'p-jonah',
      lane: 'Prophets',
      name: 'Jonah',
      start: -780,
      end: -750,
      dates: 'about 780–750 BC',
      uncertain: true,
      note: 'Second Kings 14:25 places him in the time of Jeroboam II.',
      refs: [r('Jonah 1:1', 'Jonah', 1, 1), r('2 Kings 14:25', '2Kgs', 14, 25)],
      books: ['Jonah'],
    },
    {
      id: 'p-amos',
      lane: 'Prophets',
      name: 'Amos',
      start: -760,
      end: -750,
      dates: 'about 760–750 BC',
      uncertain: true,
      note: 'Dated in the days of Uzziah and Jeroboam II, "two years before the earthquake" (Amos 1:1).',
      refs: [r('Amos 1:1', 'Amos', 1, 1)],
      books: ['Amos'],
    },
    {
      id: 'p-hosea',
      lane: 'Prophets',
      name: 'Hosea',
      start: -755,
      end: -715,
      dates: 'about 755–715 BC',
      uncertain: true,
      note: 'His ministry ran from the days of Uzziah and Jeroboam II to Hezekiah, past the fall of Samaria.',
      refs: [r('Hosea 1:1', 'Hos', 1, 1)],
      books: ['Hos'],
    },
    {
      id: 'p-isaiah',
      lane: 'Prophets',
      name: 'Isaiah',
      start: -740,
      end: -700,
      dates: 'about 740–700 BC',
      uncertain: true,
      note: 'Called in the year Uzziah died (Isaiah 6:1), and active in Hezekiah\'s reign. The book names Cyrus long after (Isaiah 44:28); readers differ on how to explain that.',
      refs: [r('Isaiah 1:1', 'Isa', 1, 1), r('Isaiah 6:1', 'Isa', 6, 1)],
      books: ['Isa'],
    },
    {
      id: 'p-micah',
      lane: 'Prophets',
      name: 'Micah',
      start: -735,
      end: -700,
      dates: 'about 735–700 BC',
      uncertain: true,
      note: 'In the days of Jotham, Ahaz and Hezekiah (Micah 1:1).',
      refs: [r('Micah 1:1', 'Mic', 1, 1)],
      books: ['Mic'],
    },
    {
      id: 'p-nahum',
      lane: 'Prophets',
      name: 'Nahum',
      start: -660,
      end: -612,
      dates: 'about 660–612 BC',
      uncertain: true,
      note: 'Foretells the fall of Nineveh, which came in 612 BC. The book also looks back on the fall of Thebes (663 BC).',
      refs: [r('Nahum 1:1', 'Nah', 1, 1)],
      books: ['Nah'],
    },
    {
      id: 'p-zeph',
      lane: 'Prophets',
      name: 'Zephaniah',
      start: -640,
      end: -620,
      dates: 'about 640–620 BC',
      uncertain: true,
      note: 'In the days of Josiah (Zephaniah 1:1).',
      refs: [r('Zephaniah 1:1', 'Zeph', 1, 1)],
      books: ['Zeph'],
    },
    {
      id: 'p-hab',
      lane: 'Prophets',
      name: 'Habakkuk',
      start: -610,
      end: -598,
      dates: 'about 610–598 BC',
      uncertain: true,
      note: 'The book gives no date. It speaks of Babylon\'s rise, which fits the years around 605 BC.',
      refs: [r('Habakkuk 1:6', 'Hab', 1, 6)],
      books: ['Hab'],
    },
    {
      id: 'p-jer',
      lane: 'Prophets',
      name: 'Jeremiah',
      start: -627,
      end: -586,
      dates: 'about 627–586 BC and after',
      note: 'Called in the thirteenth year of Josiah (Jeremiah 1:2), about 627 BC, and active until and after the fall of Jerusalem.',
      refs: [r('Jeremiah 1:2', 'Jer', 1, 2)],
      books: ['Jer'],
    },
    {
      id: 'f-temple',
      lane: 'Fixed',
      name: 'Solomon begins the temple',
      start: -966,
      dates: 'about 966 BC (his fourth year)',
      uncertain: true,
      note: 'The date depends on when Solomon\'s reign began, and the Exodus date depends on it in turn.',
      refs: [r('1 Kings 6:1', '1Kgs', 6, 1)],
    },
    {
      id: 'f-split',
      lane: 'Fixed',
      name: 'The kingdom divides',
      start: -931,
      dates: 'about 931 BC',
      note: 'Rehoboam and Jeroboam. Thiele\'s chronology puts this at 931–930 BC.',
      refs: [r('1 Kings 12:16', '1Kgs', 12, 16)],
    },
    {
      id: 'f-shishak',
      lane: 'Fixed',
      name: 'Shishak attacks Jerusalem',
      start: -926,
      dates: 'about 926–925 BC',
      note: 'Shishak is the Egyptian pharaoh Shoshenq I, whose own record of the campaign survives.',
      refs: [r('1 Kings 14:25', '1Kgs', 14, 25), r('2 Chronicles 12:2', '2Chr', 12, 2)],
    },
    {
      id: 'f-qarqar',
      lane: 'Fixed',
      name: 'Battle of Qarqar',
      start: -853,
      dates: '853 BC',
      note: 'Assyrian records list "Ahab the Israelite" among the kings who faced Shalmaneser III. One of the firmest anchor dates for the whole period.',
      refs: [r('1 Kings 22:1', '1Kgs', 22, 1)],
    },
    {
      id: 'f-jehu',
      lane: 'Fixed',
      name: "Jehu pays Assyria's tribute",
      start: -841,
      dates: 'about 841 BC',
      note: 'Shown on the Black Obelisk of Shalmaneser III.',
      refs: [r('2 Kings 10:32', '2Kgs', 10, 32)],
    },
    {
      id: 'f-samaria',
      lane: 'Fixed',
      name: 'Samaria falls',
      start: -722,
      dates: 'about 722 BC (some say 723 or 721)',
      note: 'Assyria destroys the northern kingdom of Israel and deports its people.',
      refs: [r('2 Kings 17:6', '2Kgs', 17, 6), r('2 Kings 18:10', '2Kgs', 18, 10)],
    },
    {
      id: 'f-sennacherib',
      lane: 'Fixed',
      name: 'Sennacherib invades Judah',
      start: -701,
      dates: '701 BC',
      note: 'Assyria takes the cities of Judah and besieges Jerusalem, in the days of Hezekiah.',
      refs: [r('2 Kings 18:13', '2Kgs', 18, 13), r('Isaiah 37:36', 'Isa', 37, 36)],
    },
    {
      id: 'f-reform',
      lane: 'Fixed',
      name: "Josiah's reform",
      start: -622,
      dates: 'about 622 BC',
      note: 'The law is found in the temple in his eighteenth year.',
      refs: [r('2 Kings 22:3', '2Kgs', 22, 3), r('2 Kings 23:1', '2Kgs', 23, 1)],
    },
    {
      id: 'f-nineveh',
      lane: 'Fixed',
      name: 'Nineveh falls',
      start: -612,
      dates: '612 BC',
      note: 'Babylon and the Medes destroy the Assyrian capital, as Nahum foretold.',
      refs: [r('Nahum 3:7', 'Nah', 3, 7)],
    },
    {
      id: 'f-megiddo',
      lane: 'Fixed',
      name: 'Josiah killed at Megiddo',
      start: -609,
      dates: 'about 609 BC',
      note: 'Killed fighting Pharaoh Necho, who was marching to help Assyria.',
      refs: [r('2 Kings 23:29', '2Kgs', 23, 29)],
    },
  ],
}

// Where to read each row in the Bible (shown beside the dates).
const WHERE: Record<string, string> = {
  'o-creation': 'Genesis 1–2',
  'o-fall': 'Genesis 3',
  'o-cain': 'Genesis 4',
  'o-flood': 'Genesis 6–9',
  'o-nations': 'Genesis 10',
  'o-babel': 'Genesis 11:1–9',
  'o-shem': 'Genesis 11:10–32',
  'o-abraham': 'Genesis 12–25',
  'o-isaac': 'Genesis 21–35',
  'o-jacob': 'Genesis 25–50',
  'o-joseph': 'Genesis 37–50',
  'o-egypt-early': 'Genesis 46 – Exodus 12',
  'o-egypt-late': 'Genesis 46 – Exodus 12',
  'o-exodus-early': 'Exodus 12–14',
  'o-exodus-late': 'Exodus 12–14',
  'o-wild-early': 'Exodus 15 – Deuteronomy 34',
  'o-wild-late': 'Exodus 15 – Deuteronomy 34',
  'o-conq-early': 'Joshua',
  'o-conq-late': 'Joshua',
  'o-moses-early': 'Exodus – Deuteronomy',
  'o-moses-late': 'Exodus – Deuteronomy',
  'k-judges': 'Judges, Ruth',
  saul: '1 Samuel 9–31',
  david: '1 Samuel 16 – 1 Kings 2',
  solomon: '1 Kings 1–11',
  rehoboam: '1 Kings 12–14',
  asa: '1 Kings 15',
  jehoshaphat: '1 Kings 22; 2 Chronicles 17–20',
  uzziah: '2 Kings 15; 2 Chronicles 26',
  hezekiah: '2 Kings 18–20; Isaiah 36–39',
  manasseh: '2 Kings 21',
  josiah: '2 Kings 22–23',
  'jeroboam-1': '1 Kings 11–14',
  ahab: '1 Kings 16–22',
  jehu: '2 Kings 9–10',
  'jeroboam-2': '2 Kings 14:23–29',
  'p-samuel': '1 Samuel 1–25',
  'p-elijah': '1 Kings 17 – 2 Kings 13',
  'p-jonah': 'Jonah',
  'p-amos': 'Amos',
  'p-hosea': 'Hosea',
  'p-isaiah': 'Isaiah',
  'p-micah': 'Micah',
  'p-nahum': 'Nahum',
  'p-zeph': 'Zephaniah',
  'p-hab': 'Habakkuk',
  'p-jer': 'Jeremiah',
}

export const CHARTS: Chart[] = [origins, kings, exile, nt]
for (const chart of CHARTS) {
  for (const e of chart.entries) if (!e.where && WHERE[e.id]) e.where = WHERE[e.id]
}

/** Which chart opens first for the book you are reading. */
export function chartForBook(abbr: string, isNewTestament: boolean): string {
  if (isNewTestament) return 'nt'
  if (['Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Job'].includes(abbr)) return 'origins'
  if (['Lam', 'Ezek', 'Dan', 'Ezra', 'Neh', 'Esth', 'Hag', 'Zech', 'Mal'].includes(abbr)) return 'exile'
  return 'kings' // Judges through Kings, Chronicles, the poetry books, and the prophets before the exile
}

// ---------------------------------------------------------------------------------------
// Names in the text that open the timeline
// ---------------------------------------------------------------------------------------

export type Target = { chart: string; id: string }

export const NAME_PATTERN =
  /\b(Nebuchadnezzar|Belshazzar|Darius|Cyrus|Jehoiakim|Augustus|Tiberius|Claudius|Pilate|Herod|Felix|Festus|Agrippa|Gallio|Solomon|Rehoboam|Jeroboam|Ahab|Jehu|Uzziah|Hezekiah|Josiah|Sennacherib|Shishak)\b/

const inChapters = (abbr: string, chapter: number, book: string, from: number, to: number) =>
  abbr === book && chapter >= from && chapter <= to

/**
 * What a name points to depends on where you are reading: there are several Herods and
 * two Jeroboams, and Manasseh is also a tribe. Returning null leaves the name as plain text.
 */
export function nameTarget(abbr: string, chapter: number, name: string, verse = 0): Target | null {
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
    // ---- New Testament ----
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

    // ---- Exile ----
    case 'Nebuchadnezzar':
      return ['2Kgs', '2Chr', 'Jer', 'Ezek', 'Ezra', 'Neh', 'Esth'].includes(abbr) ? t('exile', 'nebuchadnezzar') : null
    case 'Jehoiakim':
      return ['2Kgs', '2Chr', 'Jer'].includes(abbr) ? t('exile', 'jehoiakim') : null
    case 'Cyrus':
      return ['Ezra', '2Chr', 'Isa'].includes(abbr) ? t('exile', 'cyrus') : null

    // ---- Judges and kings ----
    case 'Solomon':
      return inChapters(abbr, chapter, '1Kgs', 1, 11) || inChapters(abbr, chapter, '2Chr', 1, 9) ? t('kings', 'solomon') : null
    case 'Rehoboam':
      return inChapters(abbr, chapter, '1Kgs', 11, 14) || inChapters(abbr, chapter, '2Chr', 9, 12) ? t('kings', 'rehoboam') : null
    case 'Jeroboam':
      if (inChapters(abbr, chapter, '1Kgs', 11, 15) || inChapters(abbr, chapter, '2Chr', 9, 13)) return t('kings', 'jeroboam-1')
      if (abbr === 'Amos' || abbr === 'Hos') return t('kings', 'jeroboam-2')
      // In 2 Kings only the verses that name Jeroboam the son of Joash; most mentions mean Jeroboam I.
      if (abbr === '2Kgs' && chapter === 14 && [23, 27, 28, 29].includes(verse)) return t('kings', 'jeroboam-2')
      return null
    case 'Ahab':
      return ['1Kgs', '2Kgs', '2Chr'].includes(abbr) && (abbr !== '1Kgs' || chapter >= 16) ? t('kings', 'ahab') : null
    case 'Jehu':
      return inChapters(abbr, chapter, '2Kgs', 9, 10) || abbr === 'Hos' ? t('kings', 'jehu') : null
    case 'Uzziah':
      return ['2Chr', 'Isa', 'Hos', 'Amos', 'Zech'].includes(abbr) ? t('kings', 'uzziah') : null
    case 'Hezekiah':
      return (
        inChapters(abbr, chapter, '2Kgs', 18, 20) ||
        inChapters(abbr, chapter, '2Chr', 29, 32) ||
        inChapters(abbr, chapter, 'Isa', 36, 39) ||
        abbr === 'Mic' ||
        abbr === 'Hos'
      )
        ? t('kings', 'hezekiah')
        : null
    case 'Josiah':
      return ['2Kgs', '2Chr', 'Jer', 'Zeph'].includes(abbr) ? t('kings', 'josiah') : null
    case 'Sennacherib':
      return ['2Kgs', '2Chr', 'Isa'].includes(abbr) ? t('kings', 'f-sennacherib') : null
    case 'Shishak':
      return ['1Kgs', '2Chr'].includes(abbr) ? t('kings', 'f-shishak') : null
    default:
      return null
  }
}
