import PageSwitch from './PageSwitch'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { store } from './lib/store'
import { CHARTS, PROPHECY_CHARTS, WRITING_CHARTS, LAWS_CHARTS, SACRIFICE_CHARTS, FEAST_CHARTS, r, type Chart, type TimelineEntry } from './lib/timeline'
import { useLists } from './listsStore'
import WallNotes from './WallNotes'
import { placesIn, EMPIRES, type Emp } from './lib/places'

// A full-page wall chart: every chart on one canvas, scrolled sideways through time.
// It reads the same data as the Timeline box, so the two never disagree.

/** The two full pages: the history charts, and the prophecy charts. */
const PAGES = {
  chart: {
    title: 'Wall chart',
    charts: CHARTS,
    min: -2200,
    max: 610,
    // The chart used to end at AD 120. The older tabs still stop scrolling at this edge, so their views do not move.
    oldEnd: 120,
    start: -800,
    zoom: 1,
    allCentred: false,
    single: false,
  },
  prophecy: {
    title: 'Prophecy chart',
    charts: PROPHECY_CHARTS,
    min: -640,
    max: 130,
    oldEnd: 130,
    start: -375,
    zoom: 2.5,
    allCentred: true,
    // One chart at a time: a tab switches to that chart and shows its own years.
    single: true,
  },
  sacrifice: {
    title: 'Sacrifice chart',
    charts: SACRIFICE_CHARTS,
    min: -4000,
    max: 500,
    oldEnd: 500,
    start: -3950,
    zoom: 1,
    allCentred: true,
    single: true,
    fixed: true,
  },
  feasts: {
    title: 'Feasts chart',
    charts: FEAST_CHARTS,
    min: -1500,
    max: 200,
    oldEnd: 200,
    start: -700,
    zoom: 1,
    allCentred: true,
    single: true,
    fixed: true,
  },
  writing: {
    title: 'Writing chart',
    charts: WRITING_CHARTS,
    min: -3600,
    max: -900,
    oldEnd: -900,
    start: -2000,
    zoom: 1,
    allCentred: true,
    single: true,
    fixed: true,
  },
  laws: {
    title: 'Laws chart',
    charts: LAWS_CHARTS,
    min: -2300,
    max: -300,
    oldEnd: -300,
    start: -1500,
    zoom: 1,
    allCentred: true,
    single: true,
    fixed: true,
  },
} satisfies Record<string, { title: string; charts: Chart[]; min: number; max: number; oldEnd: number; start: number; zoom: number; allCentred: boolean; single: boolean; fixed?: boolean }>
type Page = keyof typeof PAGES
// The Israel line on the Timeline page: Israel's own story in dark, and the promised line (Noah, Melchizedek, David, Jesus) in gold.
// The labels sit above or below the line so close dates do not run into each other.
type IsraelMark = TimelineEntry & { label: string; below?: boolean; atStart?: boolean }
const il = (m: Omit<IsraelMark, 'lane' | 'start'> & { y: number }): IsraelMark => ({ lane: '', ...m, start: m.y })
const ISRAEL_LINE: IsraelMark[] = [
  il({ id: 'il-noah', y: -2190, label: 'Noah (no date)', key: true, atStart: true, name: 'Noah', dates: 'no date given', where: 'Genesis 5:29; 6\u20139',
    note: 'The Bible gives no date for Noah or the flood. His father named him Noah and said, \u201cThis one will comfort us in our work\u201d (Genesis 5:29). Christians read the ark and the rest it brought as a picture of Christ.',
    refs: [r('Genesis 5:29', 'Gen', 5, 29), r('Genesis 6:18', 'Gen', 6, 18), r('1 Peter 3:20', '1Pet', 3, 20)] }),
  il({ id: 'il-abraham', y: -2000, label: 'Abraham', below: true, name: 'Abraham', dates: 'about 2000 BC (very approximate)', where: 'Genesis 12:1\u20133; 17:5',
    note: 'God calls Abraham out of Ur and Haran and promises that all the families of the earth will be blessed through him. Christians read that blessing as fulfilled in Christ and in the many nations of believers (Galatians 3:29). This line follows the nation\u2019s story, and the gold dots follow the promise. The Bible keeps the two apart: \u201cthey are not all Israel that are of Israel\u201d (Romans 9:6), and believers from the nations are grafted into the same tree (11:17), yet God has not rejected his people (11:1). The first piece of the land that Abraham owned was a burial place for Sarah: he weighed out \u201cfour hundred shekels of silver\u201d for the field and cave of Machpelah (Genesis 23:16\u201320).',
    refs: [r('Genesis 12:1', 'Gen', 12, 1), r('Genesis 17:5', 'Gen', 17, 5), r('Genesis 23:16', 'Gen', 23, 16), r('Galatians 3:29', 'Gal', 3, 29), r('Romans 9:6', 'Rom', 9, 6), r('Romans 11:1', 'Rom', 11, 1)] }),
  il({ id: 'il-melchizedek', y: -1975, label: 'Melchizedek', key: true, name: 'Melchizedek', dates: 'in Abraham\u2019s time', where: 'Genesis 14:18\u201320',
    note: 'The king of Salem and priest of God Most High, who blesses Abraham. Psalm 110:4 promises a priest \u201cforever in the order of Melchizedek,\u201d and Hebrews 7 reads that priest as Jesus.',
    refs: [r('Genesis 14:18', 'Gen', 14, 18), r('Psalm 110:4', 'Ps', 110, 4), r('Hebrews 7:1', 'Heb', 7, 1)] }),
  il({ id: 'il-exodus', y: -1446, label: 'Exodus and Sinai', below: true, name: 'The Exodus and the law at Sinai', dates: 'about 1446 BC (early view) or about 1260 BC (late view)', where: 'Exodus 12\u201320; 1 Kings 6:1',
    note: 'The Exodus from Egypt and the law given at Sinai. 1 Kings 6:1 counts 480 years from the Exodus to the fourth year of Solomon, which gives about 1446 BC. The late view puts it about 1260 BC. The Laws tab sets the law of Moses beside the other law codes.',
    refs: [r('Exodus 12:31', 'Exod', 12, 31), r('Exodus 20:1', 'Exod', 20, 1), r('1 Kings 6:1', '1Kgs', 6, 1)] }),
  il({ id: 'il-david', y: -1010, label: 'David', key: true, name: 'David becomes king', dates: 'about 1010 BC', where: '2 Samuel 5:4; 7:16',
    note: 'David was a shepherd boy, the youngest son of Jesse, and the prophet Samuel anointed him (1 Samuel 16:13). He killed Goliath, served Saul and was hunted by him. Then he became king: seven years over Judah at Hebron and thirty-three over all Israel at Jerusalem, forty in all. He took Jerusalem from the Jebusites and brought the ark there (2 Samuel 5\u20136). God promised that his house and throne would last forever (2 Samuel 7:16), and Christians read that promise as Jesus, the son of David (Matthew 1:1; Luke 1:32\u201333; Revelation 22:16). David also sinned grievously with Bathsheba and against Uriah, and Nathan rebuked him (2 Samuel 11\u201312). Seventy-three psalms carry his name. Outside the Bible, the Tel Dan Stele, about 840 BC, names a \u201cHouse of David\u201d.',
    refs: [r('1 Samuel 16:13', '1Sam', 16, 13), r('2 Samuel 7:16', '2Sam', 7, 16), r('Luke 1:32', 'Luke', 1, 32), r('Matthew 1:1', 'Matt', 1, 1)] }),
  il({ id: 'il-temple1', y: -959, label: 'First temple', below: true, name: 'The first temple: begun and dedicated by Solomon', dates: 'begun about 966 BC, dedicated about 959 BC', where: '1 Kings 6:1, 37\u201338; 8:2, 62\u201363',
    note: 'Solomon began the house in his fourth year, in the month Ziv, the 480th year after the Exodus (1 Kings 6:1). It was finished in his eleventh year, in the month Bul, after seven years (6:38). The dedication came at the feast in the month Ethanim, the seventh month (8:2), which on the usual count is about eleven months after it was finished: about 959 BC (some give 958). The Bible gives these years in Solomon\u2019s reign, not in BC, so the BC dates are worked out from them. Solomon offered 22,000 cattle and 120,000 sheep (8:63). The first temple stood about 370 years. It stood on Mount Moriah, on the threshing floor of Araunah (Ornan) the Jebusite, which David bought and where he built an altar (2 Samuel 24:24; 2 Chronicles 3:1). The price is given as fifty shekels of silver for the floor and the oxen (2 Samuel 24:24) and six hundred shekels of gold for the place (1 Chronicles 21:25). Genesis 22:2 sends Abraham to \u201cthe land of Moriah\u201d to offer Isaac, and many readers connect the two. The second temple and Herod\u2019s temple stood on the same site.',
    refs: [r('1 Kings 6:1', '1Kgs', 6, 1), r('1 Kings 6:38', '1Kgs', 6, 38), r('1 Kings 8:2', '1Kgs', 8, 2), r('1 Kings 8:63', '1Kgs', 8, 63), r('2 Chronicles 7:5', '2Chr', 7, 5), r('2 Samuel 24:24', '2Sam', 24, 24), r('1 Chronicles 21:25', '1Chr', 21, 25), r('2 Chronicles 3:1', '2Chr', 3, 1), r('Genesis 22:2', 'Gen', 22, 2)] }),
  il({ id: 'il-fall1', y: -586, label: 'Temple falls', name: 'Babylon destroys the first temple', dates: '586 BC (some say 587)', where: '2 Kings 25:8\u20139; Jeremiah 52:12\u201313',
    note: 'In the fifth month of the nineteenth year of Nebuchadnezzar, his captain Nebuzaradan came to Jerusalem and \u201cburned Yahweh\u2019s house\u201d (2 Kings 25:8\u20139). The two accounts give the seventh and the tenth day of the month. The daily offerings stopped there. Zechariah later speaks of \u201cthese seventy years\u201d of Jerusalem\u2019s desolation (Zechariah 1:12).',
    refs: [r('2 Kings 25:8', '2Kgs', 25, 8), r('Jeremiah 52:12', 'Jer', 52, 12), r('Zechariah 1:12', 'Zech', 1, 12)] }),
  il({ id: 'il-temple2', y: -515, label: 'Rebuilt', below: true, name: 'The second temple is rebuilt', dates: 'altar and offerings about 537 BC, temple finished 515 BC', where: 'Ezra 3:1\u20136; 6:15\u201316',
    note: 'After Cyrus\u2019s decree (Ezra 1:2), the altar was set up in the seventh month and the burnt offerings began again, \u201cmorning and evening\u201d (3:3), about 537 BC, although the foundation of the temple was not yet laid (3:6). The work stopped, then went on under Haggai and Zechariah. The house was finished on the third day of Adar in the sixth year of Darius (6:15), which is March 515 BC, and was dedicated \u201cwith joy\u201d (6:16). That is about seventy years after 586 BC. There are two seventy-year counts: Jeremiah\u2019s runs from Babylon\u2019s first hold on Judah, about 605 BC, to Cyrus\u2019s decree, about 538 BC (Jeremiah 25:11; 29:10), and Zechariah\u2019s \u201cthese seventy years\u201d (Zechariah 1:12; 7:5) runs from the burning of the temple in 586 BC to its completion. The second temple stood about 585 years, and Herod enlarged it from about 20 BC.',
    refs: [r('Ezra 1:2', 'Ezra', 1, 2), r('Ezra 3:3', 'Ezra', 3, 3), r('Ezra 6:15', 'Ezra', 6, 15), r('Jeremiah 29:10', 'Jer', 29, 10), r('Zechariah 1:12', 'Zech', 1, 12)] }),
  il({ id: 'il-jesus', y: -4, label: 'Jesus', key: true, name: 'Jesus is born', dates: 'about 5\u20134 BC', where: 'Matthew 1:1; Luke 1:32\u201333',
    note: 'Christians read Jesus as the promised son of David and the priest-king like Melchizedek, and the Gospels place his birth in the days of Herod the Great, who died in 4 BC.',
    refs: [r('Matthew 1:1', 'Matt', 1, 1), r('Luke 1:32', 'Luke', 1, 32), r('Hebrews 7:1', 'Heb', 7, 1)] }),
  il({ id: 'il-fall70', y: 70, label: 'Temple falls (AD 70)', below: true, name: 'Rome destroys the second temple', dates: 'AD 70, in the month of Av (August)', where: 'Matthew 24:1\u20132; Luke 19:41\u201344',
    note: 'Rome burned the temple and the city, and the offerings in Jerusalem stopped. This is a sad day. Jesus wept over the city (Luke 19:41) and said, \u201cThey will not leave in you one stone on another\u201d (19:44). He had told his disciples the same thing about the temple (Matthew 24:2). Josephus dates the fire to the tenth of Av, and Jewish tradition mourns the ninth. The offerings have not been offered since.',
    refs: [r('Luke 19:41', 'Luke', 19, 41), r('Luke 19:44', 'Luke', 19, 44), r('Matthew 24:2', 'Matt', 24, 2), r('Daniel 9:26', 'Dan', 9, 26)] }),
]
// How long each temple stood, and the seventy years between them. Each is a labelled stretch of the Israel line.
const sp = (m: Omit<IsraelMark, 'lane' | 'start'> & { y: number }): IsraelMark => ({ lane: '', ...m, start: m.y })
const ISRAEL_SPANS: IsraelMark[] = [
  sp({ id: 'sp-first', y: -959, end: -586, label: 'about 370 years', name: 'The first temple stood about 370 years', dates: 'about 959 to 586 BC: 373 years', where: '1 Kings 8; 2 Kings 25:8\u20139',
    note: 'From the dedication, about 959 BC, to the burning of the temple in 586 BC is 373 years. Counted from the start of the building in 966 BC it is about 380. These years are worked out from the reigns of the kings, so a year or two either way is possible. God had warned that if Israel did not keep the land\u2019s Sabbaths, the land would lie desolate and \u201cenjoy its Sabbaths\u201d (Leviticus 26:34\u201335). The next span is that rest.',
    refs: [r('1 Kings 8:2', '1Kgs', 8, 2), r('2 Kings 25:8', '2Kgs', 25, 8), r('Leviticus 26:34', 'Lev', 26, 34)] }),
  sp({ id: 'sp-exile', y: -586, end: -515, label: '70 years', name: 'The seventy years, and Daniel\u2019s 490', dates: '586 to 515 BC: 71 years, called seventy', where: 'Zechariah 1:12; Jeremiah 29:10; 2 Chronicles 36:21; Daniel 9',
    note: 'From the burning of the temple in 586 BC to its completion in 515 BC is 71 years, which the Bible calls seventy (Zechariah 1:12; 7:5). Jeremiah\u2019s seventy years are counted a little differently, from about 605 to 538 BC (Jeremiah 25:11; 29:10). 2 Chronicles 36:21 says the land lay desolate until it had enjoyed its Sabbaths, \u201cto fulfill seventy years.\u201d Seventy missed Sabbath years would be 490 years, but the Bible does not state that sum. Daniel was reading Jeremiah\u2019s seventy years when he prayed (Daniel 9:2), and the answer was \u201cseventy weeks,\u201d seventy sevens, or 490 years (9:24). That is a separate count. It starts \u201cfrom the going out of the commandment to restore and build Jerusalem\u201d (9:25), not from the fall of the temple, and Christians read it as leading to Jesus: \u201cthe Anointed One will be cut off\u201d (9:26). Counting 483 years from the decree to Ezra in 457 BC (Ezra 7:12\u201326) ends about AD 27, when Jesus began his ministry. The same passage says the people of the prince to come \u201cwill destroy the city and the sanctuary,\u201d which many read as Rome in AD 70. Others start the count from Nehemiah in 444 BC (Nehemiah 2:1) or from Cyrus in 538 BC (Ezra 1:1\u20132), and reach other end years.',
    refs: [r('Zechariah 1:12', 'Zech', 1, 12), r('Jeremiah 29:10', 'Jer', 29, 10), r('2 Chronicles 36:21', '2Chr', 36, 21), r('Daniel 9:2', 'Dan', 9, 2), r('Daniel 9:24', 'Dan', 9, 24), r('Ezra 7:12', 'Ezra', 7, 12)] }),
  sp({ id: 'sp-second', y: -515, end: 70, label: 'about 585 years', name: 'The second temple stood about 585 years', dates: '515 BC to AD 70: 584 years', where: 'Ezra 6:15; John 2:20',
    note: 'From its completion in March 515 BC to the burning in AD 70 is 584 years, because there is no year 0, so \u201cabout 585.\u201d Herod began to enlarge it about 20 BC, and in Jesus\u2019 day the work had gone on \u201cforty-six years\u201d (John 2:20). From the fall of the first temple to the fall of the second is about 655 years. That is not the 490 of Daniel 9; see the seventy-year span.',
    refs: [r('Ezra 6:15', 'Ezra', 6, 15), r('John 2:20', 'John', 2, 20), r('Daniel 9:26', 'Dan', 9, 26)] }),
]
// A second line under it: the empires that rose and fell around Israel. The dot takes the colour of the empire that took over.
type EmpireMark = IsraelMark & { emp: Emp }
const em = (m: Omit<EmpireMark, 'lane' | 'start'> & { y: number }): EmpireMark => ({ lane: '', ...m, start: m.y })
const EMPIRE_LINE: EmpireMark[] = [
  em({ id: 'em-babel', y: -2190, label: 'Babel (no date)', atStart: true, emp: 'babylon', name: 'Nimrod\u2019s kingdom and the tower of Babel', dates: 'no date given', where: 'Genesis 10:8\u201310; 11:1\u20139',
    note: '\u201cThe beginning of his kingdom was Babel, Erech, Accad, and Calneh, in the land of Shinar\u201d (Genesis 10:10). Erech is Uruk, one of the oldest cities in Sumer. The people said, \u201cLet\u2019s build ourselves a city, and a tower whose top reaches to the sky\u201d (11:4), and the place was called Babel because the Lord confused their language there (11:9). The Bible gives no date. Babel is the same word as Babylon, which is why the later empire stands for human pride in Daniel and Revelation.',
    refs: [r('Genesis 10:10', 'Gen', 10, 10), r('Genesis 11:4', 'Gen', 11, 4), r('Genesis 11:9', 'Gen', 11, 9)] }),
  em({ id: 'em-ur', y: -2112, label: 'Ur rules Sumer', below: true, emp: 'sumer', name: 'The Third Dynasty of Ur', dates: 'about 2112\u20132004 BC (dates vary by chronology)', where: 'Genesis 11:28, 31; 15:7',
    note: 'Ur ruled Sumer and the lands around it, and its king Ur-Nammu wrote the oldest law code we have (see the Laws tab). This is the city Abraham\u2019s family left: \u201cThey went from Ur of the Chaldees, to go into the land of Canaan\u201d (Genesis 11:31). The dynasty fell about the time Abraham is usually placed. Scholars date it by different chronologies, so these years can move by several decades.',
    refs: [r('Genesis 11:28', 'Gen', 11, 28), r('Genesis 11:31', 'Gen', 11, 31), r('Genesis 15:7', 'Gen', 15, 7)] }),
  em({ id: 'em-assyria-starts', y: -1800, label: 'Assyria begins', emp: 'assyria', name: 'Assyria\u2019s first kingdom', dates: 'about 1800 BC (very approximate)', where: 'Genesis 10:11, 22',
    note: 'Asshur is a son of Shem (Genesis 10:22), and the land of Assyria took his name. Genesis 10:11 says \u201cout of that land he went into Assyria, and built Nineveh\u201d. Some translations read that Asshur went out and built the cities. The first large Assyrian kingdom, under Shamshi-Adad I, is dated about 1800 BC, and the empire the prophets knew came much later (see the 745 and 722 BC dots).',
    refs: [r('Genesis 10:11', 'Gen', 10, 11), r('Genesis 10:22', 'Gen', 10, 22), r('Jonah 1:2', 'Jonah', 1, 2)] }),
  em({ id: 'em-hammurabi', y: -1754, label: 'Hammurabi\u2019s Babylon', below: true, emp: 'babylon', name: 'Hammurabi makes Babylon a power', dates: 'about 1792\u20131750 BC', where: 'Genesis 10:10; 11:9',
    note: 'Babylon, the Babel of Genesis, became the leading power in Mesopotamia under Hammurabi, who is known for his law code (see the Laws tab). The Bible does not mention him. It comes into the biblical story again a thousand years later, with Nebuchadnezzar.',
    refs: [r('Genesis 10:10', 'Gen', 10, 10), r('Genesis 11:9', 'Gen', 11, 9)] }),
  em({ id: 'em-hittites', y: -1650, label: 'Hittite kingdom', emp: 'hittite', name: 'The Hittite kingdom', dates: 'about 1650\u20131180 BC', where: 'Genesis 23:10; Joshua 1:4',
    note: 'The Hittites ruled much of Anatolia and the north of Syria. The Bible\u2019s Hittites include a people living in Canaan: Ephron the Hittite sold Abraham the field at Machpelah (Genesis 23:10), and Joshua 1:4 calls the north \u201call the land of the Hittites.\u201d The Hittite laws are on the Laws tab.',
    refs: [r('Genesis 23:10', 'Gen', 23, 10), r('Genesis 15:20', 'Gen', 15, 20), r('Joshua 1:4', 'Josh', 1, 4)] }),
  em({ id: 'em-egypt', y: -1550, label: 'Egypt\u2019s empire', below: true, emp: 'egypt', name: 'Egypt\u2019s New Kingdom', dates: 'about 1550\u20131070 BC', where: 'Exodus 1\u201312',
    note: 'Egypt was at its strongest and ruled Canaan for much of this time. The Exodus falls in this period on either view: about 1446 BC on the early view, about 1260 BC on the late view.',
    refs: [r('Exodus 1:8', 'Exod', 1, 8), r('Exodus 12:31', 'Exod', 12, 31), r('1 Kings 6:1', '1Kgs', 6, 1)] }),
  em({ id: 'em-assyria-rises', y: -745, label: 'Assyria rises', below: true, emp: 'assyria', name: 'Assyria\u2019s empire: Tiglath-Pileser III', dates: 'about 745 BC', where: '2 Kings 15:19, 29',
    note: 'Pul, also called Tiglath-Pileser, made Assyria a power that took in country after country. \u201cPul the king of Assyria came against the land, and Menahem gave Pul one thousand talents of silver\u201d (2 Kings 15:19). He took the north of Israel and carried the people away (15:29). Samaria itself fell a generation later.',
    refs: [r('2 Kings 15:19', '2Kgs', 15, 19), r('2 Kings 15:29', '2Kgs', 15, 29), r('Isaiah 7:17', 'Isa', 7, 17)] }),
  em({ id: 'em-samaria', y: -722, label: 'Samaria falls', emp: 'assyria', name: 'Assyria takes Samaria', dates: 'about 722 BC', where: '2 Kings 17:5\u20136',
    note: '\u201cThe king of Assyria came up throughout all the land, went up to Samaria, and besieged it three years\u201d (2 Kings 17:5). He \u201ccarried Israel away to Assyria\u201d (17:6), and the northern kingdom never returned as a nation. Judah, in the south, lasted another 136 years, until 586 BC.',
    refs: [r('2 Kings 17:5', '2Kgs', 17, 5), r('2 Kings 17:6', '2Kgs', 17, 6)] }),
  em({ id: 'em-nineveh', y: -612, label: 'Nineveh falls', below: true, emp: 'babylon', name: 'Nineveh falls to Babylon and the Medes', dates: '612 BC', where: 'Nahum 1:1; 3:7',
    note: 'The capital of Assyria fell to Babylon and the Medes together. Nahum foretold it: \u201cNineveh is laid waste! Who will mourn for her?\u201d (3:7). With Assyria gone, Babylon became the power over Judah.',
    refs: [r('Nahum 1:1', 'Nah', 1, 1), r('Nahum 3:7', 'Nah', 3, 7), r('Jonah 1:2', 'Jonah', 1, 2)] }),
  em({ id: 'em-babylon-rises', y: -605, label: 'Babylon takes Judah', emp: 'babylon', name: 'Babylon\u2019s first hold on Judah: Daniel is taken', dates: 'about 605 BC', where: 'Daniel 1:1; Jeremiah 25:1',
    note: '\u201cNebuchadnezzar king of Babylon came to Jerusalem and besieged it\u201d (Daniel 1:1). Daniel and his friends were among the first taken to Babylon. Jeremiah 25:1 counts the same year as the fourth year of Jehoiakim and the first of Nebuchadnezzar. Jeremiah\u2019s seventy years are usually counted from here to Cyrus\u2019s decree.',
    refs: [r('Daniel 1:1', 'Dan', 1, 1), r('Jeremiah 25:1', 'Jer', 25, 1), r('Jeremiah 29:10', 'Jer', 29, 10), r('2 Kings 24:1', '2Kgs', 24, 1)] }),
  em({ id: 'em-babylon-falls', y: -539, label: 'Medes and Persians take Babylon', below: true, atStart: true, emp: 'persia', name: 'The Medes and Persians defeat Babylon', dates: '539 BC, with Cyrus\u2019s decree in 538 BC', where: 'Daniel 5:28, 30\u201331; Daniel 8:20; Ezra 1:1',
    note: 'The writing on the wall said, \u201cYour kingdom is divided, and given to the Medes and Persians\u201d (Daniel 5:28). \u201cIn that night Belshazzar the Chaldean King was slain. Darius the Mede received the kingdom\u201d (5:30\u201331). Daniel 8:20 later calls the ram \u201cthe kings of Media and Persia.\u201d Who Darius the Mede was is debated: some match him to Cyrus, others to a governor under him. In the first year of Cyrus, the next year, a decree let the exiles go home and rebuild the temple (Ezra 1:1\u20134).',
    refs: [r('Daniel 5:28', 'Dan', 5, 28), r('Daniel 5:30', 'Dan', 5, 30), r('Daniel 8:20', 'Dan', 8, 20), r('Ezra 1:1', 'Ezra', 1, 1)] }),
  em({ id: 'em-alexander', y: -331, label: 'Greece defeats Persia', emp: 'greek', name: 'Alexander defeats Persia', dates: '331 BC', where: 'Daniel 8:5\u20137, 21',
    note: 'Alexander the Great beat Darius III at Gaugamela and took the Persian empire. Daniel saw it as a goat striking a ram and says \u201cthe rough male goat is the king of Greece\u201d (8:21).',
    refs: [r('Daniel 8:7', 'Dan', 8, 7), r('Daniel 8:21', 'Dan', 8, 21), r('Daniel 11:3', 'Dan', 11, 3)] }),
  em({ id: 'em-pompey', y: -63, label: 'Rome takes Jerusalem', below: true, emp: 'rome', name: 'Rome takes Jerusalem', dates: '63 BC', where: 'Daniel 2:40; Luke 2:1',
    note: 'The Roman general Pompey took Jerusalem after a siege and entered the temple, according to Josephus, but did not plunder it. Judea was under Rome from then on, and Herod the Great became king in 40 BC. Many Christians and traditional Jewish commentators read the iron legs of Daniel 2:40 and the fourth beast of Daniel 7 as Rome.',
    refs: [r('Daniel 2:40', 'Dan', 2, 40), r('Daniel 7:7', 'Dan', 7, 7), r('Luke 2:1', 'Luke', 2, 1)] }),
]
const BAND = 40 // height of the Israel line, in pixels
const EBAND = 34 // height of the empires line under it
const ROW_H = 30
const GAP = 6

const yearLabel = (y: number) => (y < 0 ? `${-y} BC` : y === 0 ? '1 BC' : `AD ${y}`)

/** Rough width of a label in pixels, used to keep neighbouring labels from colliding. */
const labelWidth = (name: string) => name.length * 6.4 + 8

type Placed = { e: TimelineEntry; x: number; w: number; row: number }

/** How long a single year is drawn on charts that show it as a line. */
const SHORT = 26

type Part =
  | { kind: 'rows'; list: TimelineEntry[]; placed: Placed[]; rows: number }
  | { kind: 'undated'; items: TimelineEntry[] }

function pack(entries: TimelineEntry[], ppy: number, minYear: number, short = false): { placed: Placed[]; rows: number } {
  const dated = entries.filter((e) => !e.undated).sort((a, b) => a.start - b.start)
  const ends: number[] = []
  const placed: Placed[] = []
  for (const e of dated) {
    const x = (e.start - minYear) * ppy
    const bar = e.end ? Math.max((e.end - e.start) * ppy, 6) : short ? SHORT : 8
    const w = Math.max(bar, labelWidth(e.name))
    let row = ends.findIndex((end) => end + GAP <= x)
    if (row < 0) { row = ends.length; ends.push(0) }
    ends[row] = x + w
    placed.push({ e, x, w: bar, row })
  }
  return { placed, rows: ends.length }
}

// Each list remembers its own view: which charts are shown and how far it is zoomed.
type View = { hidden: string[]; zoom: number }
const clampZoom = (z: unknown) => Math.min(24, Math.max(0.3, Number(z) || 1))

function loadView(listId: string, zoom0 = 1, fresh = false): View {
  const all = store.get<Record<string, Partial<View>>>('rs-wc-views', {})
  const mine = all[listId]
  if (mine) return { hidden: Array.isArray(mine.hidden) ? mine.hidden : [], zoom: clampZoom(mine.zoom) }
  // The first time, keep whatever you had before views were kept per list.
  if (!fresh && Object.keys(all).length === 0) {
    return { hidden: store.get<string[]>('rs-wc-hidden', []), zoom: clampZoom(store.get('rs-wc-zoom', 1)) }
  }
  return { hidden: [], zoom: zoom0 }
}
function saveView(listId: string, view: View) {
  store.set('rs-wc-views', { ...store.get<Record<string, View>>('rs-wc-views', {}), [listId]: view })
}

// Highlights are kept per list: true = highlighted, false = switched off (for ones highlighted to begin with).
const loadMarks = (listId: string) => store.get<Record<string, Record<string, boolean>>>('rs-wc-marks', {})[listId] ?? {}
const saveMarks = (listId: string, marks: Record<string, boolean>) =>
  store.set('rs-wc-marks', { ...store.get<Record<string, Record<string, boolean>>>('rs-wc-marks', {}), [listId]: marks })

/** Start over: the list you are working on goes back to every chart showing, at the normal zoom. */
export function resetWallView(lists: { id: string }[], studyingListId: string | null) {
  const remembered = store.get<string>('rs-wc-list', '')
  const id = lists.some((l) => l.id === remembered) ? remembered : (studyingListId ?? lists[0]?.id ?? '')
  saveView(id, { hidden: [], zoom: 1 })
}

export default function WallChart({ go, page = 'chart' }: { go: (h: string) => void; page?: Page }) {
  const cfg = PAGES[page]
  const CHARTS = cfg.charts
  const single = cfg.single
  // A page that fits the width of a laptop screen: no zoom controls and nothing to scroll sideways there. A phone is too narrow, so it keeps both.
  const fixed = 'fixed' in cfg && cfg.fixed === true
  const OLD_END = cfg.oldEnd
  const START_YEAR = cfg.start
  // The prophecy page keeps its own view for each list, apart from the history page.
  const vk = (id: string) => (page === 'chart' ? id : id + '~prophecy')
  const lists = useLists()
  const [listId, setListId] = useState<string>(() => {
    const r = store.get<string>('rs-wc-list', '')
    return lists.lists.some((l) => l.id === r) ? r : (lists.studying?.listId ?? lists.lists[0]?.id ?? '')
  })
  const [active, setActive] = useState<string>(() => {
    const s = store.get<string>('rs-wc-start', '')
    return cfg.single && CHARTS.some((c) => c.id === s) ? s : CHARTS[0].id
  })
  const [view0] = useState<View>(() => loadView(vk(listId), cfg.zoom, page !== 'chart'))
  const [ppy, setPpy] = useState<number>(view0.zoom)
  const [hidden, setHidden] = useState<string[]>(view0.hidden)
  // When one chart shows at a time, the years run just past that chart's own span.
  const span = single ? CHARTS.find((c) => c.id === active)?.axis : undefined
  const MIN_YEAR = span ? span.start - 25 : cfg.min
  const MAX_YEAR = span ? span.end + 25 : cfg.max
  // Several entries can be open at once, to compare them. Each box keeps a numbered place (its slot) until it is closed.
  const [boxes, setBoxes] = useState<{ id: string; slot: number }[]>([])
  const isOpen = (id: string) => boxes.some((b) => b.id === id)
  const toggleOpen = (id: string) =>
    setBoxes((cur) => {
      if (cur.some((b) => b.id === id)) return cur.filter((b) => b.id !== id)
      const max = window.matchMedia('(max-width: 860px)').matches ? 2 : 3
      const keep = cur.length >= max ? cur.slice(cur.length - max + 1) : cur
      const slot = [0, 1, 2].find((n) => !keep.some((b) => b.slot === n)) ?? 0
      return [...keep, { id, slot }]
    })
  const [marks, setMarks] = useState<Record<string, boolean>>(() => loadMarks(listId))
  const lit = (e: { id: string; key?: boolean }) => marks[e.id] ?? !!e.key
  const toggleMark = (e: { id: string; key?: boolean }) => {
    const next = { ...marks, [e.id]: !lit(e) }
    setMarks(next)
    saveMarks(listId, next)
  }
  const [israelOn, setIsraelOn] = useState<boolean>(() => store.get('rs-wc-israel', true))
  const showIsrael = page === 'chart' && israelOn
  const bandPx = showIsrael ? BAND + EBAND : 0
  const [notesOpen, setNotesOpen] = useState<boolean>(() => store.get('rs-wc-notes', false))
  const showNotes = (on: boolean) => {
    setNotesOpen(on)
    store.set('rs-wc-notes', on)
  }
  const scroller = useRef<HTMLDivElement>(null)
  const centre = useRef<number | null>(null)
  const [pad, setPad] = useState<number>(() => Math.round(window.innerWidth / 2))
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(() => setPad(Math.round(el.clientWidth / 2)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const activeRef = useRef(active)
  const lockUntil = useRef(0)

  // The box that opens when you tap an entry can be dragged by its title. Where you leave it is remembered (not on a phone).
  type Pos = { x: number; y: number }
  const isPhone = () => window.matchMedia('(max-width: 860px)').matches
  const clampPos = (p: Pos): Pos => ({
    x: Math.min(Math.max(0, p.x), Math.max(0, window.innerWidth - 140)),
    y: Math.min(Math.max(0, p.y), Math.max(0, window.innerHeight - 60)),
  })
  const [slotPos, setSlotPos] = useState<(Pos | null)[]>(() => {
    const saved = store.get<(Pos | null)[] | null>('rs-wc-detail-slots', null)
    const old = store.get<Pos | null>('rs-wc-detail-pos', null)
    const list = saved ?? [old, null, null]
    return [0, 1, 2].map((n) => (list[n] ? clampPos(list[n] as Pos) : null))
  })
  const putSlot = (slot: number, p: Pos | null) =>
    setSlotPos((cur) => {
      const next = cur.map((q, n) => (n === slot ? p : q))
      store.set('rs-wc-detail-slots', next)
      return next
    })
  const detailGrab = useRef<{ x: number; y: number; slot: number } | null>(null)
  const startDetailDrag = (e: PointerEvent<HTMLHeadingElement>, slot: number) => {
    if (isPhone()) return
    const rect = e.currentTarget.closest('aside')?.getBoundingClientRect()
    if (!rect) return
    detailGrab.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, slot }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const moveDetailDrag = (e: PointerEvent<HTMLHeadingElement>) => {
    const g = detailGrab.current
    if (!g) return
    putSlot(g.slot, clampPos({ x: e.clientX - g.x, y: e.clientY - g.y }))
  }
  const lastPos = useRef({ l: 0, t: 0 })
  const followTimer = useRef<number | undefined>(undefined)

  // When you slide the years sideways and nothing from this chart is left on screen, bring the nearest entry into view.
  // This waits until the scrolling has stopped, so it also works while a finger or a coasting scroll is moving the page.
  const follow = () => {
    const el = scroller.current
    if (!el || Date.now() < lockUntil.current) return
    const box = el.getBoundingClientRect()
    const topEdge = box.top + 70 + bandPx
    const sec = document.getElementById('wc-sec-' + activeRef.current) ?? el
    const items = [...sec.querySelectorAll<HTMLElement>('.wc-item')].map((n) => n.getBoundingClientRect()).filter((q) => q.right > box.left + 10 && q.left < box.right - 10)
    if (!items.length) return
    if (items.some((q) => q.bottom > topEdge && q.top < box.bottom - 10)) return
    const near = items.reduce((a, b) => (Math.abs(b.top - topEdge) < Math.abs(a.top - topEdge) ? b : a))
    lockUntil.current = Date.now() + 700
    el.scrollTo({ top: Math.max(0, el.scrollTop + near.top - topEdge + 10), behavior: 'smooth' })
  }

  // The tab for the chart you are looking at lights up as you scroll, and the years follow it.
  const onScroll = () => {
    const el = scroller.current
    if (!el) return
    const moved = { l: el.scrollLeft - lastPos.current.l, t: el.scrollTop - lastPos.current.t }
    lastPos.current = { l: el.scrollLeft, t: el.scrollTop }
    window.clearTimeout(followTimer.current)
    if (moved.l !== 0 && moved.t === 0) followTimer.current = window.setTimeout(follow, 250)
    if (single) return
    let cur = ''
    for (const c of CHARTS) {
      const sec = document.getElementById('wc-sec-' + c.id)
      if (sec && sec.offsetTop <= el.scrollTop + 60 + bandPx) cur = c.id
    }
    if (cur && cur !== activeRef.current) {
      activeRef.current = cur
      setActive(cur)
      // Scrolling down into the next chart brings its own years into view, as its tab does.
      if (Date.now() >= lockUntil.current) {
        const left = leftFor(cur)
        if (left !== null) { lockUntil.current = Date.now() + 1200; el.scrollTo({ left, behavior: 'smooth' }) }
      }
    }
  }

  // With one chart at a time, showing a chart puts its own years in the middle of the screen.
  const centreChart = (id: string, ppyNow = ppy) => {
    const el = scroller.current
    const ch = CHARTS.find((c) => c.id === id)
    if (!el || !ch) return
    el.scrollTo({ top: 0, left: Math.max(0, ((ch.axis.start + ch.axis.end) / 2 - (ch.axis.start - 25)) * ppyNow - el.clientWidth / 2) })
  }
  useEffect(() => {
    if (!single) return
    // Each chart opens sized to fit the width of the screen, so there is nothing to scroll sideways.
    // The zoom buttons still work from there.
    const fit = () => {
      const el = scroller.current
      if (!el) return
      const years = MAX_YEAR - MIN_YEAR
      const z = Math.min(24, Math.max(fixed ? 0.1 : 0.3, Math.floor(((el.clientWidth - 24) / years) * 100) / 100))
      setPpy(z)
      centreChart(active, z)
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  // Opened from the timeline box: start at the chart you were looking at.
  // The chart to open at is read once, so a second run of this effect (React runs effects twice in development)
  // opens at the same place and does not put the view back at the start.
  const startFrom = useRef<string | null>(null)
  if (startFrom.current === null) startFrom.current = store.get<string>("rs-wc-start", "")
  useEffect(() => {
    const start = startFrom.current
    store.set("rs-wc-start", "")
    if (single) return
    if (start) jump(start, false)
    else showFirstChart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A fresh chart opens at its first section, so the years across are that section's own years.
  const showFirstChart = (ppyNow = ppy) => {
    const el = scroller.current
    const first = CHARTS[0]
    if (el && first) el.scrollLeft = Math.max(0, (first.axis.start - MIN_YEAR) * ppyNow - 20)
    else centreOn(START_YEAR, ppyNow)
  }

  // Scroll sideways so the given year is in the middle of the screen.
  const centreOn = (year: number, ppyNow = ppy) => {
    const el = scroller.current
    if (el) el.scrollLeft = Math.max(0, (year - MIN_YEAR) * ppyNow - el.clientWidth / 2)
  }

  // Where to scroll sideways to see a chart's own years.
  const leftFor = (id: string): number | null => {
    const el = scroller.current
    const chart = CHARTS.find((c) => c.id === id)
    if (!el || !chart) return null
    // How far right the chart went before the extra room was added: the last year, or the end of the
    // longest label past it. The older tabs never scroll beyond this, so they keep their usual view.
    const farthestRight = () => {
      const canvasLeft = el.querySelector('.wc-canvas')?.getBoundingClientRect().left ?? 0
      let right = (OLD_END - MIN_YEAR) * ppy
      el.querySelectorAll('.wc-group:not(#wc-sec-church) .wc-item').forEach((i) => {
        right = Math.max(right, i.getBoundingClientRect().right - canvasLeft)
      })
      return right
    }
    // The New Testament and Revelation come at the far end of time, so they are centered on their own
    // years. Every other chart keeps the view it has always had, which never goes past the end of the chart.
    const centred = cfg.allCentred || id === 'nt' || id === 'rev' || id === 'church'
    const left = centred
      ? ((chart.axis.start + chart.axis.end) / 2 - MIN_YEAR) * ppy - el.clientWidth / 2
      : Math.min((chart.axis.start - MIN_YEAR) * ppy - 20, farthestRight() - el.clientWidth)
    return Math.max(0, left)
  }

  // A tab takes you to that chart: down to its section and across to the years it covers.
  const jump = (id: string, smooth = true) => {
    const el = scroller.current
    const sec = document.getElementById('wc-sec-' + id)
    const left = leftFor(id)
    if (!el || !sec || left === null) return
    // While this scroll is under way, passing other charts must not pull the view sideways.
    lockUntil.current = Date.now() + (smooth ? 1500 : 500)
    activeRef.current = id
    el.scrollTo({
      top: sec.offsetTop - 28 - bandPx,
      left,
      behavior: smooth ? 'smooth' : 'auto',
    })
    setActive(id)
  }

  // Choosing another list brings back that list's own view (a new list starts fresh).
  const switchList = (id: string) => {
    if (id === listId) return
    const v = loadView(vk(id), cfg.zoom, page !== 'chart')
    setListId(id)
    store.set('rs-wc-list', id)
    setHidden(v.hidden)
    setMarks(loadMarks(id))
    setPpy(v.zoom)
    setBoxes([])
    scroller.current?.scrollTo({ top: 0 })
    if (single) centreChart(active, v.zoom)
    else {
      showFirstChart(v.zoom)
      lockUntil.current = Date.now() + 500
      activeRef.current = CHARTS[0].id
      setActive(CHARTS[0].id)
    }
  }

  const setZoom = (next: number) => {
    const el = scroller.current
    if (el) centre.current = MIN_YEAR + (el.scrollLeft + el.clientWidth / 2) / ppy
    const z = Math.min(24, Math.max(0.3, Math.round(next * 100) / 100))
    setPpy(z)
    saveView(vk(listId), { hidden, zoom: z })
  }
  // keep the same years in the middle of the screen after zooming
  useLayoutEffect(() => {
    const el = scroller.current
    if (el && centre.current !== null) {
      el.scrollLeft = (centre.current - MIN_YEAR) * ppy - el.clientWidth / 2
      centre.current = null
    }
  }, [ppy])

  const toggle = (id: string) => {
    const next = hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id]
    setHidden(next)
    saveView(vk(listId), { hidden: next, zoom: ppy })
  }

  const width = (MAX_YEAR - MIN_YEAR) * ppy
  // On a single-chart page the labels follow the zoom: the smallest step that leaves about 70px between them.
  const step = single ? ([10, 20, 50, 100, 200, 500].find((n) => n * ppy >= 70) ?? 500) : ppy < 0.5 ? 200 : ppy < 3 ? 100 : 50
  const ticks: number[] = []
  for (let y = Math.ceil(MIN_YEAR / step) * step; y <= MAX_YEAR; y += step) if (!single || (y - MIN_YEAR) * ppy >= 30) ticks.push(y)

  const groups = useMemo(
    () =>
      CHARTS.map((c) => ({
        chart: c,
        lanes: c.lanes.map((lane) => {
          const entries = c.entries.filter((e) => e.lane === lane.id)
          // Usually the dated rows come first and the ones with no agreed date follow. A lane that
          // is in the order of the book keeps them where they fall, so the reading order holds.
          const parts: Part[] = []
          if (lane.inOrder) {
            for (const e of entries) {
              const last = parts[parts.length - 1]
              if (e.undated) {
                if (last && last.kind === 'undated') last.items.push(e)
                else parts.push({ kind: 'undated', items: [e] })
              } else if (last && last.kind === 'rows') last.list.push(e)
              else parts.push({ kind: 'rows', list: [e], placed: [], rows: 0 })
            }
            for (const p of parts) if (p.kind === 'rows') Object.assign(p, pack(p.list, ppy, MIN_YEAR, c.marks === 'lines'))
          } else {
            parts.push({ kind: 'rows', list: entries, ...pack(entries, ppy, MIN_YEAR, c.marks === 'lines') })
            const items = entries.filter((e) => e.undated)
            if (items.length) parts.push({ kind: 'undated', items })
          }
          return { lane, entries, parts }
        }),
      })),
    [ppy, page, MIN_YEAR],
  )

  const all = CHARTS.flatMap((c) => c.entries)
  const opens = boxes.flatMap((b) => {
    const e = all.find((x) => x.id === b.id) ?? ISRAEL_LINE.find((x) => x.id === b.id) ?? ISRAEL_SPANS.find((x) => x.id === b.id) ?? EMPIRE_LINE.find((x) => x.id === b.id)
    return e ? [{ e, slot: b.slot }] : []
  })

  return (
    <div className="wc">
      <header className="wc-bar">
        <a className="wc-back" href={store.get<string>('rs-last', '') || '#Rev.1.1'} onClick={(e) => { e.preventDefault(); go(store.get<string>('rs-last', '') || '#Rev.1.1') }}>
          ← Back to reading
        </a>
        <h1>{cfg.title}</h1>
        {lists.lists.find((l) => l.id === listId) && (
          <span className="wc-listname" title="The charts you show or hide are remembered for this list">
            for {lists.lists.find((l) => l.id === listId)?.name}
          </span>
        )}
        <div className={`wc-zoom${fixed ? ' wide-hide' : ''}`} role="group" aria-label="Zoom">
          <button onClick={() => setZoom(ppy / 1.4)} aria-label="Zoom out">−</button>
          <input
            type="range" min={0.3} max={24} step={0.1} value={ppy}
            onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom"
          />
          <button onClick={() => setZoom(ppy * 1.4)} aria-label="Zoom in">+</button>
        </div>
        {page === 'chart' && <span className="wc-legend"><i className="shared-key" /> pale start = ruled jointly with the king before</span>}
        {page === 'chart' && (
          <button className="wc-print" aria-pressed={israelOn} title="Two lines that stay in view as you scroll: the story of Israel with the line of the promise in gold, and the empires around Israel" onClick={() => { setIsraelOn(!israelOn); store.set('rs-wc-israel', !israelOn) }}>
            {israelOn ? 'Hide Israel and promise' : 'Israel and promise'}
          </button>
        )}
        <button className="wc-print" onClick={() => showNotes(!notesOpen)} aria-expanded={notesOpen}>
          {notesOpen ? 'Hide notes' : 'My notes'}
        </button>
        <PageSwitch page={page} go={go} auto />
        {CHARTS.length > 1 && <div className="wc-chips" role="tablist" aria-label="Jump to a chart">
          {CHARTS.filter((c) => single || !hidden.includes(c.id)).map((c) => (
            <button
              key={c.id}
              role="tab"
              className={c.id === active ? 'on' : ''}
              aria-selected={c.id === active}
              onClick={() => (single ? (setActive(c.id), setBoxes([])) : jump(c.id))}
            >
              {c.tab}
            </button>
          ))}
          {!single && hidden.length > 0 && <span className="wc-hidden-label">Hidden:</span>}
          {CHARTS.filter((c) => !single && hidden.includes(c.id)).map((c) => (
            <button key={c.id} className="wc-restore" title="Show this chart again" onClick={() => toggle(c.id)}>
              + {c.tab}
            </button>
          ))}
        </div>}
      </header>

      <div className={`wc-scroll${fixed ? ' nofit' : ''}${['sacrifice', 'writing', 'laws', 'feasts'].includes(page) ? ' nopad' : ''}`} ref={scroller} onScroll={onScroll}>
        <div className="wc-canvas" style={{ width: width + (single ? 0 : pad) }}>
          <div className="wc-axis">
            {ticks.map((y) => (
              <span key={y} style={{ left: (y - MIN_YEAR) * ppy }}>{yearLabel(y)}</span>
            ))}
          </div>
          {showIsrael && (
            <div className="wc-israel" role="group" aria-label="Israel and the promised line" style={{ height: BAND }}>
              <i className="wc-israel-line" style={{ width }} />
              {ISRAEL_SPANS.map((m) => (
                <button
                  key={m.id}
                  className={`wc-span${isOpen(m.id) ? ' on' : ''}${ppy < 0.5 ? ' compact' : ''}`}
                  style={{ left: (m.start - MIN_YEAR) * ppy + 9, width: (m.end! - m.start) * ppy - 18 }}
                  title={`${m.name}, ${m.dates}. Click for more.`}
                  aria-label={`${m.name}, ${m.dates}`}
                  onClick={() => toggleOpen(m.id)}
                >
                  <i />
                  <em>{m.label}</em>
                </button>
              ))}
              {ISRAEL_LINE.map((m) => (
                <button
                  key={m.id}
                  className={`wc-im${m.key ? ' gold' : ''}${m.below ? ' below' : ''}${m.atStart ? ' start' : ''}${ppy < 0.5 ? ' compact' : ''}${isOpen(m.id) ? ' on' : ''}`}
                  style={{ left: (m.start - MIN_YEAR) * ppy }}
                  title={`${m.name}, ${m.dates}. Click for more.`}
                  aria-label={`${m.name}, ${m.dates}`}
                  onClick={() => toggleOpen(m.id)}
                >
                  <b />
                  <em>{m.label}</em>
                </button>
              ))}
            </div>
          )}
          {showIsrael && (
            <div className="wc-israel wc-empires" role="group" aria-label="The empires around Israel" style={{ height: EBAND }}>
              <i className="wc-israel-line" style={{ width }} />
              {EMPIRE_LINE.map((m) => (
                <button
                  key={m.id}
                  className={`wc-im${m.below ? ' below' : ''}${m.atStart ? ' start' : ''}${ppy < 0.5 ? ' compact' : ''}${isOpen(m.id) ? ' on' : ''}`}
                  style={{ left: (m.start - MIN_YEAR) * ppy, ['--c' as string]: EMPIRES[m.emp].color }}
                  title={`${m.name}, ${m.dates}. Click for more.`}
                  aria-label={`${m.name}, ${m.dates}`}
                  onClick={() => toggleOpen(m.id)}
                >
                  <b />
                  <em>{m.label}</em>
                </button>
              ))}
            </div>
          )}
          <div className="wc-grid">
            {ticks.map((y) => (
              <i key={y} style={{ left: (y - MIN_YEAR) * ppy }} />
            ))}
          </div>

          {groups.filter((g) => (single ? g.chart.id === active : !hidden.includes(g.chart.id))).map(({ chart, lanes }) => (
            <section key={chart.id} id={'wc-sec-' + chart.id} className="wc-group">
              <h2>
                <span>
                  {chart.title}
                  {!single && <button className="wc-hide" title="Hide this chart" onClick={() => toggle(chart.id)}>Hide</button>}
                </span>
              </h2>
              {lanes.map(({ lane, entries, parts }) => (
                entries.length === 0 ? null : (
                  <div key={lane.id} className={`wc-lane${lane.spaceAfter ? ' space-after' : ''}`}>
                    <h3><span>{lane.title}</span></h3>
                    {parts.map((part, i) =>
                      part.kind === 'rows' ? (
                        part.rows === 0 ? null : (
                          <div key={i} className="wc-rows" style={{ height: part.rows * ROW_H }}>
                            {part.placed.map(({ e, x, w, row }) => (
                            <button
                              key={e.id}
                              className={`wc-item${e.uncertain ? ' uncertain' : ''}${lit(e) ? ' lit' : ''}${isOpen(e.id) ? ' open' : ''}`}
                              style={{ left: x, top: row * ROW_H, minWidth: w }}
                              title={`${e.name} · ${e.dates}`}
                              onClick={() => toggleOpen(e.id)}
                            >
                              <span
                                className={`wc-fill tl-bar lane-${e.lane}${e.end || chart.marks === 'lines' ? '' : ' dot'}${e.uncertain ? (chart.marks === 'lines' ? ' dashed' : ' uncertain') : ''}`}
                                style={{ width: e.end ? w : chart.marks === 'lines' ? SHORT : 8 }}
                              >
                                {e.coversFrom ? (
                                  <i className={`wc-covers tl-bar lane-${e.lane}`} style={{ width: (e.start - e.coversFrom) * ppy, left: -(e.start - e.coversFrom) * ppy }} />
                                ) : null}
                                {e.sharedUntil && e.end ? (
                                  <i className="shared" style={{ width: `${((e.sharedUntil - e.start) / (e.end - e.start)) * 100}%` }} />
                                ) : null}
                              </span>
                              <span className="wc-name">{lit(e) ? '★ ' : ''}{e.name}</span>
                            </button>
                            ))}
                          </div>
                        )
                      ) : (
                        <p key={i} className="wc-undated">
                          {lane.undatedLabel ?? 'No agreed date:'}{' '}
                          {part.items.map((e) => (
                            <button key={e.id} className={lit(e) ? 'lit' : ''} onClick={() => toggleOpen(e.id)}>
                              <i className={`tl-bar lane-${e.lane} wc-chipdot`} />
                              {lit(e) ? '★ ' : ''}{e.name}
                            </button>
                          ))}
                        </p>
                      ),
                    )}
                  </div>
                )
              ))}
            </section>
          ))}
        </div>
      </div>

      {notesOpen && <WallNotes api={lists} listId={listId} onPick={switchList} go={go} onClose={() => showNotes(false)} />}

      {opens.length > 0 && (
        <div className="wc-details">
          {opens.map(({ e: open, slot }) => {
            const free = !isPhone() ? slotPos[slot] : null
            return (
              <aside
                key={open.id}
                className={`wc-detail${free ? ' free' : ''}`}
                role="dialog"
                aria-label={open.name}
                style={free ? { left: free.x, top: free.y } : undefined}
              >
                <button className="wc-x" aria-label="Close" onClick={() => toggleOpen(open.id)}>✕</button>
                {free && (
                  <button className="wc-x wc-reset" title="Put this box back at the bottom" aria-label="Put this box back at the bottom" onClick={() => putSlot(slot, null)}>⤓</button>
                )}
                <h2 className="wc-detail-head" onPointerDown={(e) => startDetailDrag(e, slot)} onPointerMove={moveDetailDrag} onPointerUp={() => { detailGrab.current = null }} onPointerCancel={() => { detailGrab.current = null }}>{open.name}</h2>
                <p className="wc-dates">{open.where ? `${open.where} · ${open.dates}` : open.dates}</p>
                <p>{open.note}</p>
                {(() => {
                  const ids = placesIn(open.name, open.where, open.note)
                  return ids.length > 0 && <button className="wc-addnote" onClick={() => go('#map/' + ids.join(','))}>Show on map</button>
                })()}
                <button className="wc-addnote" aria-pressed={lit(open)} onClick={() => toggleMark(open)}>
                  {lit(open) ? '★ Highlighted (tap to remove)' : '☆ Highlight'}
                </button>
                <button
                  className="wc-addnote"
                  onClick={() => {
                    const id = lists.lists.find((l) => l.id === listId)?.id ?? lists.lists[0]?.id ?? lists.addList('My notes')
                    const line = `• ${open.name}: ${open.dates}${open.where ? ' · ' + open.where : ''}`
                    const current = lists.lists.find((l) => l.id === id)?.note ?? ''
                    lists.setListNote(id, current ? current.replace(/\s+$/, '') + '\n' + line : line)
                    if (id !== listId) switchList(id)
                    showNotes(true)
                  }}
                >
                  + Add to my notes
                </button>
                {open.refs.length > 0 && (
                  <p className="tl-refs">
                    {open.refs.map((ref) => (
                      <a key={ref.hash + ref.label} href={ref.hash} onClick={(ev) => { ev.preventDefault(); go(ref.hash) }}>
                        {ref.label}
                      </a>
                    ))}
                  </p>
                )}
              </aside>
            )
          })}
        </div>
      )}
    </div>
  )
}
