import { useEffect, useState } from 'react'
import { curatedFor, onMap, readPins, sureness, verseLabel, writePins, type GPlace } from './lib/gaz'

/** What opens when you tap a place name in the text: where it is, how sure that is, and buttons for the map. */
export function PlaceCard({ place, verse, go, onClose }: { place: GPlace; verse: string; go: (h: string) => void; onClose: () => void }) {
  const [pins, setPins] = useState<string[]>(readPins)
  const pinned = pins.includes(place.i)
  const best = place.k[0]
  const curated = curatedFor(place)
  const drawn = best ? onMap(best[0], best[1]) : false

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const togglePin = () => {
    const next = pinned ? pins.filter((x) => x !== place.i) : [...pins, place.i]
    setPins(next)
    writePins(next)
  }

  return (
    <aside className="place-card" role="dialog" aria-label={`${place.n}: where it was`}>
      <button className="wc-x" aria-label="Close" onClick={onClose}>✕</button>
      <h3>{place.n}</h3>
      <p className="pc-where">
        {best ? <>Today: {best[3]}. {sureness(place)}</> : 'No site is known.'}
        {place.k.length > 1 && <> Other proposals: {place.k.slice(1).map((c) => c[3]).join(', ')}.</>}
      </p>
      <p className="pc-verse">Named in {verseLabel(verse)}{place.r.split(' ').length > 1 ? ` and ${place.r.split(' ').length - 1} other verse${place.r.split(' ').length > 2 ? 's' : ''}` : ''}.</p>
      <div className="pc-buttons">
        {best && drawn && <button onClick={() => go('#map/' + (curated ? curated.id : 'g:' + place.i))}>Show on map</button>}
        {best && drawn && !curated && <button onClick={togglePin}>{pinned ? 'Unpin from my map' : 'Pin to my map'}</button>}
      </div>
      {curated && <p className="pc-note">{curated.same ? 'This place is already on the map.' : `On the map it is next to ${curated.name}.`}</p>}
      {best && !drawn && <p className="pc-note">It lies outside the area the map covers.</p>}
      <p className="pc-credit">Place data: <a href="https://www.openbible.info/geo/" target="_blank" rel="noopener noreferrer">OpenBible.info</a>, CC BY 4.0</p>
    </aside>
  )
}
