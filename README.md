# Revelation Study

A Bible study tool focused on the book of Revelation and its Old Testament background.
Click a verse in Revelation to see the Scripture passages it connects to, then ask
questions grounded in the text. Interpretation stays neutral by default.

## Data

| What | Source | License |
| --- | --- | --- |
| Bible text | [World English Bible](https://ebible.org/web/) (eBible.org USFX) | Public domain |
| Cross-references | [OpenBible.info](https://www.openbible.info/labs/cross-references/) | CC-BY (attribution required) |

Rebuild the app data from the raw downloads:

```
node scripts/build-data.mjs
```

This reads `data/raw/` (not committed; re-download from the sources above) and writes
`public/data/bible.json` and `public/data/xrefs.json`.

Cross-references with negative community votes are left out.
