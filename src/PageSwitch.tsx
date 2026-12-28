/** The drop-down that moves between the chart pages, the counting chart and the map. */
export const PAGE_CHOICES: { key: string; label: string }[] = [
  { key: 'chart', label: 'Timeline' },
  { key: 'prophecy', label: 'Prophecy' },
  { key: 'sacrifice', label: 'Sacrifice' },
  { key: 'feasts', label: 'Feasts' },
  { key: 'writing', label: 'Writing' },
  { key: 'laws', label: 'Laws' },
  { key: 'genesis', label: 'Counting from Abraham' },
  { key: 'map', label: 'Map' },
]

export default function PageSwitch({ page, go, auto = false }: { page: string; go: (h: string) => void; auto?: boolean }) {
  return (
    <select className="wc-pagesel" style={auto ? undefined : { marginLeft: 0 }} value={page} aria-label="Switch to another chart" onChange={(e) => go('#' + e.target.value)}>
      {PAGE_CHOICES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
    </select>
  )
}
